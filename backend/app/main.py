from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from app.api.v1.medicines import router as medicine_router
from app.core.config import settings
from app.core.logging import logger
from app.api.v1.health_centers import router as health_center_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup and shutdown events.
    """
    logger.info("🚀 Starting PulseGrid AI Backend")
    yield
    logger.info("🛑 Shutting down PulseGrid AI Backend")


app = FastAPI(
    title=settings.app_name,
    description="AI-powered Decision Intelligence Platform for District Public Healthcare",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(
    health_center_router,
    prefix=settings.api_v1_prefix,
)
app.include_router(
    medicine_router,
    prefix=settings.api_v1_prefix,
)
from app.api.v1.medicine_inventory import (
    router as medicine_inventory_router,
)

app.include_router(
    medicine_inventory_router,
    prefix="/api/v1",
)
from app.api.v1.medicine_inventory import (
    router as medicine_inventory_router,
)
app.include_router(
    medicine_inventory_router,
    prefix="/api/v1",
)
from app.api.v1.medicine_inventory import (
    router as medicine_inventory_router,
)
app.include_router(
    medicine_inventory_router,
    prefix="/api/v1",
)

@app.get("/", tags=["Root"])
async def root():
    logger.info("Root endpoint accessed")

    return {
        "application": settings.app_name,
        "environment": settings.app_env,
        "database": settings.postgres_db,
        "status": "running",
    }


@app.get("/health", tags=["Health"])
async def health():
    logger.info("Health endpoint accessed")

    return JSONResponse(
        status_code=200,
        content={
            "status": "healthy",
            "service": "backend",
            "environment": settings.app_env,
        },
    )
from sqlalchemy import text

from app.db.session import SessionLocal
@app.get("/db-test", tags=["Database"])
async def db_test():
    """
    Verify database connectivity.
    """
    try:
        with SessionLocal() as session:
            session.execute(text("SELECT 1"))

        logger.info("Database connection successful")

        return {
            "database": "connected",
            "status": "healthy",
        }

    except Exception as exc:
        logger.exception("Database connection failed")

        return JSONResponse(
            status_code=500,
            content={
                "database": "disconnected",
                "error": str(exc),
            },
        )
