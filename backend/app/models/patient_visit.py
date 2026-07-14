from datetime import date
from uuid import UUID

from sqlalchemy import Boolean
from sqlalchemy import Date
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

from app.models.base_model import BaseModel
from app.core.enums import PatientGender
from app.core.enums import Department

class PatientVisit(BaseModel):
    __tablename__ = "patient_visits"

    health_center_id: Mapped[UUID] = mapped_column(
        ForeignKey("health_centers.id"),
        nullable=False,
        index=True,
    )

    patient_age: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    patient_gender: Mapped[PatientGender] = mapped_column(
        nullable=False,
    )

    visit_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    department: Mapped[Department] = mapped_column(
        nullable=False,
    )

    diagnosis: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    symptoms: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    prescribed_medicines: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )


    doctor_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    consultation_time_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    follow_up_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    is_emergency: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    health_center = relationship("HealthCenter")
