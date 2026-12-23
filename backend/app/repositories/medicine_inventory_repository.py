from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.medicine_inventory import MedicineInventory
from app.schemas.medicine_inventory import (
    MedicineInventoryCreate,
    MedicineInventoryUpdate,
)
from app.core.enums import InventoryStatus

class MedicineInventoryRepository:
    """
    Repository responsible for all MedicineInventory database operations.
    """

    def __init__(self, db: Session):
        self.db = db

    def create(
            self,
            data: dict,
            commit: bool = True,
        ) -> MedicineInventory:

            inventory = MedicineInventory(**data)

            self.db.add(inventory)
            self.db.flush()
            if commit:
                self.db.commit()
            self.db.refresh(inventory)

            return inventory

    def get(
        self,
        inventory_id: UUID,
    ) -> MedicineInventory | None:

        stmt = (
            select(MedicineInventory)
            .where(
                MedicineInventory.id == inventory_id,
                MedicineInventory.is_active.is_(True),
            )
        )

        return self.db.execute(stmt).scalar_one_or_none()

    def list_all(self) -> list[MedicineInventory]:

        stmt = (
            select(MedicineInventory)
            .where(MedicineInventory.is_active.is_(True))
            .order_by(MedicineInventory.created_at.desc())
        )

        return list(self.db.execute(stmt).scalars().all())

    def update(
        self,
        inventory: MedicineInventory,
        data: MedicineInventoryUpdate,
    ) -> MedicineInventory:

        updates = data.model_dump(exclude_unset=True)

        for key, value in updates.items():
            setattr(inventory, key, value)

        self.db.commit()
        self.db.refresh(inventory)

        return inventory

    def delete(
        self,
        inventory: MedicineInventory,
    ) -> None:

        inventory.is_active = False
        self.db.commit()

    def get_by_health_center(
        self,
        health_center_id: UUID,
    ) -> list[MedicineInventory]:

        stmt = (
            select(MedicineInventory)
            .where(
                MedicineInventory.health_center_id == health_center_id
            )
            .order_by(MedicineInventory.created_at.desc())
        )

        return list(self.db.execute(stmt).scalars().all())

    def get_by_medicine(
        self,
        medicine_id: UUID,
    ) -> list[MedicineInventory]:

        stmt = (
            select(MedicineInventory)
            .where(
                MedicineInventory.medicine_id == medicine_id
            )
            .order_by(MedicineInventory.created_at.desc())
        )

        return list(self.db.execute(stmt).scalars().all())
    
    def get_low_stock(self):
        return (
            self.db.query(MedicineInventory)
            .filter(
                MedicineInventory.status == InventoryStatus.LOW,
                MedicineInventory.is_active.is_(True),
            )
            .all()
        )


    def get_out_of_stock(self):
        return (
            self.db.query(MedicineInventory)
            .filter(
                MedicineInventory.status == InventoryStatus.OUT_OF_STOCK,
                MedicineInventory.is_active.is_(True),
            )
            .all()
        )


    def get_expired(self):
        return (
            self.db.query(MedicineInventory)
            .filter(
                MedicineInventory.status == InventoryStatus.EXPIRED,
                MedicineInventory.is_active.is_(True),
            )
            .all()
        )

    def list_movements(self, inventory_id: UUID):
        from app.models.stock_movement import StockMovement

        return list(
            self.db.query(StockMovement)
            .filter(StockMovement.inventory_id == inventory_id)
            .order_by(StockMovement.created_at.desc())
            .all()
        )
