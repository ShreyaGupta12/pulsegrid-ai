import pytest

from app.core.config import settings


def test_production_cors_requires_exact_https_origin(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(
        settings,
        "CORS_ORIGINS",
        "https://pulsegrid-ai12.web.app",
    )
    monkeypatch.setattr(
        settings,
        "DATABASE_URL",
        "postgresql+psycopg://user:secret@/pulsegrid"
        "?host=/cloudsql/project:region:instance",
    )

    assert settings.cors_origins == ["https://pulsegrid-ai12.web.app"]


@pytest.mark.parametrize(
    "origins",
    [
        "*",
        "http://pulsegrid-ai12.web.app",
        "https://pulsegrid-ai12.web.app/",
        "https://pulsegrid-ai12.web.app/path",
        "http://localhost:5173",
    ],
)
def test_production_cors_rejects_non_exact_or_insecure_origins(
    monkeypatch,
    origins,
):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "CORS_ORIGINS", origins)

    with pytest.raises(ValueError, match="Production CORS_ORIGINS"):
        assert settings.cors_origins


def test_production_cors_rejects_local_database_url(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(
        settings,
        "CORS_ORIGINS",
        "https://pulsegrid-ai12.web.app",
    )
    monkeypatch.setattr(
        settings,
        "DATABASE_URL",
        "postgresql+psycopg://user:secret@localhost/pulsegrid",
    )

    with pytest.raises(ValueError, match="must not point to localhost"):
        assert settings.cors_origins
