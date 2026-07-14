from app.models.medicine_inventory import MedicineInventory
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.schemas.medicine_inventory import (
    MedicineInventoryCreate,
    MedicineInventoryUpdate,
)
from app.utils.inventory import calculate_inventory_status

class MedicineInventoryService:
    """
    Business logic for Medicine Inventory.
    """

    def __init__(self, repository: MedicineInventoryRepository):
        self.repository = repository

    def create(
            self,
            data: MedicineInventoryCreate,
        ):
            payload = data.model_dump()

            payload["status"] = calculate_inventory_status(
                current_stock=payload["current_stock"],
                reorder_level=payload["reorder_level"],
                expiry_date=payload["expiry_date"],
            )

            return self.repository.create(payload)

    def get(self, inventory_id):
        return self.repository.get(inventory_id)

    def list(self):
        return self.repository.list()

    def update(
        self,
        inventory: MedicineInventory,
        data: MedicineInventoryUpdate,
    ) -> MedicineInventory:

        updates = data.model_dump(exclude_unset=True)

        current_stock = updates.get(
            "current_stock",
            inventory.current_stock,
        )

        reorder_level = updates.get(
            "reorder_level",
            inventory.reorder_level,
        )

        expiry_date = updates.get(
            "expiry_date",
            inventory.expiry_date,
        )

        updates["status"] = calculate_inventory_status(
            current_stock=current_stock,
            reorder_level=reorder_level,
            expiry_date=expiry_date,
        )

        updated_data = MedicineInventoryUpdate(**updates)

        return self.repository.update(
            inventory,
            updated_data,
        )

    def delete(self, inventory: MedicineInventory) -> None:
        self.repository.delete(inventory)

    def get_by_health_center(self, health_center_id):
        return self.repository.get_by_health_center(health_center_id)

    def get_by_medicine(self, medicine_id):
        return self.repository.get_by_medicine(medicine_id)

    def list_low_stock(self):
        return self.repository.get_low_stock()


    def list_out_of_stock(self):
        return self.repository.get_out_of_stock()


    def list_expired(self):
        return self.repository.get_expired()