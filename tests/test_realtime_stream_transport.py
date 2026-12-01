"""Streaming transport must expose early captions, validate completion and never retry."""
import asyncio
import hashlib
import hmac
import importlib
import importlib.util
import json

import httpx
import pytest

from copyfast_bridge import CoreBridgeClient


def module():
    assert importlib.util.find_spec("copyfast_realtime_stream") is not None, (
        "realtime early-event consumer has not been implemented")
    return importlib.import_module("copyfast_realtime_stream")


def payload():
    return {"session_id": "test-session", "actor_id": "test-owner", "sequence": 20,
            "segment_id": "seg-1", "mode": "LIVE_DUB_BILINGUAL",
            "pcm_bytes_b64": "AQABAA==", "start_ms": 0, "end_ms": 4000,
            "source_language": "en", "target_language": "vi"}


def records():
    identity = {"segment_id": "seg-1", "sequence": 20}
    return [
        dict(identity, type="stt.final", source_text="A black hole.", language="en"),
        dict(identity, type="translation.final", source_text="A black hole.",
             translated_text="Một hố đen.", target_language="vi"),
        dict(identity, type="tts.audio", audio_b64="YXVkaW8=", format="mp3", sample_rate=24000),
        dict(identity, type="chunk.complete", session_id="test-session", ok=True),
    ]


def wire(items):
    return "".join(json.dumps(item, ensure_ascii=False) + "\n" for item in items).encode()


def bridge(transport, **overrides):
    config = dict(base_url="http://127.0.0.1:8080", token="test-only-token",
                  hmac_secret="test-only-secret", transport=transport)
    config.update(overrides)
    return CoreBridgeClient(**config)


class Chunks(httpx.AsyncByteStream):
    def __init__(self, chunks):
        self.chunks = chunks
        self.closed = False

    async def __aiter__(self):
        for chunk in self.chunks:
            yield chunk

    async def aclose(self):
        self.closed = True


def test_caption_is_available_before_audio_arrives_and_signed_body_is_exact():
    rt = module()

    async def run():
        release = asyncio.Event()
        calls = []

        class Gated(Chunks):
            async def __aiter__(self):
                yield wire(records()[:2])
                await release.wait()
                yield wire(records()[2:])

        body_stream = Gated([])

        async def transport(request):
            calls.append(request)
            body = json.loads(request.content)
            assert body["stream_events"] is True
            assert body["actor_id"] == "test-owner"
            assert request.headers["X-TOAN-AAS-Actor-ID"] == "test-owner"
            digest = hashlib.sha256(request.content).hexdigest()
            message = (f'{request.headers["X-TOAN-AAS-Timestamp"]}.'
                       f'{request.headers["X-TOAN-AAS-Request-ID"]}.POST.'
                       f'/internal/v1/realtime/process-chunk.{digest}.test-owner').encode()
            expected = hmac.new(b"test-only-secret", message, hashlib.sha256).hexdigest()
            assert request.headers["X-TOAN-AAS-Signature"] == expected
            return httpx.Response(200, headers={"content-type": "application/x-ndjson"},
                                  stream=body_stream)

        original = payload()
        stream = rt.iter_realtime_events(original, "test-owner",
                                        bridge=bridge(httpx.MockTransport(transport)))
        assert (await anext(stream))["source_text"] == "A black hole."
        assert (await anext(stream))["translated_text"] == "Một hố đen."
        next_event = asyncio.create_task(anext(stream))
        await asyncio.sleep(0)
        assert not next_event.done()
        release.set()
        assert (await next_event)["audio_b64"] == "YXVkaW8="
        assert (await anext(stream))["type"] == "chunk.complete"
        with pytest.raises(StopAsyncIteration):
            await anext(stream)
        assert len(calls) == 1
        assert "stream_events" not in original
        assert body_stream.closed
    asyncio.run(run())


def test_utf8_and_json_lines_split_across_arbitrary_network_chunks():
    rt = module()
    raw = wire(records())
    stream_body = Chunks([raw[index:index + 7] for index in range(0, len(raw), 7)])

    async def transport(request):
        return httpx.Response(200, headers={"content-type": "application/x-ndjson"},
                              stream=stream_body)

    async def run():
        output = [item async for item in rt.iter_realtime_events(
            payload(), "test-owner", bridge=bridge(httpx.MockTransport(transport)))]
        assert [item["type"] for item in output] == [
            "stt.final", "translation.final", "tts.audio", "chunk.complete"]
        assert output[1]["translated_text"] == "Một hố đen."
        assert stream_body.closed
    asyncio.run(run())


@pytest.mark.parametrize("bad", [
    "eof", "identity", "order", "unknown", "duplicate", "bad_base64",
    "early_completion", "trailing_event", "completion_not_boolean", "oversize",
    "wrong_content_type", "private_error",
])
def test_invalid_or_partial_stream_never_yields_success_completion(bad):
    rt = module()
    items = records()
    content_type = "application/x-ndjson"
    if bad == "eof":
        items.pop()
    elif bad == "identity":
        items[1]["segment_id"] = "other-segment"
    elif bad == "order":
        items[0], items[1] = items[1], items[0]
    elif bad == "unknown":
        items[0]["type"] = "secret.debug"
    elif bad == "duplicate":
        items.insert(1, dict(items[0]))
    elif bad == "bad_base64":
        items[2]["audio_b64"] = "not-valid-base64"
    elif bad == "early_completion":
        items.pop(2)
    elif bad == "trailing_event":
        items.append(dict(items[2]))
    elif bad == "completion_not_boolean":
        items[-1]["ok"] = "true"
    elif bad == "oversize":
        items[0]["source_text"] = "x" * 2_016_385
    elif bad == "wrong_content_type":
        content_type = "application/json"
    elif bad == "private_error":
        items[2] = dict(items[2], type="chunk.error", ok=False,
                        error_code="private-provider-key", detail="private-upstream-secret")
    calls = []

    async def transport(request):
        calls.append(request)
        return httpx.Response(200, headers={"content-type": content_type},
                              stream=Chunks([wire(items)]))

    async def run():
        output = []
        with pytest.raises(rt.RealtimeStreamError) as error:
            async for item in rt.iter_realtime_events(
                    payload(), "test-owner", bridge=bridge(httpx.MockTransport(transport))):
                output.append(item)
        assert not any(item["type"] == "chunk.complete" for item in output)
        assert "private" not in str(error.value)
        assert len(calls) == 1
    asyncio.run(run())


@pytest.mark.parametrize("status", [401, 403, 422, 429, 500, 503])
def test_http_rejection_is_safe_and_never_retried(status):
    rt = module()
    calls = []

    async def transport(request):
        calls.append(request)
        return httpx.Response(status, content=b"private-upstream-secret")

    async def run():
        with pytest.raises(rt.RealtimeStreamError) as error:
            async for _ in rt.iter_realtime_events(
                    payload(), "test-owner", bridge=bridge(httpx.MockTransport(transport))):
                pytest.fail("HTTP rejection must emit no event")
        assert "private" not in str(error.value)
        assert len(calls) == 1
        assert error.value.permanent is (status in (401, 403, 422))
    asyncio.run(run())


def test_invalid_bridge_configuration_never_sends_a_request():
    rt = module()

    async def transport(request):
        pytest.fail("configuration failure must precede HTTP")

    async def run():
        with pytest.raises(rt.RealtimeStreamError):
            async for _ in rt.iter_realtime_events(
                payload(), "test-owner",
                bridge=bridge(httpx.MockTransport(transport), base_url="http://untrusted.test")):
                pytest.fail("invalid configuration emits no data")
    asyncio.run(run())


def test_closing_after_caption_closes_upstream_without_waiting_for_audio():
    rt = module()
    upstream = Chunks([wire(records()[:2]), wire(records()[2:])])

    async def transport(request):
        return httpx.Response(200, headers={"content-type": "application/x-ndjson"},
                              stream=upstream)

    async def run():
        stream = rt.iter_realtime_events(
            payload(), "test-owner", bridge=bridge(httpx.MockTransport(transport)))
        assert (await anext(stream))["type"] == "stt.final"
        await stream.aclose()
        assert upstream.closed
    asyncio.run(run())
