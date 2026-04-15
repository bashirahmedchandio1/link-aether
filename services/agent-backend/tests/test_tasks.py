"""Basic tests for task endpoints using FastAPI TestClient."""
import pytest
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient


@pytest.fixture()
def client():
    # Patch settings and db before importing app
    with (
        patch("config.Settings", MagicMock(return_value=MagicMock(
            supabase_url="http://fake",
            supabase_service_role_key="fake",
            supabase_jwt_secret="fake-secret",
            anthropic_api_key="fake",
            whatsapp_verify_token="token",
            whatsapp_app_secret="",
            whatsapp_phone_number_id="",
            whatsapp_access_token="",
            google_client_id="",
            google_client_secret="",
            google_redirect_uri="",
            linkedin_client_id="",
            linkedin_client_secret="",
            linkedin_redirect_uri="",
            meta_app_id="",
            meta_app_secret="",
            meta_redirect_uri="",
            app_env="test",
            frontend_url="http://localhost:3000",
        ))),
        patch("database.get_db", MagicMock()),
    ):
        from main import app
        yield TestClient(app)


def test_health(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_tasks_require_auth(client):
    resp = client.get("/tasks")
    assert resp.status_code == 403  # No auth header


def test_webhook_verify(client):
    resp = client.get(
        "/webhook/whatsapp",
        params={
            "hub.mode": "subscribe",
            "hub.verify_token": "token",
            "hub.challenge": "12345",
        },
    )
    assert resp.status_code == 200
    assert resp.json() == 12345
