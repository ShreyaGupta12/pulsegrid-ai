from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import get_current_role, require_admin
from app.api.deps import get_db
from app.models.doctor_attendance import DoctorAttendance
from app.schemas.doctor_attendance import (
    DoctorAttendanceCreate,
    DoctorAttendanceResponse,
)

router = APIRouter(
    prefix="/doctor-attendance",
    tags=["Doctor Attendance"],
    dependencies=[Depends(get_current_role)],
)


@router.get("", response_model=list[DoctorAttendanceResponse])
def list_attendance(
    attendance_date: date | None = None,
    health_center_id: UUID | None = None,
    db: Session = Depends(get_db),
) -> list[DoctorAttendance]:
    statement = select(DoctorAttendance).order_by(
        DoctorAttendance.attendance_date.desc(),
        DoctorAttendance.doctor_name,
    )
    if attendance_date is not None:
        statement = statement.where(
            DoctorAttendance.attendance_date == attendance_date
        )
    if health_center_id is not None:
        statement = statement.where(
            DoctorAttendance.health_center_id == health_center_id
        )
    return list(db.scalars(statement).all())


@router.post(
    "",
    response_model=DoctorAttendanceResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def create_attendance(
    data: DoctorAttendanceCreate,
    db: Session = Depends(get_db),
) -> DoctorAttendance:
    record = DoctorAttendance(**data.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record
