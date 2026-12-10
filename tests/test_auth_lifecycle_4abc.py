"""Backend & integration contracts for AUTH-LIFECYCLE-4ABC (4a, 4b, 4c)."""
from __future__ import annotations

import importlib
import sys

from fastapi.testclient import TestClient


MODULES = [
    "app", "copyfast_db", "copyfast_auth", "copyfast_auth_throttle",
    "copyfast_bridge", "copyfast_registry", "copyfast_api", "copyfast_pages",
    "copyfast_projects", "copyfast_assets", "copyfast_project_packages",
    "copyfast_document_operations", "copyfast_image_runtime",
    "copyfast_image_operations", "copyfast_support",
]


def _make_client(tmp_path, monkeypatch) -> TestClient:
    monkeypatch.setenv("WEBAPP_SESSION_DB_PATH", str(tmp_path / "auth-lifecycle-4abc.db"))
    monkeypatch.setenv("WEB_SESSION_SECRET", "auth-lifecycle-4abc-session-secret")
    monkeypatch.setenv("WEBAPP_ASSET_VAULT_ENABLED", "true")
    for name in (
        "APP_ENV", "ENVIRONMENT", "RAILWAY_ENVIRONMENT", "RAILWAY_VOLUME_MOUNT_PATH",
        "CORE_BRIDGE_BASE_URL", "CORE_BRIDGE_TOKEN", "CORE_BRIDGE_HMAC_SECRET",
        "WEBAPP_GOOGLE_OAUTH_ENABLED", "GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET",
        "WEBAPP_APPLE_OAUTH_ENABLED", "APPLE_OAUTH_CLIENT_ID", "APPLE_OAUTH_CLIENT_SECRET",
        "WEBAPP_GITHUB_OAUTH_ENABLED", "GITHUB_OAUTH_CLIENT_ID", "GITHUB_OAUTH_CLIENT_SECRET",
        "WEBAPP_TELEGRAM_OAUTH_ENABLED", "TELEGRAM_OAUTH_CLIENT_ID", "TELEGRAM_OAUTH_CLIENT_SECRET",
    ):
        monkeypatch.delenv(name, raising=False)
    for name in MODULES:
        sys.modules.pop(name, None)
    return TestClient(importlib.import_module("app").app)


def test_4a_server_safe_oauth_and_signed_login_continuation_boundaries(tmp_path, monkeypatch) -> None:
    with _make_client(tmp_path, monkeypatch) as client:
        import copyfast_auth

        assert copyfast_auth._safe_oauth_return_path("/video/product") == "/video/product"
        assert copyfast_auth._safe_oauth_return_path("/voice/tts?lang=en") == "/voice/tts?lang=en"
        for loop_or_unsafe in (
            "/login",
            "/login?lang=en",
            "/register",
            "/password-recovery",
            "/onboarding",
            "/admin/login",
            "/dashboard/../api/v1/auth/me",
            "/x/./dashboard",
            "/dashboard\x07",
            "/api/",
            "/internal/",
            "https://attacker.invalid",
            "//attacker.invalid",
        ):
            assert copyfast_auth._safe_oauth_return_path(loop_or_unsafe) == "/dashboard"

        client.post("/api/v1/auth/register", json={"email": "next-owner@example.com", "password": "correct-horse-battery-staple"})
        client.post("/api/v1/auth/login", json={"email": "next-owner@example.com", "password": "correct-horse-battery-staple"})

        no_next = client.get("/login", follow_redirects=False)
        assert no_next.status_code == 307
        assert no_next.headers["location"] == "/dashboard"

        with_next = client.get("/login?next=/video/product", follow_redirects=False)
        assert with_next.status_code == 307
        assert with_next.headers["location"] == "/video/product"

        reg_next = client.get("/register?next=%2Fvoice%2Ftts%3Flang%3Den", follow_redirects=False)
        assert reg_next.status_code == 307
        assert reg_next.headers["location"] == "/voice/tts?lang=en"

        unsafe_next = client.get("/login?next=/login", follow_redirects=False)
        assert unsafe_next.status_code == 307
        assert unsafe_next.headers["location"] == "/dashboard"


def test_4b_provider_capabilities_fail_closed_and_never_leak_secrets(tmp_path, monkeypatch) -> None:
    with _make_client(tmp_path, monkeypatch) as client:
        providers = client.get("/api/v1/auth/providers")
        assert providers.status_code == 200
        payload = providers.json()["data"]["providers"]
        assert payload == {
            "apple": {"enabled": False},
            "github": {"enabled": False},
            "google": {"enabled": False},
            "telegram": {"enabled": False},
        }
        tg_status = client.get("/api/v1/auth/telegram/connection/status")
        assert tg_status.status_code == 200
        assert tg_status.json()["data"]["ready"] is False
        assert "client_secret" not in providers.text.lower()
        assert "client_id" not in providers.text.lower()
        assert "client_secret" not in tg_status.text.lower()
        assert tg_status.json()["data"].get("mode") == "bot_one_time_callback"


def test_4c_account_switch_and_logout_isolate_workspace_data_and_fail_closed(tmp_path, monkeypatch) -> None:
    with _make_client(tmp_path, monkeypatch) as client:
        client.post("/api/v1/auth/register", json={"email": "actor-a@example.com", "password": "correct-horse-battery-staple"})
        login_a = client.post("/api/v1/auth/login", json={"email": "actor-a@example.com", "password": "correct-horse-battery-staple"})
        csrf_a = login_a.json()["data"]["csrf_token"]

        proj_a = client.post(
            "/api/v1/projects",
            headers={"X-CSRF-Token": csrf_a},
            json={
                "title": "Project Secret A",
                "summary": "Owned by A only",
                "workflow_scope": "video",
                "idempotency_key": "proj-a-4abc-001",
            },
        )
        assert proj_a.status_code == 200, proj_a.text
        proj_a_id = proj_a.json()["data"]["project"]["id"]

        draft_a = client.post(
            "/api/v1/workspace/drafts",
            headers={"X-CSRF-Token": csrf_a},
            json={
                "feature_key": "voice_tts",
                "title": "Draft Secret A",
                "input": {"script": "Secret A script", "speed": "1.0", "volume_percent": "100"},
                "idempotency_key": "draft-a-4abc-001",
            },
        )
        assert draft_a.status_code == 200, draft_a.text

        logout_a = client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": csrf_a}, json={})
        assert logout_a.status_code == 200
        assert client.get("/api/v1/projects").status_code == 401
        assert client.get("/api/v1/workspace/drafts").status_code == 401

        client.post("/api/v1/auth/register", json={"email": "actor-b@example.com", "password": "correct-horse-battery-staple"})
        login_b = client.post("/api/v1/auth/login", json={"email": "actor-b@example.com", "password": "correct-horse-battery-staple"})
        assert login_b.status_code == 200
        assert client.get("/api/v1/projects").json()["data"]["items"] == []
        assert client.get("/api/v1/workspace/drafts").json()["data"]["items"] == []
        assert client.get(f"/api/v1/projects/{proj_a_id}").json().get("error_code") in ("PROJECT_NOT_FOUND", "WEB_PROJECT_NOT_FOUND") or client.get(f"/api/v1/projects/{proj_a_id}").status_code in (403, 404)
