from uuid import UUID

from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base_model import BaseModel


class RedistributionRequest(BaseModel):
    __tablename__ = "redistribution_requests"
    __table_args__ = (
        CheckConstraint(
            "quantity > 0", name="ck_redistribution_positive_quantity"
        ),
        CheckConstraint(
            "donor_inventory_id <> recipient_inventory_id",
            name="ck_redistribution_distinct_inventory",
        ),
    )

    donor_inventory_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("medicine_inventory.id"),
        nullable=False,
        index=True,
    )
    recipient_inventory_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("medicine_inventory.id"),
        nullable=False,
        index=True,
    )
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="PENDING"
    )
    requested_by: Mapped[str] = mapped_column(String(100), nullable=False)
    decided_by: Mapped[str | None] = mapped_column(String(100), nullable=True)
    decision_note: Mapped[str | None] = mapped_column(String(500), nullable=True)

    donor_inventory = relationship(
        "MedicineInventory", foreign_keys=[donor_inventory_id]
    )
    recipient_inventory = relationship(
        "MedicineInventory", foreign_keys=[recipient_inventory_id]
    )
