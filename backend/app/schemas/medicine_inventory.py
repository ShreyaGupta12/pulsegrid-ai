from datetime import date
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import Field

from app.core.enums import InventoryStatus


class MedicineInventoryBase(BaseModel):
    health_center_id: UUID
    medicine_id: UUID

    current_stock: int = Field(ge=0)
    minimum_stock: int = Field(ge=0)
    maximum_stock: int = Field(gt=0)
    reorder_level: int = Field(ge=0)

    unit_cost: float | None = Field(default=None, ge=0)

    batch_number: str | None = Field(
        default=None,
        max_length=100,
    )

    expiry_date: date | None = None
    last_restocked: datetime | None = None

    is_active: bool = True


class MedicineInventoryCreate(MedicineInventoryBase):
    pass


class MedicineInventoryUpdate(BaseModel):
    current_stock: int | None = Field(default=None, ge=0)
    minimum_stock: int | None = Field(default=None, ge=0)
    maximum_stock: int | None = Field(default=None, gt=0)
    reorder_level: int | None = Field(default=None, ge=0)

    unit_cost: float | None = Field(default=None, ge=0)

    batch_number: str | None = Field(
        default=None,
        max_length=100,
    )

    expiry_date: date | None = None
    last_restocked: datetime | None = None

    is_active: bool | None = None


class MedicineInventoryResponse(MedicineInventoryBase):
    status: InventoryStatus

    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)