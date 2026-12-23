from functools import lru_cache
from urllib.parse import urlsplit

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration."""

    APP_NAME: str = "PulseGrid AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"
    LOG_LEVEL: str = "INFO"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash"
    GEMINI_TEMPERATURE: float = 0.2
    GEMINI_MAX_OUTPUT_TOKENS: int = 2048
    DATABASE_URL: str = (
        "postgresql+psycopg://pulsegrid:change_this_password"
        "@localhost:5432/pulsegrid"
    )
    APP_DEBUG: bool = False
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    ADMIN_API_TOKEN: str = ""
    VIEWER_API_TOKEN: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def database_url(self) -> str:
        return self.DATABASE_URL

    @property
    def app_debug(self) -> bool:
        return self.APP_DEBUG

    @property
    def gemini_api_key(self) -> str:
        return self.GEMINI_API_KEY

    @property
    def cors_origins(self) -> list[str]:
        origins = [
            origin.strip()
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]
        if self.ENVIRONMENT.casefold() == "production":
            if not origins:
                raise ValueError(
                    "CORS_ORIGINS must contain the exact HTTPS frontend origin "
                    "in production."
                )
            for origin in origins:
                parsed = urlsplit(origin)
                if (
                    parsed.scheme != "https"
                    or not parsed.hostname
                    or parsed.hostname.casefold() in {"localhost", "127.0.0.1", "::1"}
                    or parsed.path
                    or parsed.query
                    or parsed.fragment
                    or origin != f"https://{parsed.netloc}"
                ):
                    raise ValueError(
                        "Production CORS_ORIGINS entries must be exact HTTPS "
                        "origins with no path, query, or fragment."
                    )

            database = urlsplit(self.DATABASE_URL)
            if database.hostname in {"localhost", "127.0.0.1", "::1"}:
                raise ValueError(
                    "DATABASE_URL must not point to localhost in production."
                )
        return origins


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()


settings = get_settings()
