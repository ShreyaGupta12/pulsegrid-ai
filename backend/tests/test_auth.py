import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import get_db
from app.api.auth import get_current_role, require_admin
from app.core.config import settings
from app.main import app


def no_database():
    yield None


def test_configured_tokens_map_to_roles(monkeypatch):
    admin_token = "a" * 32
    viewer_token = "v" * 32
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", admin_token)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", viewer_token)

    assert get_current_role(
        HTTPAuthorizationCredentials(scheme="Bearer", credentials=admin_token)
    ) == "admin"
    assert get_current_role(
        HTTPAuthorizationCredentials(scheme="Bearer", credentials=viewer_token)
    ) == "viewer"


def test_rejects_requests_when_auth_is_not_configured(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "")
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "")

    with pytest.raises(HTTPException) as error:
        get_current_role(None)

    assert error.value.status_code == 503


def test_configured_tokens_must_be_long_and_distinct(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "short-token")
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "v" * 32)
    with pytest.raises(HTTPException) as short_error:
        get_current_role(None)
    assert "at least 32 characters" in short_error.value.detail

    same_token = "s" * 32
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", same_token)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", same_token)
    with pytest.raises(HTTPException) as duplicate_error:
        get_current_role(None)
    assert "must be different" in duplicate_error.value.detail


def test_both_tokens_are_required(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "a" * 32)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "")

    with pytest.raises(HTTPException) as error:
        get_current_role(None)

    assert error.value.status_code == 503
    assert "Separate admin and viewer" in error.value.detail


def test_viewer_cannot_use_admin_dependency():
    with pytest.raises(HTTPException) as error:
        require_admin("viewer")

    assert error.value.status_code == 403


def test_operational_aggregates_require_auth_and_patient_records_require_admin(
    monkeypatch,
):
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "a" * 32)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "v" * 32)
    app.dependency_overrides[get_db] = no_database
    try:
        with TestClient(app) as client:
            assert client.get("/api/v1/dashboard/summary").status_code == 401
            viewer_headers = {"Authorization": f"Bearer {'v' * 32}"}
            assert client.get(
                "/api/v1/patient-visits",
                headers=viewer_headers,
            ).status_code == 403
            assert client.get(
                "/api/v1/auth/session",
                headers=viewer_headers,
            ).json() == {"role": "viewer"}
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_cors_allows_configured_frontend_origin():
    with TestClient(app) as client:
        response = client.options(
            "/api/v1/health",
            headers={
                "Origin": "http://127.0.0.1:5173",
                "Access-Control-Request-Method": "GET",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == (
        "http://127.0.0.1:5173"
    )
    assert "access-control-allow-credentials" not in response.headers


def test_health_fails_when_required_tokens_are_missing(monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "a" * 32)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "")
    app.dependency_overrides[get_db] = no_database
    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/health")
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 503
    assert "Separate admin and viewer" in response.json()["detail"]


def test_health_fails_when_database_is_unavailable(monkeypatch):
    class UnavailableDatabase:
        def execute(self, _statement):
            raise SQLAlchemyError("Synthetic database outage")

    def unavailable_database():
        yield UnavailableDatabase()

    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", "a" * 32)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", "v" * 32)
    app.dependency_overrides[get_db] = unavailable_database
    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/health")
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 503
    assert response.json()["detail"] == "Database is unavailable."
    assert "Synthetic database outage" not in response.text
