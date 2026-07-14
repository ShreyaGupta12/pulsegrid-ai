from fastapi import APIRouter

from app.api.v1.endpoints import health, workflow

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(workflow.router)

