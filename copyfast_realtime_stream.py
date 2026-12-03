"""Bounded, non-retrying streaming transport for the canonical realtime Bot route."""
from __future__ import annotations

import asyncio
import base64
import binascii
import json
import time
import uuid

import httpx

from copyfast_bridge import CoreBridgeClient, _safe_error_code


class RealtimeStreamError(Exception):
    """Finite public-safe failure; never carries URLs, response text or credentials."""

    def __init__(self, code: str, *, permanent: bool = False):
        super().__init__(code)
        self.code = code
        self.permanent = permanent


def _invalid():
    return RealtimeStreamError("CORE_BRIDGE_INVALID_RESPONSE")


def _event(event, payload, expected, position, source_text, translated_text):
    if not isinstance(event, dict) or event.get("segment_id") != payload["segment_id"]:
        raise _invalid()
    if type(event.get("sequence")) is not int or event["sequence"] != payload["sequence"]:
        raise _invalid()
    kind = event.get("type")
    if kind == "chunk.error":
        raise RealtimeStreamError("REALTIME_PROCESSING_FAILED")
    if position >= len(expected) or kind != expected[position]:
        raise _invalid()
    identity = {"type": kind, "segment_id": payload["segment_id"],
                "sequence": payload["sequence"]}

    def text(key, limit=4000):
        value = event.get(key, "")
        if not isinstance(value, str) or len(value) > limit:
            raise _invalid()
        return value

    if kind == "stt.final":
        source_text = text("source_text")
        result = dict(identity, source_text=source_text, language=text("language", 64))
    elif kind == "translation.final":
        if text("source_text") != source_text:
            raise _invalid()
        translated_text = text("translated_text")
        if source_text.strip() and not translated_text.strip():
            raise _invalid()
        if text("target_language", 64) != payload.get("target_language", "vi"):
            raise _invalid()
        result = dict(identity, source_text=source_text, translated_text=translated_text,
                      target_language=event["target_language"])
        if "translation_context" in payload:
            version = event.get("translation_context_version")
            if type(version) is not int or version != 1:
                raise _invalid()
            result["translation_context_version"] = 1
    elif kind == "tts.audio":
        audio = text("audio_b64", 2_000_000)
        if event.get("error") or (translated_text.strip() and not audio):
            raise _invalid()
        try:
            base64.b64decode(audio, validate=True)
        except (ValueError, binascii.Error):
            raise _invalid() from None
        if event.get("format") not in ("mp3", "wav", "ogg"):
            raise _invalid()
        rate = event.get("sample_rate")
        if type(rate) is not int or not 8000 <= rate <= 96000:
            raise _invalid()
        result = dict(identity, audio_b64=audio, format=event["format"], sample_rate=rate)
    else:
        if event.get("ok") is not True or event.get("session_id") != payload["session_id"]:
            raise _invalid()
        result = dict(identity, session_id=payload["session_id"], ok=True)
    return result, source_text, translated_text


async def iter_realtime_events(payload: dict, actor_id: str, *, bridge=None):
    """Yield validated early events; hold success completion until clean response EOF.

    This is realtime-only. Shared bridge request/JSON APIs and provider policy stay
    unchanged. Caller owns segment dedupe, ordered delivery and final settlement.
    """
    bridge = bridge if bridge is not None else CoreBridgeClient()
    if bridge.configuration_error:
        raise RealtimeStreamError(bridge.configuration_error, permanent=True)
    if (
        not actor_id or len(actor_id) > 128
        or payload.get("actor_id") != actor_id
        or not payload.get("session_id") or not payload.get("segment_id")
        or type(payload.get("sequence")) is not int or payload["sequence"] <= 0
    ):
        raise RealtimeStreamError("ACTOR_OR_SEGMENT_INVALID", permanent=True)
    mode = payload.get("mode", "LIVE_DUB_BILINGUAL")
    if mode not in ("CAPTION_ONLY", "CAPTION_TRANSLATE", "LIVE_DUB", "LIVE_DUB_BILINGUAL"):
        raise RealtimeStreamError("INVALID_REALTIME_MODE", permanent=True)
    expected = ["stt.final"]
    if mode != "CAPTION_ONLY":
        expected.append("translation.final")
    if mode in ("LIVE_DUB", "LIVE_DUB_BILINGUAL"):
        expected.append("tts.audio")
    expected.append("chunk.complete")

    signed_payload = dict(payload, stream_events=True)
    body = json.dumps(signed_payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    path = "/internal/v1/realtime/process-chunk"
    headers = bridge._headers("POST", path, body, request_id=str(uuid.uuid4()), actor_id=actor_id)
    headers["Accept"] = "application/x-ndjson"
    position, total_bytes = 0, 0
    source_text, translated_text = "", ""
    buffer = b""
    completion = None
    deadline = time.monotonic() + 15.0
    try:
        async with httpx.AsyncClient(
            base_url=bridge.base_url, transport=bridge.transport,
            timeout=httpx.Timeout(12.0, connect=4.0), follow_redirects=False,
        ) as client:
            async with client.stream("POST", path, content=body, headers=headers) as response:
                if response.status_code != 200:
                    raise RealtimeStreamError(
                        _safe_error_code(response.status_code),
                        permanent=response.status_code in (400, 401, 403, 404, 422),
                    )
                if response.headers.get("content-type", "").split(";", 1)[0].strip() != "application/x-ndjson":
                    raise _invalid()
                chunks = response.aiter_bytes()
                while True:
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        raise RealtimeStreamError("CORE_BRIDGE_UNAVAILABLE")
                    try:
                        chunk = await asyncio.wait_for(anext(chunks), remaining)
                    except StopAsyncIteration:
                        break
                    total_bytes += len(chunk)
                    if total_bytes > 2_100_000:
                        raise _invalid()
                    buffer += chunk
                    while b"\n" in buffer:
                        line, buffer = buffer.split(b"\n", 1)
                        if not line.strip():
                            continue
                        if len(line) > 2_016_384 or completion is not None:
                            raise _invalid()
                        event, source_text, translated_text = _event(
                            json.loads(line.decode("utf-8")), payload, expected, position,
                            source_text, translated_text,
                        )
                        position += 1
                        if event["type"] == "chunk.complete":
                            completion = event
                        else:
                            yield event
                    if len(buffer) > 2_016_384:
                        raise _invalid()
                if buffer.strip() or completion is None or position != len(expected):
                    raise _invalid()
    except RealtimeStreamError:
        raise
    except (httpx.HTTPError, ValueError, UnicodeError, asyncio.TimeoutError):
        raise RealtimeStreamError("CORE_BRIDGE_UNAVAILABLE") from None
    yield completion
