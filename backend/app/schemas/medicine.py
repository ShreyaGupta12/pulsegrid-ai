from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.medicine import MedicineCategory


class MedicineBase(BaseModel):
    medicine_code: str = Field(max_length=30)
    name: str = Field(max_length=200)
    generic_name: str = Field(max_length=200)

    category: MedicineCategory

    manufacturer: str | None = None

    dosage_form: str = Field(max_length=100)
    strength: str = Field(max_length=100)
    unit: str = Field(max_length=50)

    requires_prescription: bool = True
    is_active: bool = True


class MedicineCreate(MedicineBase):
    pass


class MedicineUpdate(BaseModel):
    name: str | None = None
    generic_name: str | None = None

    category: MedicineCategory | None = None

    manufacturer: str | None = None

    dosage_form: str | None = None
    strength: str | None = None
    unit: str | None = None

    requires_prescription: bool | None = None
    is_active: bool | None = None


class MedicineResponse(MedicineBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
