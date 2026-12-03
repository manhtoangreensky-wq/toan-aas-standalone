"""An older Bot ignoring signed context must not be accepted as contextual success."""

import asyncio
import hashlib
import hmac
import json

import httpx
import pytest

from copyfast_bridge import CoreBridgeClient
from copyfast_realtime_stream import RealtimeStreamError, _event, iter_realtime_events


def payload(context=True):
    value = {"session_id": "diagnostic-session", "actor_id": "diagnostic-owner",
             "segment_id": "segment-2", "sequence": 40, "target_language": "vi",
             "mode": "CAPTION_TRANSLATE"}
    if context:
        value["translation_context"] = [
            {"source_text": "Prior.", "translated_text": "Trước."}]
    return value


def translated(**fields):
    return dict(type="translation.final", segment_id="segment-2", sequence=40,
                source_text="Current.", translated_text="Hiện tại.",
                target_language="vi", **fields)


@pytest.mark.parametrize("empty", [False, True])
@pytest.mark.parametrize("marker", [None, 0, True, "1", 1.0, 2])
def test_context_request_rejects_missing_or_noncanonical_version(marker, empty):
    event = translated() if marker is None else translated(translation_context_version=marker)
    body = payload()
    if empty:
        body["translation_context"] = []
    with pytest.raises(RealtimeStreamError):
        _event(event, body, ["translation.final"], 0, "Current.", "")


@pytest.mark.parametrize("empty", [False, True])
def test_version_one_is_preserved_but_legacy_request_keeps_old_shape(empty):
    body = payload()
    if empty:
        body["translation_context"] = []
    result, _, _ = _event(translated(translation_context_version=1), body,
                           ["translation.final"], 0, "Current.", "")
    assert result.get("translation_context_version") == 1
    legacy, _, _ = _event(translated(), payload(False), ["translation.final"],
                           0, "Current.", "")
    assert legacy == translated()


@pytest.mark.parametrize("empty", [False, True])
def test_actual_transport_signs_exact_context_and_validates_acknowledged_version(empty):
    calls = []

    def receive(request):
        calls.append(request)
        data = json.loads(request.content)
        assert data["translation_context"] == ([] if empty else [
            {"source_text": "Prior.", "translated_text": "Trước."}])
        digest = hashlib.sha256(request.content).hexdigest()
        signed = (f'{request.headers["x-toan-aas-timestamp"]}.'
                  f'{request.headers["x-toan-aas-request-id"]}.POST.'
                  f'/internal/v1/realtime/process-chunk.{digest}.diagnostic-owner').encode()
        assert request.headers["x-toan-aas-signature"] == hmac.new(
            b"diagnostic-hmac", signed, hashlib.sha256).hexdigest()
        events = [
            {"type": "stt.final", "segment_id": "segment-2", "sequence": 40,
             "source_text": "Current.", "language": "en"},
            translated(translation_context_version=1),
            {"type": "chunk.complete", "segment_id": "segment-2", "sequence": 40,
             "session_id": "diagnostic-session", "ok": True}]
        body = "".join(json.dumps(event, ensure_ascii=False) + "\n" for event in events)
        return httpx.Response(200, content=body.encode(),
                              headers={"content-type": "application/x-ndjson"})

    async def run():
        bridge = CoreBridgeClient(base_url="http://127.0.0.1:1",
                                  token="diagnostic-token", hmac_secret="diagnostic-hmac",
                                  transport=httpx.MockTransport(receive))
        body = payload()
        if empty:
            body["translation_context"] = []
        return [event async for event in iter_realtime_events(
            body, "diagnostic-owner", bridge=bridge)]

    events = asyncio.run(run())
    assert len(calls) == 1
    assert events[1].get("translation_context_version") == 1
    assert events[-1]["type"] == "chunk.complete"
