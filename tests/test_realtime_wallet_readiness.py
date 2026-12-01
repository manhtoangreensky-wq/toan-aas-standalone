"""Exercise real HTTP admission when the canonical wallet cannot be verified.

The bridge transport and account are isolated test doubles. No production
session, wallet mutation, provider request, or successful live translation is
claimed by these tests.
"""

import os
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import httpx
from fastapi import FastAPI

import copyfast_bridge as bridge
import copyfast_realtime_translate as realtime


class RealtimeWalletReadinessTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, {
            "ENV": "production",
            "REALTIME_STREAM_SECRET": "isolated-realtime-readiness-test-secret",
        }))
        for name in (
            "_ACTIVE_SESSIONS", "_ACTIVE_INGRESS_BUFFERS",
            "_SESSION_CANONICAL_ACTORS", "_SESSION_UNBILLED_CHARS",
            "_SESSION_BOT_BRIDGE_OK", "_SESSION_LAST_BALANCE_AFTER",
        ):
            self.enterContext(patch.object(realtime, name, {}))
        self.persisted = []
        self.enterContext(patch.object(
            realtime, "_persist_realtime_session",
            side_effect=lambda session: self.persisted.append(session.session_id),
        ))

    async def create_session(self, body=None, *, status=200, role="user", configured=True, timeout=False):
        def wallet_transport(request):
            self.assertEqual(request.method, "GET")
            self.assertEqual(request.url.path, "/internal/v1/wallet")
            self.assertEqual(request.headers["X-TOAN-AAS-Actor-ID"], "10001")
            if timeout:
                raise httpx.ConnectTimeout("isolated transport timeout")
            return httpx.Response(status, json=body) if body is not None else httpx.Response(status, text="Unauthorized")

        client = bridge.CoreBridgeClient(
            base_url="https://canonical.invalid" if configured else "",
            token="isolated-wallet-readiness-token",
            hmac_secret="isolated-wallet-readiness-signing-secret",
            transport=httpx.MockTransport(wallet_transport),
        )
        account = {"id": "isolated-web-account", "canonical_user_id": "10001", "role": role}
        app = FastAPI()
        app.include_router(realtime.router)
        app.dependency_overrides[realtime.require_account] = lambda: account
        with patch.object(bridge, "CoreBridgeClient", return_value=client), patch.object(
            bridge, "bridge_request", side_effect=client.request,
        ):
            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(app=app), base_url="https://web.invalid",
            ) as web:
                return await web.post("/api/v1/live-translate/sessions", json={
                    "mode": "LIVE_DUB_BILINGUAL", "source_language": "en", "target_language": "vi",
                })

    def assert_unavailable_without_session(self, response):
        self.assertEqual(response.status_code, 503, response.text)
        self.assertNotIn("PRICING_NOT_CONFIGURED", response.text)
        self.assertNotIn("nạp Xu", response.text)
        self.assertEqual(realtime._ACTIVE_SESSIONS, {})
        self.assertEqual(self.persisted, [])

    async def test_bridge_unauthorized_is_not_reported_as_insufficient_balance(self):
        self.assert_unavailable_without_session(await self.create_session(status=401))

    async def test_admin_role_does_not_hide_broken_bridge_authentication(self):
        self.assert_unavailable_without_session(await self.create_session(status=401, role="admin"))

    async def test_bridge_timeout_is_not_reported_as_insufficient_balance(self):
        self.assert_unavailable_without_session(await self.create_session(timeout=True))

    async def test_unconfigured_bridge_does_not_allocate_a_session(self):
        self.assert_unavailable_without_session(await self.create_session(configured=False))

    async def test_success_without_a_numeric_balance_is_unavailable(self):
        self.assert_unavailable_without_session(await self.create_session({"ok": True, "data": {}}))

    async def test_confirmed_zero_balance_still_requires_payment(self):
        response = await self.create_session({"ok": True, "data": {"balance_xu": 0}})
        self.assertEqual(response.status_code, 402, response.text)
        self.assertEqual(realtime._ACTIVE_SESSIONS, {})
        self.assertEqual(self.persisted, [])

    async def test_confirmed_positive_balance_preserves_admission(self):
        response = await self.create_session({"ok": True, "data": {"balance_xu": 25}})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertTrue(response.json()["ok"])
        self.assertEqual(len(self.persisted), 1)

    async def test_existing_unreconciled_wallet_authority_rules_are_preserved(self):
        body = {
            "ok": False, "error_code": "WALLET_LEDGER_UNRECONCILED",
            "message": "Ví Xu đang chờ đối soát số dư.", "data": {"balance_xu": 500},
        }
        denied = await self.create_session(body)
        self.assertEqual(denied.status_code, 402, denied.text)
        self.assertEqual(self.persisted, [])
        admitted = await self.create_session(body, role="admin")
        self.assertEqual(admitted.status_code, 200, admitted.text)


if __name__ == "__main__":
    unittest.main()
