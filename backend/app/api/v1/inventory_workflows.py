from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.auth import get_current_role, require_admin
from app.api.deps import get_db
from app.schemas.inventory_workflow import (
    RedistributionDecision,
    RedistributionRequestCreate,
    RedistributionRequestResponse,
    StockMovementCreate,
    StockMovementResponse,
)
from app.services.inventory_workflow_service import InventoryWorkflowService

router = APIRouter(
    tags=["Inventory Operations"],
    dependencies=[Depends(get_current_role)],
)


@router.post(
    "/medicine-inventory/{inventory_id}/movements",
    response_model=StockMovementResponse,
    status_code=status.HTTP_201_CREATED,
)
def record_stock_movement(
    inventory_id: UUID,
    data: StockMovementCreate,
    db: Session = Depends(get_db),
    role: str = Depends(require_admin),
) -> StockMovementResponse:
    return InventoryWorkflowService(db).record_movement(
        inventory_id, data, actor=role
    )


@router.get(
    "/redistributions",
    response_model=list[RedistributionRequestResponse],
)
def list_redistributions(
    db: Session = Depends(get_db),
) -> list[RedistributionRequestResponse]:
    return InventoryWorkflowService(db).list_redistributions()


@router.post(
    "/redistributions",
    response_model=RedistributionRequestResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_redistribution(
    data: RedistributionRequestCreate,
    db: Session = Depends(get_db),
    role: str = Depends(require_admin),
) -> RedistributionRequestResponse:
    return InventoryWorkflowService(db).create_redistribution(data, actor=role)


@router.post(
    "/redistributions/{request_id}/approve",
    response_model=RedistributionRequestResponse,
)
def approve_redistribution(
    request_id: UUID,
    data: RedistributionDecision,
    db: Session = Depends(get_db),
    role: str = Depends(require_admin),
) -> RedistributionRequestResponse:
    return InventoryWorkflowService(db).decide_redistribution(
        request_id,
        actor=role,
        approved=True,
        decision_note=data.decision_note,
    )


@router.post(
    "/redistributions/{request_id}/reject",
    response_model=RedistributionRequestResponse,
)
def reject_redistribution(
    request_id: UUID,
    data: RedistributionDecision,
    db: Session = Depends(get_db),
    role: str = Depends(require_admin),
) -> RedistributionRequestResponse:
    return InventoryWorkflowService(db).decide_redistribution(
        request_id,
        actor=role,
        approved=False,
        decision_note=data.decision_note,
    )
