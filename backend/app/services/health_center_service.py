from uuid import UUID

from fastapi import HTTPException, status

from app.models.health_center import HealthCenter
from app.repositories.health_center_repository import HealthCenterRepository
from app.schemas.health_center import (
    HealthCenterCreate,
    HealthCenterUpdate,
)


class HealthCenterService:
    """
    Business logic for Health Centers.
    """

    def __init__(self, repository: HealthCenterRepository):
        self.repository = repository

    def create(self, data: HealthCenterCreate) -> HealthCenter:
        existing = self.repository.get_by_center_code(data.center_code)

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Health center code already exists.",
            )

        return self.repository.create(data)

    def get(self, health_center_id: UUID) -> HealthCenter:
        health_center = self.repository.get(health_center_id)

        if not health_center:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Health center not found.",
            )

        return health_center

    def list(self) -> list[HealthCenter]:
        return self.repository.list()

    def update(
        self,
        health_center_id: UUID,
        data: HealthCenterUpdate,
    ) -> HealthCenter:

        health_center = self.get(health_center_id)

        return self.repository.update(health_center, data)

    def delete(self, health_center_id: UUID) -> None:
        health_center = self.get(health_center_id)

        self.repository.delete(health_center)
