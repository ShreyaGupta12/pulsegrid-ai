from datetime import date, timedelta

import pytest
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError

from app.core.enums import HealthCenterType, InventoryStatus, MedicineCategory
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.stock_movement import StockMovement
from app.schemas.inventory_workflow import (
    RedistributionRequestCreate,
    StockMovementCreate,
)
from app.services.inventory_workflow_service import InventoryWorkflowService


def add_inventory_pair(db):
    donor_center = HealthCenter(
        center_code="T-DONOR",
        name="Donor PHC",
        type=HealthCenterType.PHC,
        address="Demo address",
        district="Same district",
        state="Demo state",
        pincode="000000",
        total_beds=10,
        doctor_capacity=2,
        pharmacy_capacity=20,
    )
    recipient_center = HealthCenter(
        center_code="T-RECIPIENT",
        name="Recipient PHC",
        type=HealthCenterType.PHC,
        address="Demo address",
        district="Same district",
        state="Demo state",
        pincode="000000",
        total_beds=10,
        doctor_capacity=2,
        pharmacy_capacity=20,
    )
    medicine = Medicine(
        medicine_code="T-TRANSFER",
        name="Transfer medicine",
        generic_name="Synthetic test",
        category=MedicineCategory.OTHER,
        dosage_form="Tablet",
        strength="10 mg",
        unit="Tablet",
    )
    db.add_all([donor_center, recipient_center, medicine])
    db.flush()
    donor = MedicineInventory(
        health_center_id=donor_center.id,
        medicine_id=medicine.id,
        current_stock=100,
        minimum_stock=20,
        maximum_stock=200,
        reorder_level=50,
        expiry_date=date.today() + timedelta(days=90),
        status=InventoryStatus.NORMAL,
    )
    recipient = MedicineInventory(
        health_center_id=recipient_center.id,
        medicine_id=medicine.id,
        current_stock=5,
        minimum_stock=10,
        maximum_stock=100,
        reorder_level=25,
        expiry_date=date.today() + timedelta(days=90),
        status=InventoryStatus.LOW,
    )
    db.add_all([donor, recipient])
    db.commit()
    return donor, recipient


def test_transfer_requires_approval_and_records_both_movements(db):
    donor, recipient = add_inventory_pair(db)
    service = InventoryWorkflowService(db)

    request = service.create_redistribution(
        RedistributionRequestCreate(
            donor_inventory_id=donor.id,
            recipient_inventory_id=recipient.id,
            quantity=15,
        ),
        actor="admin",
    )
    assert request.status == "PENDING"
    assert db.get(MedicineInventory, donor.id).current_stock == 100
    assert db.get(MedicineInventory, recipient.id).current_stock == 5

    approved = service.decide_redistribution(
        request.id,
        actor="admin",
        approved=True,
        decision_note="Approved after review",
    )

    assert approved.status == "APPROVED"
    assert db.get(MedicineInventory, donor.id).current_stock == 85
    assert db.get(MedicineInventory, recipient.id).current_stock == 20
    assert db.query(StockMovement).count() == 2


def test_rejects_transfer_that_breaches_donor_minimum(db):
    donor, recipient = add_inventory_pair(db)
    service = InventoryWorkflowService(db)

    with pytest.raises(HTTPException) as error:
        service.create_redistribution(
            RedistributionRequestCreate(
                donor_inventory_id=donor.id,
                recipient_inventory_id=recipient.id,
                quantity=81,
            ),
            actor="admin",
        )

    assert error.value.status_code == 409
    assert db.query(MedicineInventory).filter_by(id=donor.id).one().current_stock == 100


def test_issue_movement_cannot_make_stock_negative(db):
    donor, _ = add_inventory_pair(db)

    with pytest.raises(HTTPException) as error:
        InventoryWorkflowService(db).record_movement(
            donor.id,
            StockMovementCreate(movement_type="ISSUE", quantity=101),
            actor="admin",
        )

    assert error.value.status_code == 409
    assert db.get(MedicineInventory, donor.id).current_stock == 100
    assert db.query(StockMovement).count() == 0


def test_failed_movement_commit_rolls_back_stock_and_audit_record(db, monkeypatch):
    donor, _ = add_inventory_pair(db)

    def fail_commit():
        raise SQLAlchemyError("Synthetic commit failure")

    monkeypatch.setattr(db, "commit", fail_commit)

    with pytest.raises(SQLAlchemyError, match="Synthetic commit failure"):
        InventoryWorkflowService(db).record_movement(
            donor.id,
            StockMovementCreate(movement_type="ISSUE", quantity=10),
            actor="admin",
        )

    db.expire_all()
    assert db.get(MedicineInventory, donor.id).current_stock == 100
    assert db.query(StockMovement).count() == 0


def test_transfer_rejects_recipient_capacity_excess(db):
    donor, recipient = add_inventory_pair(db)
    recipient.current_stock = 95
    db.commit()

    with pytest.raises(HTTPException) as error:
        InventoryWorkflowService(db).create_redistribution(
            RedistributionRequestCreate(
                donor_inventory_id=donor.id,
                recipient_inventory_id=recipient.id,
                quantity=10,
            ),
            actor="admin",
        )

    assert error.value.status_code == 409
    assert db.query(MedicineInventory).filter_by(id=donor.id).one().current_stock == 100
    assert db.query(MedicineInventory).filter_by(id=recipient.id).one().current_stock == 95


def test_transfer_rejects_cross_district_and_expired_stock(db):
    donor, recipient = add_inventory_pair(db)
    recipient.health_center.district = "Different district"
    db.commit()

    service = InventoryWorkflowService(db)
    data = RedistributionRequestCreate(
        donor_inventory_id=donor.id,
        recipient_inventory_id=recipient.id,
        quantity=10,
    )
    with pytest.raises(HTTPException) as district_error:
        service.create_redistribution(data, actor="admin")
    assert district_error.value.status_code == 422

    recipient.health_center.district = "Same district"
    donor.expiry_date = date.today() - timedelta(days=1)
    db.commit()
    with pytest.raises(HTTPException) as expiry_error:
        service.create_redistribution(data, actor="admin")
    assert expiry_error.value.status_code == 409
