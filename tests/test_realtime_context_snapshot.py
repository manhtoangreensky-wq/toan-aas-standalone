"""Derive context from real existing session/pending authorities, not a new store."""

import asyncio
import copy
from types import SimpleNamespace

import pytest

import copyfast_realtime_translate as rt
import copyfast_realtime_stream_gateway as gateway


def require_context_snapshot():
    assert hasattr(gateway._SessionGateway, "translation_context"), (
        "gateway completed/pending translation context snapshot is missing")


def transcript(number, *, source=None, target=None):
    return rt.RealtimeTranscriptSegment(
        segment_id=f"segment-{number}", sequence=number, start_ms=0, end_ms=4000,
        source_text=f"source-{number}" if source is None else source,
        translated_text=f"target-{number}" if target is None else target,
        is_final=True)


def pending(number, *, source=None, target=None):
    return [{"type": "stt.final", "sequence": number, "segment_id": f"segment-{number}"},
            {"type": "translation.final", "sequence": number,
             "segment_id": f"segment-{number}",
             "source_text": f"source-{number}" if source is None else source,
             "translated_text": f"target-{number}" if target is None else target}]


def context(mode=rt.RealtimeTranslateMode.LIVE_DUB_BILINGUAL, owner="owner-a"):
    session = rt.RealtimeTranslateSession(owner, rt.RealtimeSessionConfig(
        owner_id=owner, mode=mode))
    return gateway._SessionGateway(session)


def test_completed_and_tts_pending_context_is_ordered_bounded_deduped_and_readonly():
    require_context_snapshot()

    async def run():
        current = context()
        current.session.segments = [transcript(i) for i in (1, 2, 3, 4)]
        current.partial_text = {
            "segment-4": pending(4), "segment-5": pending(5),
            "segment-7": pending(7), "segment-6": pending(6)}
        before = copy.deepcopy((current.session.segments, current.partial_text))
        snapshot = current.translation_context(6)
        assert snapshot == [
            {"source_text": "source-3", "translated_text": "target-3"},
            {"source_text": "source-4", "translated_text": "target-4"},
            {"source_text": "source-5", "translated_text": "target-5"}]
        assert current.session.segments == before[0]
        assert current.partial_text == before[1]
        current.partial_text.clear()
        assert snapshot[-1]["source_text"] == "source-5", "snapshot must be detached"
        await current.pipeline.close()

    asyncio.run(run())


def test_empty_or_untranslated_and_future_turns_are_excluded_without_cross_session_leak():
    require_context_snapshot()

    async def run():
        a, b = context(owner="a"), context(owner="b")
        a.session.segments = [transcript(1), transcript(2, source=" "),
                              transcript(3, target=""), transcript(5)]
        provisional = transcript(0)
        provisional.is_final = False
        a.session.segments.append(provisional)
        a.partial_text = {"segment-4": pending(4), "only-stt": [
            {"type": "stt.final", "source_text": "untranslated"}]}
        assert a.translation_context(5) == [
            {"source_text": "source-1", "translated_text": "target-1"},
            {"source_text": "source-4", "translated_text": "target-4"}]
        assert b.translation_context(5) == []
        await a.pipeline.close()
        await b.pipeline.close()

    asyncio.run(run())


@pytest.mark.parametrize("mode,has_context", [
    (rt.RealtimeTranslateMode.CAPTION_ONLY, False),
    (rt.RealtimeTranslateMode.CAPTION_TRANSLATE, True),
    (rt.RealtimeTranslateMode.LIVE_DUB, True),
    (rt.RealtimeTranslateMode.LIVE_DUB_BILINGUAL, True),
])
def test_execute_snapshots_latest_context_and_caption_only_omits_key(
        monkeypatch, mode, has_context):
    require_context_snapshot()
    bodies = []

    async def receive(body, actor):
        bodies.append(copy.deepcopy(body))
        assert actor == "owner-a"
        yield {"type": "diagnostic-only"}

    monkeypatch.setattr(gateway, "iter_realtime_events", receive)
    monkeypatch.setattr(rt, "_SESSION_CANONICAL_ACTORS", {})

    async def run():
        current = context(mode)
        segment = SimpleNamespace(segment_id="now", sequence_end=2, pcm_bytes=b"\x01\x00",
                                  is_silence=False, start_ms=0, end_ms=4000)
        stream = current.execute(segment)
        # Translation becomes available after constructing execute(),before it runs.
        current.partial_text["segment-1"] = pending(1)
        assert [event async for event in stream] == [{"type": "diagnostic-only"}]
        if has_context:
            assert bodies[0]["translation_context"] == [
                {"source_text": "source-1", "translated_text": "target-1"}]
        else:
            assert "translation_context" not in bodies[0]
        current.partial_text.clear()
        assert [event async for event in current.execute(segment)]
        if has_context:
            assert bodies[1]["translation_context"] == []
        await current.pipeline.close()

    asyncio.run(run())


def test_real_gateway_submit_gates_request_and_includes_tts_pending_context(monkeypatch):
    require_context_snapshot()
    requests = []
    monkeypatch.setattr(rt, "_SESSION_CANONICAL_ACTORS", {})
    monkeypatch.setattr(rt, "_SESSION_UNBILLED_CHARS", {})
    monkeypatch.setattr(rt, "_SESSION_BOT_BRIDGE_OK", {})
    monkeypatch.setattr(rt, "_persist_realtime_session", lambda session: None)

    async def no_settlement(*args, **kwargs):
        raise AssertionError("short context test must never settle money")

    monkeypatch.setattr(rt, "_settle_realtime_slice", no_settlement)

    async def run():
        entered, release_translation, second_started, release_tts = (
            asyncio.Event() for _ in range(4))

        async def remote(body, actor):
            requests.append(copy.deepcopy(body))
            first = body["sequence"] == 20
            if not first:
                second_started.set()
            identity = {"segment_id": body["segment_id"], "sequence": body["sequence"]}
            source, target = ("source-1", "target-1") if first else ("source-2", "target-2")
            yield dict(identity, type="stt.final", source_text=source, language="en")
            if first:
                entered.set()
                await release_translation.wait()
            yield dict(identity, type="translation.final", source_text=source,
                       translated_text=target, target_language="vi", translation_context_version=1)
            if first:
                await release_tts.wait()
            yield dict(identity, type="tts.audio", audio_b64="YXVkaW8=")
            yield dict(identity, type="chunk.complete", ok=True)

        monkeypatch.setattr(gateway, "iter_realtime_events", remote)
        current = context()
        current.session.start()
        current.session.total_audio_ms = 8000
        for number in (1, 2):
            segment = SimpleNamespace(segment_id=f"segment-{number}",
                sequence_start=(number - 1) * 20 + 1, sequence_end=number * 20,
                pcm_bytes=b"\x01\x00", is_silence=False,
                start_ms=(number - 1) * 4000, end_ms=number * 4000)
            current.submit(segment)
            if number == 1:
                await asyncio.wait_for(entered.wait(), 1)
        jobs = tuple(current.pipeline._tasks.values())
        try:
            await asyncio.sleep(0)
            await asyncio.sleep(0)
            assert len(requests) == 1, "gateway must enable admission, not merely expose an option"
            release_translation.set()
            await asyncio.wait_for(second_started.wait(), 1)
            assert not release_tts.is_set()
            assert current.session.segments == [], "context must include not-yet-committed TTS1"
            assert requests[0]["translation_context"] == []
            assert requests[1]["translation_context"] == [
                {"source_text": "source-1", "translated_text": "target-1"}]
            release_tts.set()
            await asyncio.wait_for(asyncio.gather(*jobs), 1)
            assert current.session.range_commit_count == 2
        finally:
            release_translation.set()
            release_tts.set()
            await current.pipeline.close()
        assert current.pipeline.pending_count == 0

    asyncio.run(run())
