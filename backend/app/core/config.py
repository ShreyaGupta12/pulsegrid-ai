from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application configuration loaded from environment variables.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ------------------------------------------------------------------
    # Application
    # ------------------------------------------------------------------

    app_name: str = Field(default="PulseGrid AI")
    app_env: str = Field(default="development")
    app_debug: bool = Field(default=True)

    host: str = Field(default="0.0.0.0")
    port: int = Field(default=8000)

    api_v1_prefix: str = Field(default="/api/v1")

    # ------------------------------------------------------------------
    # Security
    # ------------------------------------------------------------------

    secret_key: str

    jwt_algorithm: str = "HS256"

    access_token_expire_minutes: int = 1440

    # ------------------------------------------------------------------
    # Database
    # ------------------------------------------------------------------

    database_url: str

    postgres_db: str

    postgres_user: str

    postgres_password: str

    # ------------------------------------------------------------------
    # Logging
    # ------------------------------------------------------------------

    log_level: str = "INFO"

    # ------------------------------------------------------------------
    # Gemini
    # ------------------------------------------------------------------

    gemini_api_key: str = ""

    # ------------------------------------------------------------------
    # Google Cloud
    # ------------------------------------------------------------------

    google_cloud_project: str = ""

    cloud_storage_bucket: str = ""

    # ------------------------------------------------------------------
    # CORS
    # ------------------------------------------------------------------

    backend_cors_origins: str = "http://localhost:5173"


@lru_cache
def get_settings() -> Settings:
    """
    Cached settings instance.
    """
    return Settings()


settings = get_settings()
