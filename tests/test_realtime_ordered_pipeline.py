"""Bounded realtime overlap must not reorder captions/audio or commit after failure."""
import asyncio
import importlib
import importlib.util
from types import SimpleNamespace

import pytest


def module():
    assert importlib.util.find_spec("copyfast_realtime_pipeline") is not None, (
        "bounded ordered realtime pipeline has not been implemented")
    return importlib.import_module("copyfast_realtime_pipeline")


def segment(number):
    return SimpleNamespace(segment_id=f"seg-{number}", number=number)


def test_next_caption_can_arrive_before_previous_tts_but_audio_commits_in_order():
    rt = module()

    async def run():
        release_first, second_tts_ready = asyncio.Event(), asyncio.Event()
        captions, commits = [], []

        async def execute(seg):
            yield {"type": "stt.final", "source_text": f"source-{seg.number}"}
            yield {"type": "translation.final", "translated_text": f"target-{seg.number}"}
            if seg.number == 1:
                await release_first.wait()
            else:
                second_tts_ready.set()
            yield {"type": "tts.audio", "audio_b64": f"audio-{seg.number}"}
            yield {"type": "chunk.complete", "ok": True}

        async def text(seg, event):
            captions.append((seg.number, event["type"]))

        async def success(seg, events):
            commits.append(seg.number)

        async def failure(seg, code):
            pytest.fail(f"unexpected failure: {code}")

        pipe = rt.OrderedRealtimePipeline("LIVE_DUB_BILINGUAL", execute, text, success, failure)
        first = pipe.submit(segment(1))
        second = pipe.submit(segment(2))
        await asyncio.wait_for(second_tts_ready.wait(), 0.5)
        assert captions == [(1, "stt.final"), (1, "translation.final"),
                            (2, "stt.final"), (2, "translation.final")]
        assert commits == [], "second audio must not overtake blocked first audio"
        release_first.set()
        await asyncio.gather(first, second)
        assert commits == [1, 2]
        await pipe.close()
    asyncio.run(run())


def test_no_more_than_two_provider_jobs_run_and_pending_capacity_is_bounded():
    rt = module()

    async def run():
        gate, two_started = asyncio.Event(), asyncio.Event()
        active, peak = 0, 0

        async def execute(seg):
            nonlocal active, peak
            active += 1
            peak = max(peak, active)
            if active == 2:
                two_started.set()
            try:
                await gate.wait()
                yield {"type": "stt.final", "source_text": "source"}
                yield {"type": "chunk.complete", "ok": True}
            finally:
                active -= 1

        async def noop(*args):
            return None

        pipe = rt.OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, noop, noop)
        jobs = [pipe.submit(segment(number)) for number in range(1, 5)]
        await asyncio.wait_for(two_started.wait(), 0.5)
        assert active == 2
        assert pipe.pending_count == 4
        with pytest.raises(rt.RealtimePipelineBusy):
            pipe.submit(segment(5))
        gate.set()
        await asyncio.gather(*jobs)
        assert peak == 2
        await pipe.close()
    asyncio.run(run())


def test_duplicate_segment_joins_same_job_without_duplicate_execution():
    rt = module()

    async def run():
        started, release = asyncio.Event(), asyncio.Event()
        executions = []

        async def execute(seg):
            executions.append(seg.segment_id)
            started.set()
            await release.wait()
            yield {"type": "stt.final", "source_text": "source"}
            yield {"type": "chunk.complete", "ok": True}

        async def noop(*args):
            return None

        pipe = rt.OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, noop, noop)
        original = pipe.submit(segment(1))
        await asyncio.wait_for(started.wait(), 0.5)
        replay = pipe.submit(segment(1))
        assert replay is original
        release.set()
        await original
        assert executions == ["seg-1"]
        await pipe.close()
    asyncio.run(run())


@pytest.mark.parametrize("failure_kind", ["exception", "partial_eof"])
def test_failed_first_segment_prevents_later_success_commit(failure_kind):
    rt = module()

    async def run():
        release, second_ready = asyncio.Event(), asyncio.Event()
        committed, errors = [], []

        async def execute(seg):
            yield {"type": "stt.final", "source_text": f"source-{seg.number}"}
            if seg.number == 1:
                await release.wait()
                if failure_kind == "exception":
                    raise RuntimeError("private-provider-secret")
                return
            second_ready.set()
            yield {"type": "chunk.complete", "ok": True}

        async def text(*args):
            return None

        async def success(seg, events):
            committed.append(seg.number)

        async def failure(seg, code):
            errors.append(code)

        pipe = rt.OrderedRealtimePipeline("CAPTION_ONLY", execute, text, success, failure)
        first, second = pipe.submit(segment(1)), pipe.submit(segment(2))
        await asyncio.wait_for(second_ready.wait(), 0.5)
        release.set()
        await asyncio.gather(first, second, return_exceptions=True)
        assert committed == []
        assert errors == ["REALTIME_PROCESSING_FAILED"]
        assert pipe.stopped
        await pipe.close()
    asyncio.run(run())


def test_stop_cancels_running_and_queued_jobs_without_late_commit():
    rt = module()

    async def run():
        started = asyncio.Event()
        cancelled, committed, errors = [], [], []

        async def execute(seg):
            started.set()
            try:
                await asyncio.Event().wait()
                yield {"type": "chunk.complete", "ok": True}
            finally:
                cancelled.append(seg.number)

        async def noop(*args):
            return None

        async def success(seg, events):
            committed.append(seg.number)

        async def failure(seg, code):
            errors.append(code)

        pipe = rt.OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, success, failure)
        jobs = [pipe.submit(segment(number)) for number in range(1, 5)]
        await asyncio.wait_for(started.wait(), 0.5)
        await pipe.close()
        assert all(job.done() for job in jobs)
        assert cancelled
        assert committed == []
        assert errors == []
        assert pipe.pending_count == 0
        with pytest.raises(rt.RealtimePipelineBusy):
            pipe.submit(segment(5))
    asyncio.run(run())
