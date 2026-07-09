from app.models.medicine_inventory import MedicineInventory
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.schemas.medicine_inventory import (
    MedicineInventoryCreate,
    MedicineInventoryUpdate,
)


class MedicineInventoryService:
    """
    Business logic for Medicine Inventory.
    """

    def __init__(self, repository: MedicineInventoryRepository):
        self.repository = repository

    def create(
        self,
        data: MedicineInventoryCreate,
    ) -> MedicineInventory:
        return self.repository.create(data)

    def get(self, inventory_id):
        return self.repository.get(inventory_id)

    def list(self):
        return self.repository.list_all()

    def update(
        self,
        inventory: MedicineInventory,
        data: MedicineInventoryUpdate,
    ) -> MedicineInventory:
        return self.repository.update(inventory, data)

    def delete(self, inventory: MedicineInventory) -> None:
        self.repository.delete(inventory)

    def get_by_health_center(self, health_center_id):
        return self.repository.get_by_health_center(health_center_id)

    def get_by_medicine(self, medicine_id):
        return self.repository.get_by_medicine(medicine_id)
