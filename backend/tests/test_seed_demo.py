from sqlalchemy import func, select
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.models.doctor_attendance import DoctorAttendance
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit
from app.models.stock_movement import StockMovement
from scripts import seed_demo


def test_demo_seed_is_repeatable_and_preserves_existing_demo_values(db, monkeypatch):
    factory = sessionmaker(bind=db.get_bind(), expire_on_commit=False)
    monkeypatch.setattr(seed_demo, "SessionLocal", factory)
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")

    seed_demo.seed()
    center = db.scalar(
        select(HealthCenter).where(HealthCenter.center_code == "DEMO-PHC-01")
    )
    inventory = db.scalar(
        select(MedicineInventory).where(
            MedicineInventory.health_center_id == center.id
        )
    )
    center.name = "Operator-edited demo facility"
    inventory.current_stock = 37
    db.commit()

    def counts() -> tuple[int, int, int, int, int]:
        return (
            db.scalar(select(func.count()).select_from(HealthCenter)),
            db.scalar(select(func.count()).select_from(Medicine)),
            db.scalar(select(func.count()).select_from(MedicineInventory)),
            db.scalar(select(func.count()).select_from(PatientVisit)),
            db.scalar(select(func.count()).select_from(DoctorAttendance)),
        )

    before_counts = counts()
    movement_count = db.scalar(select(func.count()).select_from(StockMovement))
    seed_demo.seed()

    db.refresh(center)
    db.refresh(inventory)
    assert counts() == before_counts
    assert db.scalar(select(func.count()).select_from(StockMovement)) == movement_count
    assert center.name == "Operator-edited demo facility"
    assert inventory.current_stock == 37


def test_demo_seed_refuses_production(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    try:
        seed_demo.seed()
    except RuntimeError as error:
        assert "cannot be seeded in production" in str(error)
    else:
        raise AssertionError("Production seeding was not rejected.")
