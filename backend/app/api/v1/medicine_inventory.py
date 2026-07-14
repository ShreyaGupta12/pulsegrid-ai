from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.schemas.medicine_inventory import (
    MedicineInventoryCreate,
    MedicineInventoryResponse,
    MedicineInventoryUpdate,
)
from app.services.medicine_inventory_service import (
    MedicineInventoryService,
)

router = APIRouter(
    prefix="/medicine-inventory",
    tags=["Medicine Inventory"],
)


def get_medicine_inventory_service(
    db: Session = Depends(get_db),
) -> MedicineInventoryService:
    repository = MedicineInventoryRepository(db)
    return MedicineInventoryService(repository)


@router.get(
    "",
    response_model=list[MedicineInventoryResponse],
)
def list_inventory(
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    return service.list()


@router.get(
    "/{inventory_id}",
    response_model=MedicineInventoryResponse,
)
@router.get(
    "/low-stock",
    response_model=list[MedicineInventoryResponse],
)
def list_low_stock(
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    return service.list_low_stock()


@router.get(
    "/out-of-stock",
    response_model=list[MedicineInventoryResponse],
)
def list_out_of_stock(
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    return service.list_out_of_stock()


@router.get(
    "/expired",
    response_model=list[MedicineInventoryResponse],
)
def list_expired(
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    return service.list_expired()

def get_inventory(
    inventory_id: UUID,
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    inventory = service.get(inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found",
        )

    return inventory


@router.post(
    "",
    response_model=MedicineInventoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_inventory(
    data: MedicineInventoryCreate,
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    return service.create(data)


@router.put(
    "/{inventory_id}",
    response_model=MedicineInventoryResponse,
)
def update_inventory(
    inventory_id: UUID,
    data: MedicineInventoryUpdate,
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    inventory = service.get(inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found",
        )

    return service.update(inventory, data)


@router.delete(
    "/{inventory_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_inventory(
    inventory_id: UUID,
    service: MedicineInventoryService = Depends(
        get_medicine_inventory_service
    ),
):
    inventory = service.get(inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found",
        )

    service.delete(inventory)
