from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.health_center import HealthCenter
from app.schemas.health_center import (
    HealthCenterCreate,
    HealthCenterUpdate,
)
from sqlalchemy import func

from app.models.patient_visit import PatientVisit
from app.models.medicine_inventory import (
    MedicineInventory,
)
from app.core.enums import InventoryStatus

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
        stmt = select(HealthCenter).where(
            HealthCenter.id == health_center_id
        )

        result = self.db.execute(stmt)

        return result.scalar_one_or_none()

    def get_by_center_code(self, center_code: str) -> HealthCenter | None:
        stmt = select(HealthCenter).where(
            HealthCenter.center_code == center_code
        )

        result = self.db.execute(stmt)

        return result.scalar_one_or_none()

    def list(self) -> list[HealthCenter]:
        stmt = (
            select(HealthCenter)
            .order_by(HealthCenter.name)
        )

        result = self.db.execute(stmt)

        return list(result.scalars().all())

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

    def get_performance(self):
        rows = (
            self.db.query(
                HealthCenter.id,
                HealthCenter.name,

                func.count(
                    PatientVisit.id
                ).label("total_visits"),

                func.count(
                    MedicineInventory.id
                ).filter(
                    MedicineInventory.status
                    == InventoryStatus.LOW
                ).label("low_stock"),

                func.count(
                    MedicineInventory.id
                ).filter(
                    MedicineInventory.status
                    == InventoryStatus.OUT_OF_STOCK
                ).label("out_of_stock"),
            )
            .outerjoin(
                PatientVisit,
                PatientVisit.health_center_id
                == HealthCenter.id,
            )
            .outerjoin(
                MedicineInventory,
                MedicineInventory.health_center_id
                == HealthCenter.id,
            )
            .group_by(
                HealthCenter.id,
                HealthCenter.name,
            )
            .all()
        )

        return rows