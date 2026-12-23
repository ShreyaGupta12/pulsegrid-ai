from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class StockMovementCreate(BaseModel):
    movement_type: str = Field(pattern="^(RECEIPT|ISSUE)$")
    quantity: int = Field(gt=0)
    notes: str | None = Field(default=None, max_length=500)


class StockMovementResponse(BaseModel):
    id: UUID
    inventory_id: UUID
    movement_type: str
    quantity: int
    actor: str
    notes: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RedistributionRequestCreate(BaseModel):
    donor_inventory_id: UUID
    recipient_inventory_id: UUID
    quantity: int = Field(gt=0)
    decision_note: str | None = Field(default=None, max_length=500)


class RedistributionDecision(BaseModel):
    decision_note: str | None = Field(default=None, max_length=500)


class RedistributionRequestResponse(BaseModel):
    id: UUID
    donor_inventory_id: UUID
    recipient_inventory_id: UUID
    quantity: int
    status: str
    requested_by: str
    decided_by: str | None
    decision_note: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
