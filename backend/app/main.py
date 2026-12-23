import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.logging import configure_logging

configure_logging()

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url=None if settings.ENVIRONMENT.casefold() == "production" else "/docs",
    redoc_url=None if settings.ENVIRONMENT.casefold() == "production" else "/redoc",
    openapi_url=(
        None
        if settings.ENVIRONMENT.casefold() == "production"
        else "/openapi.json"
    ),
)

# -----------------------------
# CORS
# -----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)

@app.get("/", tags=["Root"])
async def root():
    return {
        "project": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "healthy",
        "ai": "enabled" if settings.GEMINI_API_KEY else "offline",
    }

logger.info("PulseGrid AI backend initialized.")