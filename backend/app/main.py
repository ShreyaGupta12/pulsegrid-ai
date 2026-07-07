from fastapi import FastAPI
from fastapi.responses import JSONResponse

from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    description="AI-powered Decision Intelligence Platform for District Public Healthcare",
    version="0.1.0",
)


@app.get("/", tags=["Root"])
async def root():
    return {
        "THIS_IS_THE_NEW_BACKEND": True,
        "application": settings.app_name,
        "environment": settings.app_env,
        "database": settings.postgres_db,
    }


@app.get("/health", tags=["Health"])
async def health():
    return JSONResponse(
        status_code=200,
        content={
            "status": "healthy",
            "service": "backend",
            "environment": settings.app_env,
        },
    )