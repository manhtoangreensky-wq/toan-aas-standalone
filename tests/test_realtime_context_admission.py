"""Context admission must wait for prior translation, not prior TTS/commit."""

import asyncio
import inspect
from types import SimpleNamespace

import pytest

from copyfast_realtime_pipeline import OrderedRealtimePipeline


def require_admission_option():
    assert "wait_for_previous_translation" in inspect.signature(
        OrderedRealtimePipeline).parameters, "context translation admission is missing"


def test_next_request_waits_for_translation_but_overlaps_previous_tts():
    require_admission_option()

    async def run():
        source_ready, translate_release, second_started, tts_release = (
            asyncio.Event() for _ in range(4))
        started, captions, commits, failures = [], [], [], []

        async def execute(segment):
            started.append(segment.number)
            if segment.number == 2:
                second_started.set()
            yield {"type": "stt.final"}
            if segment.number == 1:
                source_ready.set()
                await translate_release.wait()
            yield {"type": "translation.final"}
            if segment.number == 1:
                await tts_release.wait()
            yield {"type": "tts.audio"}
            yield {"type": "chunk.complete", "ok": True}

        async def text(segment, event):
            captions.append((segment.number, event["type"]))

        async def success(segment, events):
            commits.append(segment.number)

        async def failure(segment, code):
            failures.append(code)

        pipe = OrderedRealtimePipeline("LIVE_DUB_BILINGUAL", execute, text, success,
                                       failure, wait_for_previous_translation=True)
        first = pipe.submit(SimpleNamespace(segment_id="one", number=1))
        await asyncio.wait_for(source_ready.wait(), 1)
        second = pipe.submit(SimpleNamespace(segment_id="two", number=2))
        try:
            await asyncio.sleep(0)
            await asyncio.sleep(0)
            assert started == [1], "request2 must not begin with stale prior context"
            translate_release.set()
            await asyncio.wait_for(second_started.wait(), 1)
            assert not tts_release.is_set()
            assert commits == [], "TTS1 still blocks the existing ordered commit lane"
            assert (1, "translation.final") in captions
            tts_release.set()
            await asyncio.wait_for(asyncio.gather(first, second), 1)
            assert commits == [1, 2]
            assert failures == []
        finally:
            translate_release.set()
            tts_release.set()
            await pipe.close()
        assert pipe.pending_count == 0

    asyncio.run(run())


@pytest.mark.parametrize("stop", [True, False])
def test_stop_or_failed_predecessor_never_starts_waiting_request(stop):
    require_admission_option()

    async def run():
        source_ready, release = asyncio.Event(), asyncio.Event()
        started, committed, failures = [], [], []

        async def execute(segment):
            started.append(segment.number)
            yield {"type": "stt.final"}
            source_ready.set()
            await release.wait()
            raise RuntimeError("synthetic predecessor failed")

        async def text(*args):
            pass

        async def success(segment, events):
            committed.append(segment.number)

        async def failure(segment, code):
            failures.append(code)

        pipe = OrderedRealtimePipeline("CAPTION_TRANSLATE", execute, text, success,
                                       failure, wait_for_previous_translation=True)
        first = pipe.submit(SimpleNamespace(segment_id="one", number=1))
        await asyncio.wait_for(source_ready.wait(), 1)
        second = pipe.submit(SimpleNamespace(segment_id="two", number=2))
        await asyncio.sleep(0)
        if stop:
            await pipe.close()
        else:
            release.set()
        await asyncio.wait_for(asyncio.gather(first, second, return_exceptions=True), 1)
        await pipe.close()
        assert started == [1]
        assert committed == []
        assert failures == ([] if stop else ["REALTIME_PROCESSING_FAILED"])
        assert pipe.pending_count == 0

    asyncio.run(run())


def test_caption_only_retains_parallel_execution_even_when_option_is_true():
    require_admission_option()

    async def run():
        both_started, release = asyncio.Event(), asyncio.Event()
        started = []

        async def execute(segment):
            started.append(segment.number)
            if len(started) == 2:
                both_started.set()
            await release.wait()
            yield {"type": "stt.final"}
            yield {"type": "chunk.complete", "ok": True}

        async def noop(*args):
            pass

        pipe = OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, noop, noop,
                                       wait_for_previous_translation=True)
        jobs = [pipe.submit(SimpleNamespace(segment_id=str(i), number=i)) for i in (1, 2)]
        try:
            await asyncio.wait_for(both_started.wait(), 1)
            assert started == [1, 2]
            release.set()
            await asyncio.wait_for(asyncio.gather(*jobs), 1)
        finally:
            release.set()
            await pipe.close()

    asyncio.run(run())


def test_cancelling_one_context_waiter_does_not_cancel_predecessor_text_future():
    require_admission_option()

    async def run():
        entered, release = asyncio.Event(), asyncio.Event()
        started, commits = [], []

        async def execute(segment):
            started.append(segment.number)
            yield {"type": "stt.final"}
            entered.set()
            await release.wait()
            yield {"type": "translation.final"}
            yield {"type": "chunk.complete", "ok": True}

        async def noop(*args):
            pass

        async def complete(segment, events):
            commits.append(segment.number)

        pipe = OrderedRealtimePipeline("CAPTION_TRANSLATE", execute, noop, complete,
                                       noop, wait_for_previous_translation=True)
        first = pipe.submit(SimpleNamespace(segment_id="one", number=1))
        await asyncio.wait_for(entered.wait(), 1)
        waiting = pipe.submit(SimpleNamespace(segment_id="two", number=2))
        try:
            await asyncio.sleep(0)
            waiting.cancel()
            await asyncio.gather(waiting, return_exceptions=True)
            release.set()
            await asyncio.wait_for(first, 1)
            assert started == [1]
            assert commits == [1], "waiter cancellation must not poison predecessor"
        finally:
            release.set()
            await pipe.close()

    asyncio.run(run())
