"""Focused multi-worker cache vs SQLite persistence tests for realtime subtitle exports."""

import asyncio
from pathlib import Path
import sys

from fastapi import HTTPException
import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import copyfast_realtime_translate as realtime


@pytest.fixture
def isolated_export_env(tmp_path, monkeypatch):
    db_file = str(tmp_path / "realtime_export_multiworker.db")
    monkeypatch.setenv("WEBAPP_SESSION_DB_PATH", db_file)
    monkeypatch.setenv("DATABASE_PATH", db_file)
    monkeypatch.setenv("SQLITE_DB_PATH", db_file)
    for attr in (
        "_ACTIVE_SESSIONS",
        "_ACTIVE_INGRESS_BUFFERS",
        "_SESSION_CANONICAL_ACTORS",
        "_SESSION_UNBILLED_CHARS",
        "_SESSION_BOT_BRIDGE_OK",
        "_SESSION_LAST_BALANCE_AFTER",
    ):
        monkeypatch.setattr(realtime, attr, {})


def _make_session(session_id: str, owner_id: str = "fixture-owner", *, state=None):
    config = realtime.RealtimeSessionConfig(
        owner_id=owner_id,
        source_language="en",
        target_language="vi",
        mode=realtime.RealtimeTranslateMode.LIVE_DUB_BILINGUAL,
    )
    session = realtime.RealtimeTranslateSession(session_id, config)
    if state is not None:
        session.state = state
    return session


def _add_segment(session, sequence: int, source_text: str, translated_text: str) -> None:
    session.add_segment(
        realtime.RealtimeTranscriptSegment(
            segment_id=f"seg-{sequence}",
            sequence=sequence,
            start_ms=sequence * 1000,
            end_ms=sequence * 1000 + 800,
            source_text=source_text,
            translated_text=translated_text,
            is_final=True,
        )
    )
    session.last_processed_seq = max(session.last_processed_seq, sequence)


@pytest.mark.parametrize("cache_state", list(realtime.RealtimeSessionState))
def test_stale_cache_exports_persisted_segments_without_mutating_live_state(
    isolated_export_env, cache_state,
) -> None:
    sid = "rts-stale-empty-01"
    persisted = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(persisted, 1, "First spoken line.", "Dong dich thu nhat.")
    realtime._persist_realtime_session(persisted)

    stale = _make_session(sid, state=cache_state)
    realtime._ACTIVE_SESSIONS[sid] = stale
    ingress = realtime.RealtimeAudioIngressBuffer()
    realtime._ACTIVE_INGRESS_BUFFERS[sid] = ingress
    realtime._SESSION_UNBILLED_CHARS[sid] = 77
    realtime._SESSION_BOT_BRIDGE_OK[sid] = 9
    realtime._SESSION_CANONICAL_ACTORS[sid] = "live-canonical-actor"

    srt = asyncio.run(realtime.export_session_subtitles(sid, format="srt", account={"id": "fixture-owner"}))
    vtt = asyncio.run(realtime.export_session_subtitles(sid, format="vtt", account={"id": "fixture-owner"}))

    assert srt["ok"] is True and "Dong dich thu nhat." in srt["content"]
    assert vtt["ok"] is True and vtt["content"].startswith("WEBVTT")
    assert "Dong dich thu nhat." in vtt["content"]
    assert realtime._ACTIVE_SESSIONS[sid] is stale
    assert realtime._ACTIVE_INGRESS_BUFFERS[sid] is ingress
    assert stale.state == cache_state
    assert stale.segments == []
    assert realtime._SESSION_UNBILLED_CHARS[sid] == 77
    assert realtime._SESSION_BOT_BRIDGE_OK[sid] == 9
    assert realtime._SESSION_CANONICAL_ACTORS[sid] == "live-canonical-actor"


def test_ended_stale_partial_cache_exports_newer_persisted_segments(isolated_export_env) -> None:
    sid = "rts-stale-partial-02"
    persisted = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(persisted, 1, "First spoken line.", "Dong dich dau tien.")
    _add_segment(persisted, 2, "Second spoken line.", "Dong dich thu hai.")
    realtime._persist_realtime_session(persisted)

    stale = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(stale, 1, "First spoken line.", "Dong dich dau tien.")
    realtime._ACTIVE_SESSIONS[sid] = stale

    srt = asyncio.run(realtime.export_session_subtitles(sid, format="srt", account={"id": "fixture-owner"}))
    vtt = asyncio.run(realtime.export_session_subtitles(sid, format="vtt", account={"id": "fixture-owner"}))

    assert srt["ok"] is True and "Dong dich thu hai." in srt["content"]
    assert vtt["ok"] is True and "Dong dich thu hai." in vtt["content"]


def test_active_in_memory_session_remains_usable_before_ended(isolated_export_env) -> None:
    sid = "rts-active-control-03"
    active_state = next(
        (s for s in realtime.RealtimeSessionState if s.value.lower() in ("active", "streaming")),
        realtime.RealtimeSessionState.CREATED,
    )
    active = _make_session(sid, state=active_state)
    _add_segment(active, 1, "Live line in progress.", "Dong dang phat truc tiep.")
    realtime._ACTIVE_SESSIONS[sid] = active

    srt = asyncio.run(realtime.export_session_subtitles(sid, format="srt", account={"id": "fixture-owner"}))
    vtt = asyncio.run(realtime.export_session_subtitles(sid, format="vtt", account={"id": "fixture-owner"}))

    assert srt["ok"] is True and "Dong dang phat truc tiep." in srt["content"]
    assert vtt["ok"] is True and "Dong dang phat truc tiep." in vtt["content"]
    assert active.state != realtime.RealtimeSessionState.ENDED


def test_newer_active_committed_cues_win_over_older_persisted_snapshot(isolated_export_env):
    sid = "rts-active-newer-05"
    older = _make_session(sid, state=realtime.RealtimeSessionState.ACTIVE)
    _add_segment(older, 1, "Earlier line.", "Dong cu.")
    realtime._persist_realtime_session(older)
    active = _make_session(sid, state=realtime.RealtimeSessionState.ACTIVE)
    _add_segment(active, 1, "Earlier line.", "Dong cu.")
    _add_segment(active, 2, "Newest committed line.", "Dong moi vua xu ly.")
    realtime._ACTIVE_SESSIONS[sid] = active

    for fmt in ("srt", "vtt"):
        result = asyncio.run(realtime.export_session_subtitles(
            sid, format=fmt, account={"id": "fixture-owner"},
        ))
        assert "Dong cu." in result["content"]
        assert "Dong moi vua xu ly." in result["content"]
    assert realtime._ACTIVE_SESSIONS[sid] is active
    assert active.state == realtime.RealtimeSessionState.ACTIVE


def test_export_preserves_cached_cues_when_persisted_row_is_absent(isolated_export_env):
    sid = "rts-cache-fallback-06"
    seed = _make_session("rts-unrelated-seed", state=realtime.RealtimeSessionState.ENDED)
    realtime._persist_realtime_session(seed)
    cached = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(cached, 1, "Cached line.", "Dong da luu trong bo nho.")
    realtime._ACTIVE_SESSIONS[sid] = cached

    for fmt in ("srt", "vtt"):
        result = asyncio.run(realtime.export_session_subtitles(
            sid, format=fmt, account={"id": "fixture-owner"},
        ))
        assert "Dong da luu trong bo nho." in result["content"]
    assert realtime._ACTIVE_SESSIONS[sid] is cached


def test_export_enforces_owner_isolation_when_reloaded(isolated_export_env) -> None:
    sid = "rts-owner-guard-04"
    persisted = _make_session(sid, owner_id="owner-a", state=realtime.RealtimeSessionState.ENDED)
    _add_segment(persisted, 1, "Private line.", "Dong rieng tu.")
    realtime._persist_realtime_session(persisted)

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(realtime.export_session_subtitles(sid, format="srt", account={"id": "owner-b"}))
    assert exc_info.value.status_code == 403


def test_database_only_export_does_not_register_session_or_accounting_state(isolated_export_env):
    sid = "rts-database-only-07"
    persisted = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(persisted, 1, "Persisted line.", "Dong chi co trong co so du lieu.")
    realtime._persist_realtime_session(persisted)
    for fmt in ("srt", "vtt"):
        result = asyncio.run(realtime.export_session_subtitles(
            sid, format=fmt, account={"id": "fixture-owner"},
        ))
        assert "Dong chi co trong co so du lieu." in result["content"]
    for registry in (
        realtime._ACTIVE_SESSIONS, realtime._ACTIVE_INGRESS_BUFFERS,
        realtime._SESSION_CANONICAL_ACTORS, realtime._SESSION_UNBILLED_CHARS,
        realtime._SESSION_BOT_BRIDGE_OK, realtime._SESSION_LAST_BALANCE_AFTER,
    ):
        assert sid not in registry


def test_cached_owner_cannot_override_different_persisted_owner(isolated_export_env):
    sid = "rts-owner-conflict-08"
    persisted = _make_session(sid, owner_id="persisted-owner", state=realtime.RealtimeSessionState.ENDED)
    _add_segment(persisted, 1, "Private line.", "Dong rieng tu.")
    realtime._persist_realtime_session(persisted)
    realtime._ACTIVE_SESSIONS[sid] = _make_session(sid, owner_id="cache-owner")
    with pytest.raises(HTTPException) as error:
        asyncio.run(realtime.export_session_subtitles(
            sid, format="srt", account={"id": "cache-owner"},
        ))
    assert error.value.status_code == 403


def test_unavailable_database_preserves_cached_transcript(isolated_export_env, monkeypatch):
    import copyfast_db

    sid = "rts-cache-unavailable-09"
    cached = _make_session(sid, state=realtime.RealtimeSessionState.ENDED)
    _add_segment(cached, 1, "Cached line.", "Dong bo nho van con.")
    realtime._ACTIVE_SESSIONS[sid] = cached

    def unavailable():
        raise OSError("fixture database unavailable")

    monkeypatch.setattr(copyfast_db, "read_transaction", unavailable)
    for fmt in ("srt", "vtt"):
        result = asyncio.run(realtime.export_session_subtitles(
            sid, format=fmt, account={"id": "fixture-owner"},
        ))
        assert "Dong bo nho van con." in result["content"]
    assert realtime._ACTIVE_SESSIONS[sid] is cached
