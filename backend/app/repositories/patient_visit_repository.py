from uuid import UUID

from sqlalchemy.orm import Session

from app.models.patient_visit import PatientVisit
from app.schemas.patient_visit import (
    PatientVisitCreate,
    PatientVisitUpdate,
)
from sqlalchemy import func

class PatientVisitRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        data: PatientVisitCreate,
    ) -> PatientVisit:
        visit = PatientVisit(**data.model_dump())

        self.db.add(visit)
        self.db.commit()
        self.db.refresh(visit)

        return visit

    def get(
        self,
        visit_id: UUID,
    ) -> PatientVisit | None:
        return (
            self.db.query(PatientVisit)
            .filter(PatientVisit.id == visit_id)
            .first()
        )

    def list_all(self) -> list[PatientVisit]:
        return (
            self.db.query(PatientVisit)
            .order_by(PatientVisit.visit_date.desc())
            .all()
        )

    def update(
        self,
        visit: PatientVisit,
        data: PatientVisitUpdate,
    ) -> PatientVisit:
        updates = data.model_dump(exclude_unset=True)

        for key, value in updates.items():
            setattr(visit, key, value)

        self.db.commit()
        self.db.refresh(visit)

        return visit

    def delete(
        self,
        visit: PatientVisit,
    ) -> None:
        self.db.delete(visit)
        self.db.commit()

    def get_by_health_center(
        self,
        health_center_id: UUID,
    ) -> list[PatientVisit]:
        return (
            self.db.query(PatientVisit)
            .filter(
                PatientVisit.health_center_id == health_center_id
            )
            .order_by(PatientVisit.visit_date.desc())
            .all()
        )

    def get_by_department(
        self,
        department,
    ) -> list[PatientVisit]:
        return (
            self.db.query(PatientVisit)
            .filter(
                PatientVisit.department == department
            )
            .order_by(PatientVisit.visit_date.desc())
            .all()
        )
    def get_department_statistics(self):
        return (
            self.db.query(
                PatientVisit.department,
                func.count(PatientVisit.id).label("visits"),
            )
            .group_by(PatientVisit.department)
            .order_by(
                func.count(PatientVisit.id).desc()
            )
            .all()
        )