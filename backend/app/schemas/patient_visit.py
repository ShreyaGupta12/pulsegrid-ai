from datetime import date
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import Field

from app.core.enums import Department
from app.core.enums import PatientGender


class PatientVisitBase(BaseModel):
    health_center_id: UUID

    patient_age: int = Field(ge=0, le=120)

    patient_gender: PatientGender

    visit_date: date

    department: Department

    diagnosis: str | None = Field(
        default=None,
        max_length=500,
    )

    symptoms: str | None = Field(
        default=None,
        max_length=500,
    )

    prescribed_medicines: str | None = Field(
        default=None,
        max_length=500,
    )

    doctor_name: str | None = Field(
        default=None,
        max_length=200,
    )

    consultation_time_minutes: int = Field(
        default=15,
        ge=1,
    )

    follow_up_required: bool = False

    is_emergency: bool = False


class PatientVisitCreate(PatientVisitBase):
    pass


class PatientVisitUpdate(BaseModel):
    patient_age: int | None = Field(default=None, ge=0, le=120)

    patient_gender: PatientGender | None = None

    visit_date: date | None = None

    department: Department | None = None

    diagnosis: str | None = Field(default=None, max_length=500)

    symptoms: str | None = Field(default=None, max_length=500)

    prescribed_medicines: str | None = Field(default=None, max_length=500)

    doctor_name: str | None = Field(default=None, max_length=200)

    consultation_time_minutes: int | None = Field(
        default=None,
        ge=1,
    )

    follow_up_required: bool | None = None

    is_emergency: bool | None = None


class PatientVisitResponse(PatientVisitBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
