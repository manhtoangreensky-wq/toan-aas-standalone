"""Realtime-only bounded overlap with separate ordered caption and commit lanes."""
from __future__ import annotations

import asyncio
import logging

from copyfast_realtime_stream import RealtimeStreamError

_LOGGER = logging.getLogger(__name__)
_FAILURE_CAUSES = frozenset({
    "CORE_BRIDGE_NOT_CONFIGURED", "CORE_BRIDGE_INVALID_CONFIGURATION",
    "CORE_BRIDGE_BAD_REQUEST", "CORE_BRIDGE_UNAUTHORIZED", "CORE_BRIDGE_FORBIDDEN",
    "CORE_BRIDGE_NOT_AVAILABLE", "VERSION_CONFLICT_STALE_WRITE",
    "CORE_BRIDGE_UNPROCESSABLE", "CORE_BRIDGE_RATE_LIMITED",
    "CORE_BRIDGE_UNAVAILABLE", "CORE_BRIDGE_INVALID_RESPONSE",
    "ACTOR_OR_SEGMENT_INVALID", "INVALID_REALTIME_MODE", "REALTIME_PROCESSING_FAILED",
})


class RealtimePipelineBusy(Exception):
    pass


class OrderedRealtimePipeline:
    """Two provider jobs, at most four outstanding segments; never skip a failed gap."""

    def __init__(self, mode, execute, on_text, on_success, on_failure, *,
                 wait_for_previous_translation=False):
        self.execute = execute
        self.on_text = on_text
        self.on_success = on_success
        self.on_failure = on_failure
        self.last_text_type = "stt.final" if mode == "CAPTION_ONLY" else "translation.final"
        self.wait_for_previous_translation = (
            bool(wait_for_previous_translation) and self.last_text_type == "translation.final")
        self.stopped = False
        self._slots = asyncio.Semaphore(2)
        self._tasks = {}
        loop = asyncio.get_running_loop()
        self._text_tail = loop.create_future()
        self._text_tail.set_result(True)
        self._commit_tail = loop.create_future()
        self._commit_tail.set_result(True)

    @property
    def pending_count(self):
        return len(self._tasks)

    def submit(self, segment):
        key = segment.segment_id
        if key in self._tasks:
            return self._tasks[key]
        if self.stopped or len(self._tasks) >= 4:
            raise RealtimePipelineBusy("REALTIME_BACKPRESSURE")
        loop = asyncio.get_running_loop()
        text_done, commit_done = loop.create_future(), loop.create_future()
        previous_text, previous_commit = self._text_tail, self._commit_tail
        self._text_tail, self._commit_tail = text_done, commit_done
        task = asyncio.create_task(self._run(
            segment, previous_text, previous_commit, text_done, commit_done))
        self._tasks[key] = task
        task.add_done_callback(lambda done: self._tasks.pop(key, None))
        return task

    async def _run(self, segment, previous_text, previous_commit, text_done, commit_done):
        events, completed, committed = [], False, False
        stream = None
        last_event = "none"
        try:
            if self.stopped:
                return
            if self.wait_for_previous_translation and not await asyncio.shield(previous_text):
                raise RuntimeError("REALTIME_PROCESSING_FAILED")
            async with self._slots:
                if self.stopped:
                    return
                stream = self.execute(segment)
                async for event in stream:
                    if self.stopped:
                        return
                    kind = event.get("type")
                    if kind in ("stt.final", "translation.final", "tts.audio"):
                        last_event = kind
                    if kind == "chunk.complete":
                        if event.get("ok") is not True:
                            raise RuntimeError("REALTIME_PROCESSING_FAILED")
                        completed = True
                        continue
                    if kind in ("stt.final", "translation.final"):
                        if not await asyncio.shield(previous_text):
                            raise RuntimeError("REALTIME_PROCESSING_FAILED")
                        if self.stopped:
                            return
                        await self.on_text(segment, event)
                        if kind == self.last_text_type and not text_done.done():
                            text_done.set_result(True)
                    events.append(event)
                if not completed or not text_done.done() or not text_done.result():
                    raise RuntimeError("REALTIME_PROCESSING_FAILED")
                if not await asyncio.shield(previous_commit) or self.stopped:
                    return
                await self.on_success(segment, events)
                committed = True
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            if not self.stopped:
                cause = exc.code if type(exc) is RealtimeStreamError else None
                cause = cause if type(cause) is str and cause in _FAILURE_CAUSES else "UNCLASSIFIED"
                _LOGGER.warning(
                    "realtime_pipeline_failure cause=%s last_event=%s complete=%d pending=%d",
                    cause, last_event, int(completed), min(self.pending_count, 4))
                self.stopped = True
                current = asyncio.current_task()
                for task in tuple(self._tasks.values()):
                    if task is not current:
                        task.cancel()
                await self.on_failure(segment, "REALTIME_PROCESSING_FAILED")
        finally:
            if stream is not None:
                await stream.aclose()
            if not text_done.done():
                text_done.set_result(False)
            if not commit_done.done():
                commit_done.set_result(committed)

    async def close(self):
        """Cancel current and queued work, waiting for provider transport cleanup."""
        self.stopped = True
        current = asyncio.current_task()
        tasks = [task for task in self._tasks.values() if task is not current]
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        for key, task in tuple(self._tasks.items()):
            if task.done():
                self._tasks.pop(key, None)
