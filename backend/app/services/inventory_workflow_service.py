from datetime import date
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.health_center import HealthCenter
from app.models.medicine_inventory import MedicineInventory
from app.models.redistribution_request import RedistributionRequest
from app.models.stock_movement import StockMovement
from app.schemas.inventory_workflow import (
    RedistributionRequestCreate,
    StockMovementCreate,
)
from app.utils.inventory import calculate_inventory_status


class InventoryWorkflowService:
    def __init__(self, db: Session):
        self.db = db

    def record_movement(
        self,
        inventory_id: UUID,
        data: StockMovementCreate,
        actor: str,
    ) -> StockMovement:
        inventory = self.db.execute(
            select(MedicineInventory)
            .where(MedicineInventory.id == inventory_id)
            .with_for_update()
        ).scalar_one_or_none()
        if inventory is None or not inventory.is_active:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Inventory record not found.")

        new_stock = inventory.current_stock + (
            data.quantity if data.movement_type == "RECEIPT" else -data.quantity
        )
        if new_stock < 0:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Issue quantity exceeds available stock.",
            )
        if new_stock > inventory.maximum_stock:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Receipt would exceed maximum stock capacity.",
            )

        inventory.current_stock = new_stock
        inventory.status = calculate_inventory_status(
            new_stock, inventory.reorder_level, inventory.expiry_date
        )
        movement = StockMovement(
            inventory_id=inventory.id,
            movement_type=data.movement_type,
            quantity=data.quantity,
            actor=actor,
            notes=data.notes,
        )
        self.db.add(movement)
        self._commit()
        self.db.refresh(movement)
        return movement

    def create_redistribution(
        self,
        data: RedistributionRequestCreate,
        actor: str,
    ) -> RedistributionRequest:
        if data.donor_inventory_id == data.recipient_inventory_id:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                "Donor and recipient must be different inventory records.",
            )
        donor = self.db.get(MedicineInventory, data.donor_inventory_id)
        recipient = self.db.get(MedicineInventory, data.recipient_inventory_id)
        if donor is None or recipient is None:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND,
                "Donor or recipient inventory record was not found.",
            )
        self._validate_transfer(donor, recipient, data.quantity)
        request = RedistributionRequest(
            donor_inventory_id=donor.id,
            recipient_inventory_id=recipient.id,
            quantity=data.quantity,
            requested_by=actor,
            decision_note=data.decision_note,
        )
        self.db.add(request)
        self._commit()
        self.db.refresh(request)
        return request

    def list_redistributions(self) -> list[RedistributionRequest]:
        return list(
            self.db.scalars(
                select(RedistributionRequest).order_by(
                    RedistributionRequest.created_at.desc()
                )
            ).all()
        )

    def decide_redistribution(
        self,
        request_id: UUID,
        actor: str,
        approved: bool,
        decision_note: str | None,
    ) -> RedistributionRequest:
        request = self.db.execute(
            select(RedistributionRequest)
            .where(RedistributionRequest.id == request_id)
            .with_for_update()
        ).scalar_one_or_none()
        if request is None:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND, "Redistribution request not found."
            )
        if request.status != "PENDING":
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Only pending redistribution requests can be decided.",
            )

        if approved:
            locked = self.db.execute(
                select(MedicineInventory)
                .where(
                    MedicineInventory.id.in_(
                        [
                            request.donor_inventory_id,
                            request.recipient_inventory_id,
                        ]
                    )
                )
                .order_by(MedicineInventory.id)
                .with_for_update()
            ).scalars().all()
            by_id = {item.id: item for item in locked}
            donor = by_id.get(request.donor_inventory_id)
            recipient = by_id.get(request.recipient_inventory_id)
            if donor is None or recipient is None:
                raise HTTPException(
                    status.HTTP_409_CONFLICT,
                    "Inventory record is no longer available.",
                )
            self._validate_transfer(donor, recipient, request.quantity)
            donor.current_stock -= request.quantity
            recipient.current_stock += request.quantity
            donor.status = calculate_inventory_status(
                donor.current_stock, donor.reorder_level, donor.expiry_date
            )
            recipient.status = calculate_inventory_status(
                recipient.current_stock,
                recipient.reorder_level,
                recipient.expiry_date,
            )
            self.db.add_all(
                [
                    StockMovement(
                        inventory_id=donor.id,
                        movement_type="TRANSFER_OUT",
                        quantity=request.quantity,
                        actor=actor,
                        notes=f"Approved redistribution {request.id}",
                    ),
                    StockMovement(
                        inventory_id=recipient.id,
                        movement_type="TRANSFER_IN",
                        quantity=request.quantity,
                        actor=actor,
                        notes=f"Approved redistribution {request.id}",
                    ),
                ]
            )
            request.status = "APPROVED"
        else:
            request.status = "REJECTED"
        request.decided_by = actor
        request.decision_note = decision_note
        self._commit()
        self.db.refresh(request)
        return request

    def _validate_transfer(
        self,
        donor: MedicineInventory,
        recipient: MedicineInventory,
        quantity: int,
    ) -> None:
        donor_center = self.db.get(HealthCenter, donor.health_center_id)
        recipient_center = self.db.get(HealthCenter, recipient.health_center_id)
        if not donor.is_active or not recipient.is_active:
            raise HTTPException(
                status.HTTP_409_CONFLICT, "Both inventory records must be active."
            )
        if donor.medicine_id != recipient.medicine_id:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                "Donor and recipient must contain the same medicine.",
            )
        if (
            donor_center is None
            or recipient_center is None
            or not donor_center.is_active
            or not recipient_center.is_active
            or donor_center.district != recipient_center.district
        ):
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                "Transfers are limited to active facilities in the same district.",
            )
        today = date.today()
        if (
            (donor.expiry_date and donor.expiry_date < today)
            or (recipient.expiry_date and recipient.expiry_date < today)
        ):
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Expired medicine cannot be redistributed.",
            )
        if donor.current_stock - quantity < donor.minimum_stock:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Transfer would reduce donor stock below its minimum.",
            )
        if recipient.current_stock + quantity > recipient.maximum_stock:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Transfer would exceed recipient storage capacity.",
            )

    def _commit(self) -> None:
        try:
            self.db.commit()
        except SQLAlchemyError:
            self.db.rollback()
            raise
