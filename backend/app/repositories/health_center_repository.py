from uuid import UUID

from sqlalchemy.orm import Session

from app.models.health_center import HealthCenter
from app.schemas.health_center import (
    HealthCenterCreate,
    HealthCenterUpdate,
)


class HealthCenterRepository:
    """
    Repository responsible for all HealthCenter database operations.
    """

    def __init__(self, db: Session):
        self.db = db

    def create(self, data: HealthCenterCreate) -> HealthCenter:
        health_center = HealthCenter(**data.model_dump())

        self.db.add(health_center)
        self.db.commit()
        self.db.refresh(health_center)

        return health_center

    def get(self, health_center_id: UUID) -> HealthCenter | None:
        return (
            self.db.query(HealthCenter)
            .filter(HealthCenter.id == health_center_id)
            .first()
        )

    def get_by_center_code(self, center_code: str) -> HealthCenter | None:
        return (
            self.db.query(HealthCenter)
            .filter(HealthCenter.center_code == center_code)
            .first()
        )

    def list(self) -> list[HealthCenter]:
        return (
            self.db.query(HealthCenter)
            .order_by(HealthCenter.name)
            .all()
        )

    def update(
        self,
        health_center: HealthCenter,
        data: HealthCenterUpdate,
    ) -> HealthCenter:

        updates = data.model_dump(exclude_unset=True)

        for key, value in updates.items():
            setattr(health_center, key, value)

        self.db.commit()
        self.db.refresh(health_center)

        return health_center

    def delete(self, health_center: HealthCenter) -> None:
        self.db.delete(health_center)
        self.db.commit()
