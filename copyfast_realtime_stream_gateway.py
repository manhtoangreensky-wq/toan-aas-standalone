"""Authenticated realtime socket integration; no provider, pricing or wallet authority."""
from __future__ import annotations

import asyncio
import base64
from collections import deque
import json
import logging
import struct

from fastapi import WebSocketDisconnect

import copyfast_realtime_translate as rt
from copyfast_realtime_pipeline import OrderedRealtimePipeline, RealtimePipelineBusy
from copyfast_realtime_stream import iter_realtime_events

_GATEWAYS = {}
_MEDIA_EVENTS = {"stt.final", "translation.final", "tts.audio"}
_LOGGER = logging.getLogger(__name__)
_FAILURE_CODES = frozenset({
    "REALTIME_BACKPRESSURE", "REALTIME_PROCESSING_FAILED",
    "INVALID_AUDIO_FRAME", "INSUFFICIENT_FUNDS",
})


class _SessionGateway:
    def __init__(self, session):
        self.session = session
        self.socket = None
        self.lease = 0
        self.claims = {}
        self.partial_text = {}
        self.buffered_output = []
        self.sent = deque(maxlen=128)
        self.pipeline = OrderedRealtimePipeline(
            session.config.mode.value, self.execute, self.text, self.complete, self.failure,
            wait_for_previous_translation=True)

    async def attach(self, socket, lease):
        self.socket, self.lease = socket, lease
        self.sent.clear()
        await self.flush()
        # Reconnected owner may join an in-flight claim without re-running providers.
        for entries in tuple(self.partial_text.values()):
            for event in tuple(entries):
                await self.emit(event)

    async def emit(self, event, *, terminal=False):
        media = event.get("type") in _MEDIA_EVENTS
        if not terminal and self.session.state in (rt.RealtimeSessionState.ENDED,
                                                   rt.RealtimeSessionState.ERROR):
            return
        key = (event.get("segment_id"), event.get("type"))
        if media and key in self.sent:
            return
        active = (self.socket is not None
                  and self.session.is_socket_lease_active(self.lease)
                  and self.session.active_websocket is self.socket)
        if media and (not active or self.session.state == rt.RealtimeSessionState.PAUSED):
            if len(self.buffered_output) >= 16:
                raise RealtimePipelineBusy("REALTIME_BACKPRESSURE")
            self.buffered_output.append(event)
            return
        if not active:
            return
        socket, lease = self.socket, self.lease
        try:
            await socket.send_json(event)
            if self.socket is socket and self.lease == lease and media:
                self.sent.append(key)
        except (RuntimeError, WebSocketDisconnect):
            if self.socket is socket and self.lease == lease:
                self.socket = None
                if media:
                    self.buffered_output.append(event)
                return
        if media and (self.socket is not socket or self.lease != lease):
            # Old I/O must never detach or poison the successor's dedupe cache.
            await self.emit(event)

    async def flush(self):
        buffered, self.buffered_output = self.buffered_output, []
        for event in buffered:
            await self.emit(event)

    def translation_context(self, before_sequence):
        """Snapshot existing committed and TTS-pending turns; own no new history."""
        records = [(item.segment_id, item.sequence, item.source_text, item.translated_text)
                   for item in self.session.segments if item.is_final]
        records.extend(
            (segment_id, event.get("sequence"), event.get("source_text"),
             event.get("translated_text"))
            for segment_id, events in self.partial_text.items() for event in events
            if event.get("type") == "translation.final")
        turns = {}
        for segment_id, sequence, source, target in records:
            if (segment_id and type(sequence) is int and sequence < before_sequence
                    and isinstance(source, str) and source.strip()
                    and isinstance(target, str) and target.strip()):
                turns[segment_id] = (sequence, source.strip(), target.strip())
        return [{"source_text": source, "translated_text": target}
                for _, source, target in sorted(turns.values(), key=lambda turn: turn[0])[-3:]]

    async def execute(self, segment):
        session = self.session
        actor = str(rt._SESSION_CANONICAL_ACTORS.get(session.session_id) or session.config.owner_id)
        body = {
            "session_id": session.session_id, "actor_id": actor,
            "sequence": segment.sequence_end, "segment_id": segment.segment_id,
            # Existing VAD-confirmed silence uses the canonical ASR empty-PCM no-op.
            # Unknown empty ASR failures remain failures; no automatic paid retry.
            "pcm_bytes_b64": base64.b64encode(
                b"" if segment.is_silence else segment.pcm_bytes).decode("ascii"),
            "start_ms": segment.start_ms, "end_ms": segment.end_ms,
            "source_language": session.config.source_language,
            "target_language": session.config.target_language,
            "mode": session.config.mode.value,
            "voice_profile_id": session.config.voice_profile_id,
            "gender_preference": session.config.gender_preference,
        }
        if session.config.mode.value != "CAPTION_ONLY":
            body["translation_context"] = self.translation_context(segment.sequence_end)
        stream = iter_realtime_events(body, actor)
        try:
            async for event in stream:
                yield event
        finally:
            await stream.aclose()

    async def text(self, segment, event):
        self.partial_text.setdefault(segment.segment_id, []).append(event)
        await self.emit(event)

    async def complete(self, segment, events):
        session = self.session
        if session.state in (rt.RealtimeSessionState.ENDED, rt.RealtimeSessionState.ERROR):
            raise asyncio.CancelledError()
        is_new, ack_seq, _ = session.commit_segment_success(segment, events)
        outcome = rt.SegmentClaimOutcome(
            segment_id=segment.segment_id, sequence_start=segment.sequence_start,
            sequence_end=segment.sequence_end, status="success", events=events,
            ack_seq=ack_seq, committed=True)
        session.record_completed_segment(segment.segment_id, outcome)
        future = self.claims[segment.segment_id][1]
        if not future.done():
            future.set_result(outcome)
        if is_new:
            sid = session.session_id
            # Preserve existing canonical accounting inputs, only once per success.
            for event in events:
                if event.get("type") in ("stt.final", "translation.final"):
                    text = str(event.get("translated_text") or event.get("source_text") or "").strip()
                    if text:
                        rt._SESSION_UNBILLED_CHARS[sid] = (
                            rt._SESSION_UNBILLED_CHARS.get(sid, 0) + len(text))
            rt._SESSION_BOT_BRIDGE_OK[sid] = rt._SESSION_BOT_BRIDGE_OK.get(sid, 0) + 1
        for event in events:
            if event.get("type") == "tts.audio":
                await self.emit(event)
        await self.emit({"type": "ack", "seq": ack_seq})
        new_blocks = session.compute_pending_metering_blocks()
        if new_blocks > 0:
            settled = await rt._settle_realtime_slice(session, block_count=new_blocks, is_final=False)
            await self.emit(settled if settled else session.get_telemetry_usage())
            if settled and settled.get("type") == "session.error":
                await self.failure(segment, "INSUFFICIENT_FUNDS")
        rt._persist_realtime_session(session)

    async def failure(self, segment, code):
        safe_code = code if type(code) is str and code in _FAILURE_CODES else "UNCLASSIFIED"
        _LOGGER.warning("realtime_session_failure code=%s pending=%d",
                        safe_code, min(self.pipeline.pending_count, 4))
        self.session.fail(code)
        await self.pipeline.close()
        await self.emit({
            "type": "session.error", "error_code": code,
            "message": "Phiên dịch đã dừng; phần chưa xử lý không được báo thành công.",
            "fatal": True,
        }, terminal=True)
        if self.socket is not None and self.session.is_socket_lease_active(self.lease):
            await self.socket.close(code=4410, reason="Realtime processing stopped")
        rt._persist_realtime_session(self.session)

    def submit(self, segment):
        session = self.session
        if segment.segment_id in self.claims:
            return
        if segment.segment_id in session.segment_claims:
            raise RealtimePipelineBusy("REALTIME_PROTOCOL_HANDOFF_REQUIRED")
        future = asyncio.get_running_loop().create_future()
        session.register_inflight_claim(segment, future)
        self.claims[segment.segment_id] = (segment, future)
        try:
            task = self.pipeline.submit(segment)
        except RealtimePipelineBusy:
            self.done(segment)
            session.add_pending_retry_segment(segment)
            raise
        task.add_done_callback(lambda done: self.done(segment))

    def done(self, segment):
        claim = self.claims.pop(segment.segment_id, None)
        if claim is not None:
            if not claim[1].done():
                claim[1].set_result(None)
            if self.session.segment_claims.get(segment.segment_id) is claim[1]:
                self.session.unregister_inflight_claim(segment)
        self.partial_text.pop(segment.segment_id, None)


async def stop_realtime_pipeline(session_id):
    context = _GATEWAYS.pop(session_id, None)
    if context is not None:
        await context.pipeline.close()
        context.buffered_output.clear()


async def run_streaming_socket(websocket, session, ingress, socket_lease):
    """Called only after the existing route verifies token, owner and socket lease."""
    sid = session.session_id
    context = _GATEWAYS.get(sid)
    if context is None:
        context = _SessionGateway(session)
        _GATEWAYS[sid] = context
    await context.attach(websocket, socket_lease)
    try:
        while True:
            if not session.is_socket_lease_active(socket_lease):
                await websocket.close(code=4409, reason="Socket lease superseded")
                return
            message = await websocket.receive()
            if not session.is_socket_lease_active(socket_lease):
                await websocket.close(code=4409, reason="Socket lease superseded")
                return
            if message.get("type") == "websocket.disconnect":
                raise WebSocketDisconnect(message.get("code", 1000))
            if session.state in (rt.RealtimeSessionState.ENDED, rt.RealtimeSessionState.ERROR):
                return
            raw = message.get("bytes")
            if raw:
                if len(raw) < 4:
                    continue
                if len(raw) > 64_004 or (len(raw) - 4) % 2:
                    await context.failure(None, "INVALID_AUDIO_FRAME")
                    return
                seq = struct.unpack("<I", raw[:4])[0]
                if session.state == rt.RealtimeSessionState.PAUSED:
                    await context.emit({"type": "session.state", "state": "paused"})
                    continue
                if not session.accept_audio_sequence(seq, duration_ms=(len(raw) - 4) // 32):
                    await context.emit({"type": "ack", "seq": seq, "status": "duplicate_ignored"})
                    continue
                if seq in session.pending_retry_segments:
                    segments = [session.pending_retry_segments[seq]]
                elif seq in session.inflight_claims_by_seq:
                    # Existing context owns the claim; never re-ingest or execute it.
                    continue
                elif seq in session.buffered_seq_set:
                    await context.emit({"type": "buffered", "seq": seq})
                    continue
                else:
                    segments = ingress.push_chunk(seq=seq, pcm_bytes=raw[4:])
                for segment in segments:
                    if session.is_range_processed(segment.sequence_start, segment.sequence_end):
                        await context.emit({"type": "ack", "seq": segment.sequence_end})
                        continue
                    try:
                        context.submit(segment)
                    except RealtimePipelineBusy:
                        await context.failure(segment, "REALTIME_BACKPRESSURE")
                        return
                if not segments:
                    session.mark_sequence_buffered(seq)
                    await context.emit({"type": "buffered", "seq": seq})
            elif message.get("text"):
                try:
                    control = json.loads(message["text"])
                except (ValueError, TypeError):
                    continue
                if not isinstance(control, dict):
                    continue
                kind, action = control.get("type"), str(control.get("action", "")).lower()
                if kind == "session.reconnect":
                    last_ack = control.get("last_ack_seq", 0)
                    if type(last_ack) is not int or last_ack < 0:
                        continue
                    info = session.handle_reconnect(last_ack, ingress=ingress)
                    await context.emit({"type": "session.reconnected", **info})
                elif kind == "session.control":
                    if action == "stop":
                        await stop_realtime_pipeline(sid)
                        settled = await rt._settle_realtime_slice(session, block_count=0, is_final=True)
                        if settled:
                            await context.emit(settled)
                        session.end()
                        rt._persist_realtime_session(session)
                        rt._ACTIVE_INGRESS_BUFFERS.pop(sid, None)
                        await context.emit({"type": "session.state", "state": "ended",
                                            "settled_xu": session.settled_xu}, terminal=True)
                        return
                    if action == "pause":
                        session.pause()
                    elif action == "resume":
                        session.resume()
                        await context.flush()
                    else:
                        continue
                    await context.emit({"type": "session.state", "state": session.state.value})
    except WebSocketDisconnect:
        raise
    except asyncio.CancelledError:
        if session.is_socket_lease_active(socket_lease):
            await stop_realtime_pipeline(sid)
        raise
    except Exception:
        if not session.is_socket_lease_active(socket_lease):
            return
        await stop_realtime_pipeline(sid)
        raise
    finally:
        if context.socket is websocket:
            context.socket = None
        if session.state in (rt.RealtimeSessionState.ENDED, rt.RealtimeSessionState.ERROR):
            await stop_realtime_pipeline(sid)
