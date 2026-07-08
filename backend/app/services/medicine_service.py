from uuid import UUID

from app.models.medicine import Medicine
from app.repositories.medicine_repository import MedicineRepository
from app.schemas.medicine import (
    MedicineCreate,
    MedicineUpdate,
)


class MedicineService:
    """
    Business logic for Medicine operations.
    """

    def __init__(self, repository: MedicineRepository):
        self.repository = repository

    def create(self, data: MedicineCreate) -> Medicine:
        return self.repository.create(data)

    def get(self, medicine_id: UUID) -> Medicine | None:
        return self.repository.get(medicine_id)

    def get_by_code(self, medicine_code: str) -> Medicine | None:
        return self.repository.get_by_code(medicine_code)

    def list(self) -> list[Medicine]:
        return self.repository.list()

    def update(
        self,
        medicine: Medicine,
        data: MedicineUpdate,
    ) -> Medicine:
        return self.repository.update(medicine, data)

    def delete(self, medicine: Medicine) -> None:
        self.repository.delete(medicine)
