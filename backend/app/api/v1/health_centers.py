from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.repositories.health_center_repository import HealthCenterRepository
from app.schemas.health_center import (
    HealthCenterCreate,
    HealthCenterResponse,
    HealthCenterUpdate,
)
from app.services.health_center_service import HealthCenterService

router = APIRouter(
    prefix="/health-centers",
    tags=["Health Centers"],
)


def get_service(db: Session = Depends(get_db)) -> HealthCenterService:
    repository = HealthCenterRepository(db)
    return HealthCenterService(repository)


@router.post(
    "",
    response_model=HealthCenterResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_health_center(
    data: HealthCenterCreate,
    service: HealthCenterService = Depends(get_service),
):
    return service.create(data)


@router.get(
    "",
    response_model=list[HealthCenterResponse],
)
def list_health_centers(
    service: HealthCenterService = Depends(get_service),
):
    return service.list()


@router.get(
    "/{health_center_id}",
    response_model=HealthCenterResponse,
)
def get_health_center(
    health_center_id: UUID,
    service: HealthCenterService = Depends(get_service),
):
    return service.get(health_center_id)


@router.put(
    "/{health_center_id}",
    response_model=HealthCenterResponse,
)
def update_health_center(
    health_center_id: UUID,
    data: HealthCenterUpdate,
    service: HealthCenterService = Depends(get_service),
):
    return service.update(health_center_id, data)


@router.delete(
    "/{health_center_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_health_center(
    health_center_id: UUID,
    service: HealthCenterService = Depends(get_service),
):
    service.delete(health_center_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
