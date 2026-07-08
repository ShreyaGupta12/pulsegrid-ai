from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.medicine import Medicine
from app.schemas.medicine import (
    MedicineCreate,
    MedicineUpdate,
)


class MedicineRepository:
    """
    Repository responsible for all Medicine database operations.
    """

    def __init__(self, db: Session):
        self.db = db

    def create(self, data: MedicineCreate) -> Medicine:
        medicine = Medicine(**data.model_dump())

        self.db.add(medicine)
        self.db.commit()
        self.db.refresh(medicine)

        return medicine

    def get(self, medicine_id: UUID) -> Medicine | None:
        stmt = (
            select(Medicine)
            .where(Medicine.id == medicine_id)
        )

        result = self.db.execute(stmt)

        return result.scalar_one_or_none()

    def get_by_code(self, medicine_code: str) -> Medicine | None:
        stmt = (
            select(Medicine)
            .where(Medicine.medicine_code == medicine_code)
        )

        result = self.db.execute(stmt)

        return result.scalar_one_or_none()

    def list(self) -> list[Medicine]:
        stmt = (
            select(Medicine)
            .order_by(Medicine.name)
        )

        result = self.db.execute(stmt)

        return list(result.scalars().all())

    def update(
        self,
        medicine: Medicine,
        data: MedicineUpdate,
    ) -> Medicine:

        updates = data.model_dump(exclude_unset=True)

        for key, value in updates.items():
            setattr(medicine, key, value)

        self.db.commit()
        self.db.refresh(medicine)

        return medicine

    def delete(self, medicine: Medicine) -> None:
        self.db.delete(medicine)
        self.db.commit()
