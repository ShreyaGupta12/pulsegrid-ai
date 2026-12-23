from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.api.dependencies.services import get_health_center_service
from app.schemas.health_center import (
    HealthCenterCreate,
    HealthCenterResponse,
    HealthCenterUpdate,
)
from app.services.health_center_service import HealthCenterService
from app.api.auth import get_current_role, require_admin

router = APIRouter(
    prefix="/health-centers",
    tags=["Health Centers"],
    dependencies=[Depends(get_current_role)],
)



@router.post(
    "",
    response_model=HealthCenterResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def create_health_center(
    data: HealthCenterCreate,
    service: HealthCenterService = Depends(get_health_center_service),
):
    return service.create(data)


@router.get(
    "",
    response_model=list[HealthCenterResponse],
)
def list_health_centers(
    service: HealthCenterService = Depends(get_health_center_service),
):
    return service.list()


@router.get(
    "/{health_center_id}",
    response_model=HealthCenterResponse,
)
def get_health_center(
    health_center_id: UUID,
    service: HealthCenterService = Depends(get_health_center_service),
):
    return service.get(health_center_id)


@router.put(
    "/{health_center_id}",
    response_model=HealthCenterResponse,
    dependencies=[Depends(require_admin)],
)
def update_health_center(
    health_center_id: UUID,
    data: HealthCenterUpdate,
    service: HealthCenterService = Depends(get_health_center_service),
):
    return service.update(health_center_id, data)


@router.delete(
    "/{health_center_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_health_center(
    health_center_id: UUID,
    service: HealthCenterService = Depends(get_health_center_service),
):
    service.delete(health_center_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch(
    "/{health_center_id}/beds",
    response_model=HealthCenterResponse,
    dependencies=[Depends(require_admin)],
)
def set_occupied_beds(
    health_center_id: UUID,
    occupied_beds: int,
    service: HealthCenterService = Depends(get_health_center_service),
):
    if occupied_beds < 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Occupied beds cannot be negative.",
        )
    return service.update(
        health_center_id,
        HealthCenterUpdate(occupied_beds=occupied_beds),
    )
