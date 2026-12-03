"""Real realtime persistence and settlement with temporary SQLite, fake bridge only."""
import asyncio
import json
from types import SimpleNamespace

import pytest

import copyfast_bridge
import copyfast_realtime_translate as rt
from copyfast_db import read_transaction, transaction


@pytest.fixture
def isolated(tmp_path, monkeypatch):
    for key in ("DATABASE_PATH", "SQLITE_DB_PATH", "WEBAPP_SESSION_DB_PATH"):
        monkeypatch.setenv(key, str(tmp_path / "receipts.sqlite"))
    for key in ("_ACTIVE_SESSIONS", "_ACTIVE_INGRESS_BUFFERS",
                "_SESSION_CANONICAL_ACTORS", "_SESSION_UNBILLED_CHARS",
                "_SESSION_BOT_BRIDGE_OK", "_SESSION_LAST_BALANCE_AFTER"):
        monkeypatch.setattr(rt, key, {})
    monkeypatch.setattr(copyfast_bridge, "CoreBridgeClient",
                        lambda: SimpleNamespace(configured=True))
    calls = []

    async def bridge(method, path, *, payload, actor_id):
        calls.append(json.loads(json.dumps(payload)))
        assert method == "POST" and path == "/internal/v1/realtime/settle"
        assert actor_id == "synthetic-owner"
        return {"ok": True, "data": {
            "amount_xu": 7, "balance_after": 93, "status": "settled",
        }}

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)
    return calls


def session(sid="synthetic-receipt"):
    value = rt.RealtimeTranslateSession(sid, rt.RealtimeSessionConfig(
        owner_id="synthetic-owner", source_language="en", target_language="vi",
        mode=rt.RealtimeTranslateMode.LIVE_DUB_BILINGUAL,
    ))
    value.start()
    return value


def stored(sid):
    with read_transaction() as conn:
        row = conn.execute(
            "SELECT state,total_audio_ms,last_processed_seq,settled_xu,"
            "settled_blocks,unbilled_chars,bot_bridge_ok,segments_json "
            "FROM realtime_translate_sessions WHERE session_id=?", (sid,),
        ).fetchone()
    assert row is not None
    return tuple(row)


def commit(value, start=1, end=20, source="hello", target="xin chao"):
    segment = rt.SpeechSegment(
        segment_id=f"segment-{end}", sequence_start=start, sequence_end=end,
        start_ms=(start - 1) * 200, end_ms=end * 200, pcm_bytes=b"",
    )
    events = [
        {"type": "stt.final", "source_text": source},
        {"type": "translation.final", "source_text": source, "translated_text": target},
    ]
    value.commit_segment_success(segment, events)
    value.total_audio_ms = end * 200
    rt._record_realtime_usage(value, segment, events)
    return segment, events


def test_successful_usage_and_progress_are_durable_before_canonical_post(isolated, monkeypatch):
    value = session()
    rt._persist_realtime_session(value)
    commit(value)
    called = []

    async def bridge(method, path, *, payload, actor_id):
        before = stored(value.session_id)
        called.append((before[1:3], before[5:7], dict(payload)))
        # A separate writer can lock during network: no DB lock crosses await.
        with transaction() as conn:
            conn.execute("SELECT 1")
        return {"ok": True, "data": {"amount_xu": 7}}

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)
    result = asyncio.run(rt._settle_realtime_slice(value, block_count=1))
    assert called[0][:2] == ((4000, 20), (13, 1))
    assert called[0][2]["char_count"] == 13
    assert result["total_xu_consumed"] == 7
    assert stored(value.session_id)[3:7] == (7, 1, 0, 1)


def test_later_usage_survives_earlier_ack_and_stale_snapshot(isolated, monkeypatch):
    first = session()
    rt._persist_realtime_session(first)
    commit(first)

    async def bridge(method, path, *, payload, actor_id):
        newer = session()
        commit(newer, 21, 40, source="new", target="moi")
        return {"ok": True, "data": {"amount_xu": 7}}

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)
    result = asyncio.run(rt._settle_realtime_slice(first, block_count=1))
    assert result["total_xu_consumed"] == 7
    assert stored(first.session_id)[1:7] == (8000, 40, 7, 1, 6, 2)
    rt._SESSION_UNBILLED_CHARS[first.session_id] = 0
    first.settled_xu = 0
    rt._persist_realtime_session(first)
    assert stored(first.session_id)[1:7] == (8000, 40, 7, 1, 6, 2)


def test_stale_stop_uses_committed_usage_and_keeps_progress_and_receipt(isolated):
    stale = session()
    rt._persist_realtime_session(stale)
    rt._ACTIVE_SESSIONS[stale.session_id] = stale
    newer = session()
    commit(newer)
    rt._SESSION_UNBILLED_CHARS[stale.session_id] = 0
    rt._SESSION_BOT_BRIDGE_OK[stale.session_id] = 0
    result = asyncio.run(rt.stop_session(
        stale.session_id, request=None, token=None, account={"id": "synthetic-owner"},
    ))
    assert result["state"] == "ended" and result["settled_xu"] == 7
    assert isolated[0]["char_count"] == 13
    row = stored(stale.session_id)
    assert row[:7] == ("ended", 4000, 20, 7, 0, 0, 1)
    assert len(json.loads(row[7])) == 1


def test_ack_rollback_and_restart_replay_exact_canonical_bytes(isolated, monkeypatch):
    import copyfast_realtime_projection as projection

    value = session()
    rt._persist_realtime_session(value)
    commit(value)
    actual_ack = projection.acknowledge

    def fail_after_ack(*args, **kwargs):
        actual_ack(*args, **kwargs)
        raise RuntimeError("synthetic ack-transaction failure")

    monkeypatch.setattr(projection, "acknowledge", fail_after_ack)
    assert asyncio.run(rt._settle_realtime_slice(value, block_count=1)) is None
    assert stored(value.session_id)[3:6] == (0, 0, 13)
    first_body = json.dumps(isolated[0], separators=(",", ":"), ensure_ascii=False)
    monkeypatch.setattr(projection, "acknowledge", actual_ack)
    rt._ACTIVE_SESSIONS.clear()
    restarted = rt._get_or_load_session(value.session_id)
    commit(restarted, 21, 40, source="new", target="moi")
    result = asyncio.run(rt._settle_realtime_slice(restarted, block_count=9, is_final=False))
    assert result["total_xu_consumed"] == 7
    assert json.dumps(isolated[1], separators=(",", ":"), ensure_ascii=False) == first_body
    assert stored(value.session_id)[3:7] == (7, 1, 6, 2)


def test_two_worker_duplicate_success_applies_receipt_once(isolated, monkeypatch):
    first = session()
    rt._persist_realtime_session(first)
    commit(first)
    second = session()
    two_entered = 0
    release = None
    requests = []

    async def bridge(method, path, *, payload, actor_id):
        nonlocal two_entered
        requests.append(dict(payload))
        two_entered += 1
        if two_entered == 2:
            release.set()
        await asyncio.wait_for(release.wait(), 1)
        return {"ok": True, "data": {"amount_xu": 7}}

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)

    async def run():
        nonlocal release
        release = asyncio.Event()
        return await asyncio.gather(
            rt._settle_realtime_slice(first, block_count=1),
            rt._settle_realtime_slice(second, block_count=1),
        )

    results = asyncio.run(run())
    assert requests[0] == requests[1]
    assert [item["total_xu_consumed"] for item in results] == [7, 7]
    assert stored(first.session_id)[3:7] == (7, 1, 0, 1)


def test_legacy_db_baseline_and_new_usage_do_not_double_count(isolated):
    old = session()
    old.last_processed_seq, old.total_audio_ms = 20, 4000
    rt._SESSION_UNBILLED_CHARS[old.session_id] = 40
    rt._SESSION_BOT_BRIDGE_OK[old.session_id] = 3
    rt._persist_realtime_session(old)
    # RAM now includes the new turn; bootstrap must still use pre-turn DB.
    rt._SESSION_UNBILLED_CHARS[old.session_id] = 49
    rt._SESSION_BOT_BRIDGE_OK[old.session_id] = 4
    segment, events = commit(old, 21, 40, source="new", target="moi moi")
    rt._record_realtime_usage(old, segment, events)
    assert stored(old.session_id)[5:7] == (50, 4)  # 40 + len("new")+len("moi moi")


def test_ordinary_writer_cannot_reset_paid_projection_or_resurrect_session(isolated):
    value = session()
    rt._persist_realtime_session(value)
    commit(value)
    asyncio.run(rt._settle_realtime_slice(value, block_count=1))
    value.end()
    rt._persist_realtime_session(value)
    before = stored(value.session_id)
    late = session()
    late.total_audio_ms, late.last_processed_seq = 8000, 40
    rt._SESSION_UNBILLED_CHARS[late.session_id] = 999
    rt._persist_realtime_session(late)
    assert stored(value.session_id) == before


def test_failed_usage_write_cannot_leak_committed_ram_through_failure_finalizer(
    isolated, monkeypatch,
):
    import copyfast_realtime_projection as projection
    from copyfast_realtime_stream_gateway import _SessionGateway

    value = session()
    rt._persist_realtime_session(value)
    value.total_audio_ms = 4000
    segment = rt.SpeechSegment(
        segment_id="failed-write", sequence_start=1, sequence_end=20,
        start_ms=0, end_ms=4000, pcm_bytes=b"",
    )
    events = [
        {"type": "stt.final", "source_text": "hello"},
        {"type": "translation.final", "translated_text": "xin chao"},
    ]

    def failed_write(*args, **kwargs):
        raise RuntimeError("synthetic usage write failure")

    monkeypatch.setattr(projection, "record_usage", failed_write)

    async def run():
        context = _SessionGateway(value)
        context.claims[segment.segment_id] = (
            segment, asyncio.get_running_loop().create_future(),
        )
        with pytest.raises(RuntimeError, match="usage write failure"):
            await context.complete(segment, events)
        await context.failure(segment, "REALTIME_BACKPRESSURE")

    asyncio.run(run())
    assert value.last_processed_seq == 0 and value.segments == []
    assert stored(value.session_id)[2:7] == (0, 0, 0, 0, 0)


@pytest.mark.parametrize("fail_tail", [False, True])
def test_final_stop_replays_pending_then_once_settles_distinct_tail_and_block_debt(
    isolated, monkeypatch, fail_tail,
):
    import copyfast_realtime_projection as projection

    value = session()
    value.consumed_blocks = 1
    rt._persist_realtime_session(value)
    commit(value)
    original_ack = projection.acknowledge

    def failed_ack(*args, **kwargs):
        original_ack(*args, **kwargs)
        raise RuntimeError("synthetic acknowledgement rollback")

    monkeypatch.setattr(projection, "acknowledge", failed_ack)
    assert asyncio.run(rt._settle_realtime_slice(value, block_count=1)) is None
    monkeypatch.setattr(projection, "acknowledge", original_ack)
    commit(value, 21, 40, source="new", target="moi")
    value.consumed_blocks = 3
    rt._persist_realtime_session(value)
    rt._ACTIVE_SESSIONS[value.session_id] = value
    final_calls = []

    async def bridge(method, path, *, payload, actor_id):
        final_calls.append(dict(payload))
        if payload["is_final"] and fail_tail:
            return {"ok": False, "error_code": "SYNTHETIC_FAILURE"}
        return {"ok": True, "data": {
            "amount_xu": 2 if payload["is_final"] else 7,
        }}

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)
    response = asyncio.run(rt.stop_session(
        value.session_id, request=None, token=None, account={"id": "synthetic-owner"},
    ))
    assert len(final_calls) == 2
    assert final_calls[0] == isolated[0]
    assert final_calls[1]["is_final"] is True
    assert (final_calls[1]["char_count"], final_calls[1]["block_count"]) == (6, 2)
    assert response["settlement_pending"] is fail_tail
    assert stored(value.session_id)[3:6] == ((7, 1, 6) if fail_tail else (9, 3, 0))


@pytest.mark.parametrize("early_events", [False, True])
def test_socket_stop_outer_finalizer_does_not_retry_failed_tail(
    isolated, monkeypatch, early_events,
):
    import copyfast_realtime_projection as projection
    import copyfast_realtime_stream_gateway as gateway

    value = session()
    value.consumed_blocks = 1
    rt._persist_realtime_session(value)
    commit(value)
    original_ack = projection.acknowledge

    def failed_ack(*args, **kwargs):
        original_ack(*args, **kwargs)
        raise RuntimeError("synthetic ack rollback")

    monkeypatch.setattr(projection, "acknowledge", failed_ack)
    asyncio.run(rt._settle_realtime_slice(value, block_count=1))
    monkeypatch.setattr(projection, "acknowledge", original_ack)
    commit(value, 21, 40, source="new", target="moi")
    value.consumed_blocks = 3
    rt._persist_realtime_session(value)
    rt._ACTIVE_SESSIONS[value.session_id] = value
    monkeypatch.setattr(gateway, "_GATEWAYS", {})
    monkeypatch.setattr(rt, "verify_stream_token",
                        lambda *args: ("synthetic-owner", "synthetic-device"))
    final_calls = []

    async def bridge(method, path, *, payload, actor_id):
        final_calls.append(dict(payload))
        return ({"ok": False, "error_code": "SYNTHETIC_FAILURE"} if payload["is_final"]
                else {"ok": True, "data": {"amount_xu": 7}})

    monkeypatch.setattr(copyfast_bridge, "bridge_request", bridge)

    class Socket:
        async def accept(self):
            pass

        async def send_json(self, value):
            pass

        async def receive(self):
            return {"text": '{"type":"session.control","action":"stop"}'}

        async def close(self, **kwargs):
            pass

    asyncio.run(rt.websocket_live_stream(
        Socket(), value.session_id, token="synthetic-token", early_events=early_events,
    ))
    assert len(final_calls) == 2, "Outer finalizer retried the failed tail"
    assert stored(value.session_id)[3:6] == (7, 1, 6)
