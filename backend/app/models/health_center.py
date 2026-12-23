"""
Health Center ORM model.
"""

from app.core.enums import HealthCenterType
from sqlalchemy import Boolean
from sqlalchemy import CheckConstraint
from sqlalchemy import Enum as SQLEnum
from sqlalchemy import Float
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.models.base_model import BaseModel


class HealthCenter(BaseModel):
    """
    Represents a government health facility.
    """

    __tablename__ = "health_centers"
    __table_args__ = (
        CheckConstraint(
            "occupied_beds >= 0 AND occupied_beds <= total_beds",
            name="ck_health_centers_occupied_beds_capacity",
        ),
    )

    # -------------------------------------------------------------------------
    # Identity
    # -------------------------------------------------------------------------

    center_code: Mapped[str] = mapped_column(
        String(20),
        unique=True,
        index=True,
        nullable=False,
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True,
    )

    type: Mapped[HealthCenterType] = mapped_column(
        SQLEnum(
            HealthCenterType,
            name="health_center_type",
        ),
        nullable=False,
    )

    # -------------------------------------------------------------------------
    # Location
    # -------------------------------------------------------------------------

    address: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    district: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )

    state: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    pincode: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
    )

    latitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    longitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    # -------------------------------------------------------------------------
    # Contact
    # -------------------------------------------------------------------------

    phone_number: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    email: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    )

    # -------------------------------------------------------------------------
    # Capacity
    # -------------------------------------------------------------------------

    total_beds: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    occupied_beds: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    doctor_capacity: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    pharmacy_capacity: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    # -------------------------------------------------------------------------
    # Status
    # -------------------------------------------------------------------------

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )
