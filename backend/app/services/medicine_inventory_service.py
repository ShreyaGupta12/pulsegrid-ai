from app.models.medicine_inventory import MedicineInventory
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.schemas.medicine_inventory import (
    MedicineInventoryCreate,
    MedicineInventoryUpdate,
)
from app.utils.inventory import calculate_inventory_status
from fastapi import HTTPException, status
from app.models.stock_movement import StockMovement

class MedicineInventoryService:
    """
    Business logic for Medicine Inventory.
    """

    def __init__(self, repository: MedicineInventoryRepository):
        self.repository = repository

    def create(
            self,
            data: MedicineInventoryCreate,
            actor: str,
        ):
            payload = data.model_dump()

            payload["status"] = calculate_inventory_status(
                current_stock=payload["current_stock"],
                reorder_level=payload["reorder_level"],
                expiry_date=payload["expiry_date"],
            )

            inventory = self.repository.create(payload, commit=False)
            if inventory.current_stock > 0:
                self.repository.db.add(
                    StockMovement(
                        inventory_id=inventory.id,
                        movement_type="INITIAL_BALANCE",
                        quantity=inventory.current_stock,
                        actor=actor,
                        notes="Opening stock recorded at inventory setup.",
                    )
                )
            self.repository.db.commit()
            self.repository.db.refresh(inventory)
            return inventory

    def get(self, inventory_id):
        return self.repository.get(inventory_id)

    def list(self):
        return self.repository.list_all()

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
        maximum_stock = updates.get("maximum_stock", inventory.maximum_stock)
        minimum_stock = updates.get("minimum_stock", inventory.minimum_stock)
        if maximum_stock < minimum_stock:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                "Maximum stock must be at least the minimum stock.",
            )
        if current_stock > maximum_stock:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                "Current stock cannot exceed maximum stock.",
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