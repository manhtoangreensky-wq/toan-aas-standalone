"""Exercise actual authenticated socket, real ingress and session claims without providers."""
import asyncio
import inspect
import struct
import time

from fastapi import WebSocketDisconnect
import pytest

import copyfast_realtime_translate as rt


class Socket:
    def __init__(self):
        self.input = asyncio.Queue()
        self.output = asyncio.Queue()
        self.sent = []
        self.closed = None

    async def accept(self):
        pass

    async def send_json(self, data):
        self.sent.append(data)
        await self.output.put(data)

    async def receive(self):
        message = await self.input.get()
        if message is None:
            raise WebSocketDisconnect(1000)
        return message

    async def close(self, code=1000, reason=""):
        self.closed = code

    async def wait(self, predicate):
        for item in self.sent:
            if predicate(item):
                return item
        while True:
            item = await asyncio.wait_for(self.output.get(), 1.0)
            if predicate(item):
                return item

    def audio(self, start=1, silent=False):
        for seq in range(start, start + 20):
            pcm = (b"\x00\x00" if silent else b"\x50\x05") * 3200
            self.input.put_nowait({"bytes": struct.pack("<I", seq) + pcm})


@pytest.fixture
def setup(monkeypatch):
    session = rt.RealtimeTranslateSession(
        "test-socket-session", rt.RealtimeSessionConfig(
            owner_id="test-owner", mode=rt.RealtimeTranslateMode.LIVE_DUB_BILINGUAL))
    monkeypatch.setenv("REALTIME_STREAM_SECRET", "test-only-stream-secret-32-characters")
    monkeypatch.setattr(rt, "_ACTIVE_SESSIONS", {session.session_id: session})
    monkeypatch.setattr(rt, "_ACTIVE_INGRESS_BUFFERS", {})
    monkeypatch.setattr(rt, "_SESSION_CANONICAL_ACTORS", {session.session_id: "test-owner"})
    monkeypatch.setattr(rt, "_SESSION_UNBILLED_CHARS", {})
    monkeypatch.setattr(rt, "_SESSION_BOT_BRIDGE_OK", {})
    monkeypatch.setattr(rt, "_persist_realtime_session", lambda session: None)
    settlements = []

    async def settle(session, **kwargs):
        settlements.append(kwargs)
        return None

    monkeypatch.setattr(rt, "_settle_realtime_slice", settle)
    return session, settlements


def require_stream_gateway():
    assert "early_events" in inspect.signature(rt.websocket_live_stream).parameters, (
        "actual socket has not been connected to the early-event transport")
    import copyfast_realtime_stream_gateway as gateway
    return gateway


def events(body, text="A black hole."):
    identity = {"segment_id": body["segment_id"], "sequence": body["sequence"]}
    yield dict(identity, type="stt.final", source_text=text, language="en")
    yield dict(identity, type="translation.final", source_text=text,
               translated_text="Một hố đen." if text else "", target_language="vi")
    yield dict(identity, type="tts.audio", audio_b64="YXVkaW8=" if text else "",
               format="mp3", sample_rate=24000)
    yield dict(identity, type="chunk.complete", ok=True, session_id=body["session_id"])


async def start(socket, session):
    token = rt.generate_stream_token(session.session_id, "test-owner", "test-device",
                                     int(time.time()) + 300)
    return asyncio.create_task(rt.websocket_live_stream(
        socket, session.session_id, token=token, early_events=True))


def test_real_socket_captions_are_early_and_stop_is_not_blocked_by_tts(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, settlements = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        tts_started, cancelled = asyncio.Event(), asyncio.Event()

        async def execute(body, actor):
            for event in list(events(body))[:2]:
                yield event
            tts_started.set()
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio()
        await asyncio.wait_for(tts_started.wait(), 1.0)
        translated = await socket.wait(lambda item: item["type"] == "translation.final")
        assert translated["translated_text"] == "Một hố đen."
        assert session.last_ack_seq == 0
        await socket.input.put({"text": '{"type":"session.control","action":"stop"}'})
        await asyncio.wait_for(task, 1.0)
        assert cancelled.is_set()
        assert session.state == rt.RealtimeSessionState.ENDED
        assert session.last_ack_seq == 0
        assert rt._SESSION_BOT_BRIDGE_OK.get(session.session_id, 0) == 0
        assert not any(item["type"] == "tts.audio" for item in socket.sent)
        assert not session.segment_claims
    asyncio.run(run())


def test_next_segment_caption_does_not_wait_for_prior_audio_and_commit_is_ordered(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        release = asyncio.Event()
        calls = []

        async def execute(body, actor):
            calls.append(body["sequence"])
            items = list(events(body, text=f"source-{body['sequence']}"))
            for event in items[:2]:
                yield event
            if body["sequence"] == 20:
                await release.wait()
            for event in items[2:]:
                yield event

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio()
        socket.audio(21)
        await socket.wait(lambda item: item["type"] == "translation.final" and item["sequence"] == 40)
        assert calls == [20, 40]
        assert session.last_ack_seq == 0
        assert not any(item["type"] == "tts.audio" for item in socket.sent)
        release.set()
        await socket.wait(lambda item: item["type"] == "ack" and item["seq"] == 40)
        assert [item["sequence"] for item in socket.sent if item["type"] == "tts.audio"] == [20, 40]
        assert session.range_commit_count == 2
        assert len(session.segments) == 2
        await socket.input.put(None)
        await asyncio.wait_for(task, 1.0)
    asyncio.run(run())


def test_rest_stop_cancels_inflight_before_finalization_and_no_late_commit(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, settlements = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        started, cancelled = asyncio.Event(), asyncio.Event()

        async def execute(body, actor):
            yield list(events(body))[0]
            started.set()
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio()
        await asyncio.wait_for(started.wait(), 1.0)
        result = await rt.stop_session(session.session_id, account={"id": "test-owner"})
        assert result["state"] == "ended"
        assert cancelled.is_set()
        assert session.last_ack_seq == 0
        assert not session.segment_claims
        assert rt._SESSION_BOT_BRIDGE_OK.get(session.session_id, 0) == 0
        await socket.input.put(None)
        await asyncio.wait_for(task, 1.0)
    asyncio.run(run())


def test_partial_transport_failure_ends_without_success_ack_or_charge(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        calls = []

        async def execute(body, actor):
            calls.append(body["sequence"])
            yield list(events(body))[0]
            raise RuntimeError("private-upstream-secret")

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio()
        await socket.wait(lambda item: item["type"] == "session.error")
        await socket.input.put(None)
        await asyncio.wait_for(task, 1.0)
        assert session.last_ack_seq == 0
        assert session.range_commit_count == 0
        assert rt._SESSION_BOT_BRIDGE_OK.get(session.session_id, 0) == 0
        assert calls == [20]
        assert "private" not in str(socket.sent)
        assert not session.segment_claims
    asyncio.run(run())


def test_real_vad_silence_uses_empty_pcm_noop_not_another_asr_provider(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        payloads = []

        async def execute(body, actor):
            payloads.append(body)
            for event in events(body, text=""):
                yield event

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio(silent=True)
        await socket.wait(lambda item: item["type"] == "ack" and item["seq"] == 20)
        assert len(payloads) == 1
        assert payloads[0]["pcm_bytes_b64"] == ""
        assert payloads[0]["end_ms"] - payloads[0]["start_ms"] == 4000
        assert session.segments == []
        await socket.input.put(None)
        await asyncio.wait_for(task, 1.0)
    asyncio.run(run())


def test_reconnect_joins_existing_claim_without_reingest_or_duplicate_tts(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        release = asyncio.Event()
        calls = []

        async def execute(body, actor):
            calls.append(body["sequence"])
            items = list(events(body))
            for event in items[:2]:
                yield event
            await release.wait()
            for event in items[2:]:
                yield event

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        first, second = Socket(), Socket()
        first_task = await start(first, session)
        await first.wait(lambda item: item["type"] == "session.ready")
        first.audio()
        await first.wait(lambda item: item["type"] == "translation.final")
        first_lease = session.current_socket_lease
        second_task = await start(second, session)
        await second.wait(lambda item: item["type"] == "translation.final")
        assert session.current_socket_lease > first_lease
        assert calls == [20]
        second.audio()
        await first.input.put({"text": '{"type":"session.reconnect","last_ack_seq":0}'})
        await asyncio.wait_for(first_task, 1.0)
        assert first.closed == 4409
        release.set()
        await second.wait(lambda item: item["type"] == "ack" and item["seq"] == 20)
        assert calls == [20]
        assert session.total_audio_ms == 4000
        assert session.range_commit_count == 1
        assert len(session.segments) == 1
        assert not any(item["type"] == "tts.audio" for item in first.sent)
        assert len([item for item in second.sent if item["type"] == "tts.audio"]) == 1
        assert rt._SESSION_BOT_BRIDGE_OK[session.session_id] == 1
        await second.input.put(None)
        await asyncio.wait_for(second_task, 1.0)
    asyncio.run(run())


@pytest.mark.parametrize("bad_token", ["forged", "other_owner", "expired"])
def test_new_stream_protocol_cannot_bypass_existing_owner_token_guards(setup, monkeypatch, bad_token):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def forbidden(*args, **kwargs):
        pytest.fail("rejected token must never start a provider")
        yield

    monkeypatch.setattr(gateway, "iter_realtime_events", forbidden)

    async def run():
        token = "forged-token"
        if bad_token != "forged":
            token = rt.generate_stream_token(
                session.session_id,
                "other-owner" if bad_token == "other_owner" else "test-owner",
                "test-device", int(time.time()) - 10 if bad_token == "expired" else int(time.time()) + 300)
        socket = Socket()
        await rt.websocket_live_stream(socket, session.session_id, token=token, early_events=True)
        assert socket.closed in (4401, 4403)
        assert not socket.sent
        assert not gateway._GATEWAYS
        assert session.last_ack_seq == 0
    asyncio.run(run())


def test_malformed_control_does_not_orphan_running_processing(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        started, cancelled = asyncio.Event(), asyncio.Event()

        async def execute(body, actor):
            yield list(events(body))[0]
            started.set()
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        socket = Socket()
        task = await start(socket, session)
        await socket.wait(lambda item: item["type"] == "session.ready")
        socket.audio()
        await asyncio.wait_for(started.wait(), 1.0)
        await socket.input.put({"text": "[]"})
        await socket.input.put({"text": '{"type":"session.control","action":"stop"}'})
        await asyncio.wait_for(task, 1.0)
        assert cancelled.is_set()
        assert session.state == rt.RealtimeSessionState.ENDED
        assert session.last_ack_seq == 0
        assert not session.segment_claims
    asyncio.run(run())


@pytest.mark.parametrize("old_send_fails", [False, True])
def test_old_send_completion_cannot_detach_or_poison_new_socket_generation(
    setup, monkeypatch, old_send_fails,
):
    gateway = require_stream_gateway()
    session, _ = setup

    async def run():
        entered, release = asyncio.Event(), asyncio.Event()

        class OldSocket(Socket):
            async def send_json(self, data):
                entered.set()
                await release.wait()
                if old_send_fails:
                    raise RuntimeError("old socket closed")
                await super().send_json(data)

        old, new = OldSocket(), Socket()
        context = gateway._SessionGateway(session)
        lease = session.acquire_socket_lease(old)
        await context.attach(old, lease)
        event = {"type": "tts.audio", "segment_id": "seg-1", "sequence": 20,
                 "audio_b64": "YXVkaW8=", "format": "mp3", "sample_rate": 24000}
        sending = asyncio.create_task(context.emit(event))
        await asyncio.wait_for(entered.wait(), 0.5)
        next_lease = session.acquire_socket_lease(new)
        await context.attach(new, next_lease)
        release.set()
        await asyncio.wait_for(sending, 0.5)
        assert context.socket is new, "old send must not detach successor"
        await context.emit(event)
        assert len([item for item in new.sent if item["type"] == "tts.audio"]) == 1
        await context.pipeline.close()
    asyncio.run(run())


def test_reconnect_replays_older_buffered_output_before_newer_partial_caption(setup):
    gateway = require_stream_gateway()
    session, _ = setup

    async def run():
        context = gateway._SessionGateway(session)
        old = Socket()
        first_lease = session.acquire_socket_lease(old)
        await context.attach(old, first_lease)
        context.socket = None
        older = [
            {"type": "stt.final", "segment_id": "seg-1", "sequence": 20, "source_text": "first"},
            {"type": "translation.final", "segment_id": "seg-1", "sequence": 20,
             "translated_text": "thứ nhất"},
            {"type": "tts.audio", "segment_id": "seg-1", "sequence": 20, "audio_b64": "YQ=="},
        ]
        newer = [
            {"type": "stt.final", "segment_id": "seg-2", "sequence": 40, "source_text": "second"},
            {"type": "translation.final", "segment_id": "seg-2", "sequence": 40,
             "translated_text": "thứ hai"},
        ]
        for event in older + newer:
            await context.emit(event)
        context.partial_text["seg-2"] = newer
        new = Socket()
        second_lease = session.acquire_socket_lease(new)
        await context.attach(new, second_lease)
        assert [item["sequence"] for item in new.sent if item["type"] == "translation.final"] == [20, 40]
        assert len(new.sent) == 5, "partial replay must not duplicate buffered media"
        await context.pipeline.close()
    asyncio.run(run())


def test_stale_receive_exception_cannot_cancel_successor_processing(setup, monkeypatch):
    gateway = require_stream_gateway()
    session, _ = setup
    monkeypatch.setattr(gateway, "_GATEWAYS", {})

    async def run():
        release = asyncio.Event()
        calls = []

        class OldSocket(Socket):
            async def receive(self):
                message = await super().receive()
                if message.get("text") == "simulate-closed-old-transport":
                    raise RuntimeError("receive after old transport closed")
                return message

        async def execute(body, actor):
            calls.append(body["sequence"])
            items = list(events(body))
            for item in items[:2]:
                yield item
            await release.wait()
            for item in items[2:]:
                yield item

        monkeypatch.setattr(gateway, "iter_realtime_events", execute)
        old, new = OldSocket(), Socket()
        first = await start(old, session)
        await old.wait(lambda item: item["type"] == "session.ready")
        old.audio()
        await old.wait(lambda item: item["type"] == "translation.final")
        second = await start(new, session)
        await new.wait(lambda item: item["type"] == "translation.final")
        await old.input.put({"text": "simulate-closed-old-transport"})
        await asyncio.wait_for(first, 1.0)
        assert session.state == rt.RealtimeSessionState.ACTIVE
        release.set()
        await new.wait(lambda item: item["type"] == "ack" and item["seq"] == 20)
        assert calls == [20]
        assert session.range_commit_count == 1
        await new.input.put(None)
        await asyncio.wait_for(second, 1.0)
    asyncio.run(run())
