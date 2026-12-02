"""Wire-contract tests for canonical Telegram actor identity on Core Bridge wallet reads."""

import asyncio
import hashlib
import hmac
import json
from pathlib import Path
import sys

import httpx
import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from copyfast_bridge import CoreBridgeClient

BASE_URL = "https://bridge.invalid"
TOKEN = "fixture-token"
HMAC_SECRET = "fixture-hmac"
BARE_ID = "123456789"
ALIAS_ID = "telegram-123456789"
OTHER_ALIAS_ID = "telegram-987654321"
INVALID_ALIAS_ID = "telegram-notnumeric"
SUCCESS_ENVELOPE = {
    "ok": True,
    "status": "completed",
    "message": "fixture",
    "data": {"balance_xu": 7},
    "error_code": None,
}


def _verify_hmac(request: httpx.Request, expected_actor: str) -> bool:
    if request.headers.get("authorization") != f"Bearer {TOKEN}":
        return False
    ts = request.headers.get("x-toan-aas-timestamp", "")
    req_id = request.headers.get("x-toan-aas-request-id", "")
    sig = request.headers.get("x-toan-aas-signature", "")
    actor = request.headers.get("x-toan-aas-actor-id", "")
    if not ts or not req_id or not sig or actor != expected_actor:
        return False
    digest = hashlib.sha256(request.content).hexdigest()
    msg = f"{ts}.{req_id}.{request.method.upper()}.{request.url.path}.{digest}.{expected_actor}".encode("utf-8")
    expected_sig = hmac.new(HMAC_SECRET.encode("utf-8"), msg, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected_sig)


def _make_client(handler) -> CoreBridgeClient:
    return CoreBridgeClient(
        base_url=BASE_URL,
        token=TOKEN,
        hmac_secret=HMAC_SECRET,
        transport=httpx.MockTransport(handler),
    )


@pytest.mark.parametrize("path", ["/internal/v1/wallet", "/internal/v1/wallet/history"])
def test_prefixed_wallet_read_normalizes_query_and_hmac_to_bare_id(path: str) -> None:
    seen: dict[str, object] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["query_uid"] = request.url.params.get("user_id")
        seen["limit"] = request.url.params.get("limit")
        seen["actor"] = request.headers.get("x-toan-aas-actor-id")
        if seen["query_uid"] == BARE_ID and _verify_hmac(request, BARE_ID):
            return httpx.Response(200, json=SUCCESS_ENVELOPE)
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "SIGNATURE_INVALID", "message": "Authentication failed: SIGNATURE_INVALID"})

    params = {"user_id": ALIAS_ID, "limit": "5"}
    original_params = dict(params)
    result = asyncio.run(_make_client(handler).request("GET", path, params=params, actor_id=ALIAS_ID))
    assert params == original_params
    assert seen["limit"] == "5"
    assert seen["query_uid"] == BARE_ID
    assert seen["actor"] == BARE_ID
    assert result["ok"] is True
    assert result["data"] == {"balance_xu": 7}


@pytest.mark.parametrize("path", ["/internal/v1/wallet", "/internal/v1/wallet/history"])
def test_bare_wallet_read_succeeds_unchanged(path: str) -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.params.get("user_id") == BARE_ID and _verify_hmac(request, BARE_ID):
            return httpx.Response(200, json=SUCCESS_ENVELOPE)
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "SIGNATURE_INVALID", "message": "Authentication failed: SIGNATURE_INVALID"})

    result = asyncio.run(_make_client(handler).request("GET", path, params={"user_id": BARE_ID}, actor_id=BARE_ID))
    assert result["ok"] is True
    assert result["data"] == {"balance_xu": 7}


def test_non_wallet_jobs_get_keeps_prefixed_actor_and_hmac() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.params.get("user_id") == ALIAS_ID and request.url.params.get("status") == "done" and _verify_hmac(request, ALIAS_ID):
            return httpx.Response(200, json=SUCCESS_ENVELOPE)
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "SIGNATURE_INVALID", "message": "Authentication failed: SIGNATURE_INVALID"})

    result = asyncio.run(_make_client(handler).request("GET", "/internal/v1/jobs", params={"user_id": ALIAS_ID, "status": "done"}, actor_id=ALIAS_ID))
    assert result["ok"] is True


def test_admin_wallet_credit_post_keeps_prefixed_actor_and_body_bytes() -> None:
    payload = {"user_id": ALIAS_ID, "amount_xu": 5, "idempotency_key": "fixture-idemp-1"}
    expected_body = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")

    def handler(request: httpx.Request) -> httpx.Response:
        if request.content == expected_body and _verify_hmac(request, ALIAS_ID):
            return httpx.Response(200, json=SUCCESS_ENVELOPE)
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "SIGNATURE_INVALID", "message": "Authentication failed: SIGNATURE_INVALID"})

    result = asyncio.run(_make_client(handler).request("POST", "/internal/v1/admin/wallet/credit", payload=payload, actor_id=ALIAS_ID))
    assert result["ok"] is True


def test_mismatched_alias_preserves_mismatch_and_receives_401() -> None:
    seen: dict[str, object] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["query_uid"] = request.url.params.get("user_id")
        seen["actor"] = request.headers.get("x-toan-aas-actor-id")
        seen["hmac_ok"] = _verify_hmac(request, str(seen["actor"] or ""))
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "ACTOR_ID_MISMATCH", "message": "Header actor_id does not match target user_id"})

    result = asyncio.run(_make_client(handler).request("GET", "/internal/v1/wallet", params={"user_id": OTHER_ALIAS_ID}, actor_id=ALIAS_ID))
    assert seen["query_uid"] == OTHER_ALIAS_ID
    assert seen["actor"] == ALIAS_ID
    assert seen["actor"] != seen["query_uid"]
    assert seen["hmac_ok"] is True
    assert result["ok"] is False
    assert result["error_code"] == "ACTOR_ID_MISMATCH"


def test_invalid_nonnumeric_alias_stays_unchanged() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.params.get("user_id") == INVALID_ALIAS_ID and _verify_hmac(request, INVALID_ALIAS_ID):
            return httpx.Response(200, json=SUCCESS_ENVELOPE)
        return httpx.Response(401, json={"ok": False, "status": "error", "error_code": "SIGNATURE_INVALID", "message": "Authentication failed: SIGNATURE_INVALID"})

    result = asyncio.run(_make_client(handler).request("GET", "/internal/v1/wallet", params={"user_id": INVALID_ALIAS_ID}, actor_id=INVALID_ALIAS_ID))
    assert result["ok"] is True
