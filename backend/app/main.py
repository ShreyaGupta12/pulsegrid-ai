from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI(
    title="PulseGrid AI API",
    description="AI-powered Decision Intelligence Platform for District Public Healthcare",
    version="0.1.0",
)


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to PulseGrid AI",
        "status": "running",
    }


@app.get("/health", tags=["Health"])
async def health():
    return JSONResponse(
        status_code=200,
        content={
            "status": "healthy",
            "service": "backend",
        },
    )
from app.core.config import settings


@app.get("/")
async def root():
    return {
        "application": settings.app_name,
        "environment": settings.app_env,
        "database": settings.postgres_db,
    }