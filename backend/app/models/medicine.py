from enum import Enum

from sqlalchemy import Boolean
from sqlalchemy import Enum as SqlEnum
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.models.base_model import BaseModel


class MedicineCategory(str, Enum):
    ANTIBIOTIC = "ANTIBIOTIC"
    ANALGESIC = "ANALGESIC"
    ANTIVIRAL = "ANTIVIRAL"
    VACCINE = "VACCINE"
    IV_FLUID = "IV_FLUID"
    EMERGENCY = "EMERGENCY"
    OTHER = "OTHER"


class Medicine(BaseModel):
    __tablename__ = "medicines"

    medicine_code: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(200),
        index=True,
    )

    generic_name: Mapped[str] = mapped_column(
        String(200),
    )

    category: Mapped[MedicineCategory] = mapped_column(
        SqlEnum(MedicineCategory),
    )

    manufacturer: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
    )

    dosage_form: Mapped[str] = mapped_column(
        String(100),
    )

    strength: Mapped[str] = mapped_column(
        String(100),
    )

    unit: Mapped[str] = mapped_column(
        String(50),
    )

    requires_prescription: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )
