from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.core.enums import AttendanceStatus


class DoctorAttendanceCreate(BaseModel):
    health_center_id: UUID
    doctor_name: str = Field(min_length=1, max_length=150)
    specialization: str = Field(min_length=1, max_length=100)
    attendance_date: date
    status: AttendanceStatus
    check_in_time: datetime | None = None
    check_out_time: datetime | None = None
    patients_seen: int = Field(default=0, ge=0)
    remarks: str | None = Field(default=None, max_length=255)

    @model_validator(mode="after")
    def validate_times(self):
        if (
            self.check_in_time
            and self.check_out_time
            and self.check_out_time < self.check_in_time
        ):
            raise ValueError("Check-out time must be after check-in time.")
        return self


class DoctorAttendanceResponse(DoctorAttendanceCreate):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
