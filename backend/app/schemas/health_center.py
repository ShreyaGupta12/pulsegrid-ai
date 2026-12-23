from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.health_center import HealthCenterType


class HealthCenterBase(BaseModel):
    center_code: str = Field(..., max_length=20)
    name: str = Field(..., max_length=200)
    type: HealthCenterType

    address: str
    district: str
    state: str
    pincode: str

    latitude: float | None = None
    longitude: float | None = None

    phone_number: str | None = None
    email: EmailStr | None = None

    total_beds: int = Field(..., ge=0)
    occupied_beds: int = Field(default=0, ge=0)
    doctor_capacity: int = Field(..., ge=0)
    pharmacy_capacity: int = Field(..., ge=0)

    is_active: bool = True


class HealthCenterCreate(HealthCenterBase):
    pass


class HealthCenterUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    district: str | None = None
    state: str | None = None
    pincode: str | None = None

    latitude: float | None = None
    longitude: float | None = None

    phone_number: str | None = None
    email: EmailStr | None = None

    total_beds: int | None = Field(default=None, ge=0)
    occupied_beds: int | None = Field(default=None, ge=0)
    doctor_capacity: int | None = Field(default=None, ge=0)
    pharmacy_capacity: int | None = Field(default=None, ge=0)

    is_active: bool | None = None


class HealthCenterResponse(HealthCenterBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
