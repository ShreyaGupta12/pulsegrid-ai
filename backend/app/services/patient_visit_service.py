from __future__ import annotations

from uuid import UUID

from app.core.enums import Department
from app.models.patient_visit import PatientVisit
from app.repositories.patient_visit_repository import (
    PatientVisitRepository,
)
from app.schemas.patient_visit import (
    PatientVisitCreate,
    PatientVisitUpdate,
)


class PatientVisitService:
    """
    Business logic for Patient Visits.
    """

    def __init__(
        self,
        repository: PatientVisitRepository,
    ):
        self.repository = repository

    def create(
        self,
        data: PatientVisitCreate,
    ) -> PatientVisit:
        return self.repository.create(data)

    def get(
        self,
        visit_id: UUID,
    ) -> PatientVisit | None:
        return self.repository.get(visit_id)

    def list(self) -> list[PatientVisit]:
        return self.repository.list_all()

    def update(
        self,
        visit: PatientVisit,
        data: PatientVisitUpdate,
    ) -> PatientVisit:
        return self.repository.update(visit, data)

    def delete(
        self,
        visit: PatientVisit,
    ) -> None:
        self.repository.delete(visit)

    def get_by_health_center(
        self,
        health_center_id: UUID,
    ) -> list[PatientVisit]:
        return self.repository.get_by_health_center(
            health_center_id
        )

    def get_by_department(
        self,
        department: Department,
    ) -> list[PatientVisit]:
        return self.repository.get_by_department(
            department
        )
