from uuid import UUID

from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException
from fastapi import status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.repositories.medicine_repository import MedicineRepository
from app.schemas.medicine import (
    MedicineCreate,
    MedicineResponse,
    MedicineUpdate,
)
from app.services.medicine_service import MedicineService
from app.api.auth import get_current_role, require_admin

router = APIRouter(
    prefix="/medicines",
    tags=["Medicines"],
    dependencies=[Depends(get_current_role)],
)


def get_medicine_service(
    db: Session = Depends(get_db),
) -> MedicineService:
    repository = MedicineRepository(db)
    return MedicineService(repository)


@router.get(
    "",
    response_model=list[MedicineResponse],
)
def list_medicines(
    service: MedicineService = Depends(get_medicine_service),
):
    return service.list()


@router.get(
    "/{medicine_id}",
    response_model=MedicineResponse,
)
def get_medicine(
    medicine_id: UUID,
    service: MedicineService = Depends(get_medicine_service),
):
    medicine = service.get(medicine_id)

    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found",
        )

    return medicine


@router.post(
    "",
    response_model=MedicineResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def create_medicine(
    data: MedicineCreate,
    service: MedicineService = Depends(get_medicine_service),
):
    existing = service.get_by_code(data.medicine_code)

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Medicine code already exists",
        )

    return service.create(data)


@router.put(
    "/{medicine_id}",
    response_model=MedicineResponse,
    dependencies=[Depends(require_admin)],
)
def update_medicine(
    medicine_id: UUID,
    data: MedicineUpdate,
    service: MedicineService = Depends(get_medicine_service),
):
    medicine = service.get(medicine_id)

    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found",
        )

    return service.update(medicine, data)


@router.delete(
    "/{medicine_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin)],
)
def delete_medicine(
    medicine_id: UUID,
    service: MedicineService = Depends(get_medicine_service),
):
    medicine = service.get(medicine_id)

    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found",
        )

    service.delete(medicine)
