"""Finite stop diagnostics must explain failures without changing realtime behavior."""
import asyncio
import logging
from types import SimpleNamespace

import pytest

from copyfast_realtime_pipeline import OrderedRealtimePipeline
from copyfast_realtime_stream import RealtimeStreamError


PRIVATE = "private-transcript-session-token-provider.example"


@pytest.mark.parametrize("last_event", [None, "stt.final", "translation.final", "tts.audio"])
def test_failure_reports_only_finite_cause_and_last_media_event(caplog, last_event):
    caplog.set_level(logging.WARNING)

    async def run():
        calls, commits, failures = [], [], []
        sequence = ["stt.final", "translation.final", "tts.audio"]

        async def execute(segment):
            calls.append(segment.segment_id)
            if last_event:
                for kind in sequence[:sequence.index(last_event) + 1]:
                    yield {"type": kind, "source_text": PRIVATE, "translated_text": PRIVATE,
                           "audio_b64": PRIVATE, "segment_id": PRIVATE}
            raise RealtimeStreamError("CORE_BRIDGE_INVALID_RESPONSE")

        async def text(*args):
            pass

        async def complete(*args):
            commits.append(True)

        async def failure(segment, code):
            failures.append(code)

        pipe = OrderedRealtimePipeline("LIVE_DUB_BILINGUAL", execute, text, complete, failure)
        await pipe.submit(SimpleNamespace(segment_id=PRIVATE))
        assert calls == [PRIVATE]
        assert commits == []
        assert failures == ["REALTIME_PROCESSING_FAILED"]
        assert pipe.stopped
        await pipe.close()

    asyncio.run(run())
    records = [record for record in caplog.records if record.msg.startswith("realtime_pipeline_failure ")]
    assert len(records) == 1
    assert records[0].getMessage() == (
        "realtime_pipeline_failure cause=CORE_BRIDGE_INVALID_RESPONSE "
        f"last_event={last_event or 'none'} complete=0 pending=1")
    assert PRIVATE not in caplog.text
    assert records[0].exc_info is None


def test_unknown_exception_code_or_message_cannot_enter_diagnostics(caplog):
    caplog.set_level(logging.WARNING)

    async def run():
        async def execute(segment):
            if False:
                yield
            error = RuntimeError(PRIVATE)
            error.code = PRIVATE
            raise error

        async def noop(*args):
            pass

        pipe = OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, noop, noop)
        await pipe.submit(SimpleNamespace(segment_id=PRIVATE))
        await pipe.close()

    asyncio.run(run())
    records = [record for record in caplog.records if record.msg.startswith("realtime_pipeline_failure ")]
    assert len(records) == 1
    assert "cause=UNCLASSIFIED last_event=none complete=0 pending=1" in records[0].getMessage()
    assert PRIVATE not in caplog.text
    assert records[0].exc_info is None


@pytest.mark.parametrize("cancel", [False, True])
def test_success_and_explicit_cancellation_do_not_log_processing_failure(caplog, cancel):
    caplog.set_level(logging.WARNING)

    async def run():
        ready = asyncio.Event()
        commits, failures = [], []

        async def execute(segment):
            ready.set()
            if cancel:
                await asyncio.Event().wait()
            yield {"type": "stt.final", "source_text": "hello"}
            yield {"type": "chunk.complete", "ok": True}

        async def noop(*args):
            pass

        async def complete(*args):
            commits.append(True)

        async def failure(*args):
            failures.append(True)

        pipe = OrderedRealtimePipeline("CAPTION_ONLY", execute, noop, complete, failure)
        task = pipe.submit(SimpleNamespace(segment_id=PRIVATE))
        await ready.wait()
        if cancel:
            await pipe.close()
            assert task.cancelled()
        else:
            await task
            await pipe.close()
        assert commits == ([] if cancel else [True])
        assert failures == []

    asyncio.run(run())
    assert not any(record.msg.startswith("realtime_pipeline_failure ") for record in caplog.records)


@pytest.mark.parametrize("code", ["REALTIME_BACKPRESSURE", "REALTIME_PROCESSING_FAILED", PRIVATE])
def test_gateway_terminal_diagnostic_preserves_failure_event_and_cleanup(monkeypatch, caplog, code):
    import copyfast_realtime_stream_gateway as gateway
    import copyfast_realtime_translate as rt

    caplog.set_level(logging.WARNING)
    persisted = []
    monkeypatch.setattr(rt, "_persist_realtime_session", lambda session: persisted.append(session.state))

    async def run():
        session = rt.RealtimeTranslateSession(
            PRIVATE, rt.RealtimeSessionConfig(owner_id=PRIVATE))
        session.start()
        sent, closed = [], []

        class Socket:
            async def send_json(self, event):
                sent.append(event)

            async def close(self, **kwargs):
                closed.append(kwargs)

        socket = Socket()
        context = gateway._SessionGateway(session)
        await context.attach(socket, session.acquire_socket_lease(socket))
        await context.failure(None, code)
        assert session.state == rt.RealtimeSessionState.ERROR
        assert context.pipeline.stopped
        assert context.pipeline.pending_count == 0
        assert sent == [{
            "type": "session.error", "error_code": code,
            "message": "Phiên dịch đã dừng; phần chưa xử lý không được báo thành công.",
            "fatal": True,
        }]
        assert closed == [{"code": 4410, "reason": "Realtime processing stopped"}]
        assert persisted == [rt.RealtimeSessionState.ERROR]

    asyncio.run(run())
    records = [record for record in caplog.records if record.msg.startswith("realtime_session_failure ")]
    assert len(records) == 1
    expected = code if code != PRIVATE else "UNCLASSIFIED"
    assert records[0].getMessage() == f"realtime_session_failure code={expected} pending=0"
    assert PRIVATE not in caplog.text
    assert records[0].exc_info is None
