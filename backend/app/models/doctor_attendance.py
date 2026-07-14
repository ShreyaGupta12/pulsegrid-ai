from datetime import date
from datetime import datetime
from uuid import UUID

from sqlalchemy import Date
from sqlalchemy import DateTime
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship
from sqlalchemy import Enum as SqlEnum

from app.models.base_model import BaseModel
from app.core.enums import AttendanceStatus


class DoctorAttendance(BaseModel):
    __tablename__ = "doctor_attendance"

    health_center_id: Mapped[UUID] = mapped_column(
        ForeignKey("health_centers.id"),
        nullable=False,
        index=True,
    )

    doctor_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    specialization: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    attendance_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    status: Mapped[AttendanceStatus] = mapped_column(
        SqlEnum(AttendanceStatus),
        nullable=False,
        default=AttendanceStatus.PRESENT,
    )

    check_in_time: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    check_out_time: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    patients_seen: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    remarks: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    health_center = relationship("HealthCenter")
