from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration."""

    APP_NAME: str = "PulseGrid AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"

    API_V1_PREFIX: str = "/api/v1"

    LOG_LEVEL: str = "INFO"

    GEMINI_API_KEY: str = ""

    DATABASE_URL: str = (
        "postgresql://postgres:password@localhost/pulsegrid"
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()


settings = get_settings()