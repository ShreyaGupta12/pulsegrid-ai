from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.repositories.patient_visit_repository import (
    PatientVisitRepository,
)
from app.schemas.patient_visit import (
    PatientVisitCreate,
    PatientVisitResponse,
    PatientVisitUpdate,
)
from app.services.patient_visit_service import (
    PatientVisitService,
)
from app.api.auth import require_admin

router = APIRouter(
    prefix="/patient-visits",
    tags=["Patient Visits"],
    dependencies=[Depends(require_admin)],
)


def get_patient_visit_service(
    db: Session = Depends(get_db),
) -> PatientVisitService:
    repository = PatientVisitRepository(db)
    return PatientVisitService(repository)


@router.get(
    "",
    response_model=list[PatientVisitResponse],
)
def list_patient_visits(
    service: PatientVisitService = Depends(
        get_patient_visit_service
    ),
):
    return service.list()


@router.get(
    "/{visit_id}",
    response_model=PatientVisitResponse,
)
def get_patient_visit(
    visit_id: UUID,
    service: PatientVisitService = Depends(
        get_patient_visit_service
    ),
):
    visit = service.get(visit_id)

    if visit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient visit not found",
        )

    return visit


@router.post(
    "",
    response_model=PatientVisitResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def create_patient_visit(
    data: PatientVisitCreate,
    service: PatientVisitService = Depends(
        get_patient_visit_service
    ),
):
    return service.create(data)


@router.put(
    "/{visit_id}",
    response_model=PatientVisitResponse,
    dependencies=[Depends(require_admin)],
)
def update_patient_visit(
    visit_id: UUID,
    data: PatientVisitUpdate,
    service: PatientVisitService = Depends(
        get_patient_visit_service
    ),
):
    visit = service.get(visit_id)

    if visit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient visit not found",
        )

    return service.update(
        visit,
        data,
    )


@router.delete(
    "/{visit_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_patient_visit(
    visit_id: UUID,
    service: PatientVisitService = Depends(
        get_patient_visit_service
    ),
):
    visit = service.get(visit_id)

    if visit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient visit not found",
        )

    service.delete(visit)
