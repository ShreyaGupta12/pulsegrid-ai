from datetime import date, datetime
from enum import Enum
from uuid import UUID

from sqlalchemy import Boolean
from sqlalchemy import Date
from sqlalchemy import DateTime
from sqlalchemy import Float
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

from app.models.base_model import BaseModel


from enum import Enum
from app.core.enums import InventoryStatus


class MedicineInventory(BaseModel):
    __tablename__ = "medicine_inventory"

    health_center_id: Mapped[UUID] = mapped_column(
        ForeignKey("health_centers.id"),
        nullable=False,
        index=True,
    )

    medicine_id: Mapped[UUID] = mapped_column(
        ForeignKey("medicines.id"),
        nullable=False,
        index=True,
    )

    current_stock: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    minimum_stock: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=10,
    )

    maximum_stock: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=500,
    )

    reorder_level: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=50,
    )

    unit_cost: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    batch_number: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    expiry_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    last_restocked: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    from sqlalchemy import Enum as SQLEnum

    status: Mapped[InventoryStatus] = mapped_column(
        SQLEnum(InventoryStatus),
        default=InventoryStatus.NORMAL,
        nullable=False,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    health_center = relationship("HealthCenter")

    medicine = relationship("Medicine")

