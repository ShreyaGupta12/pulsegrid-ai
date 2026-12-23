from datetime import date, timedelta

from sqlalchemy import select

from app.core.config import settings
from app.core.enums import (
    AttendanceStatus,
    Department,
    HealthCenterType,
    InventoryStatus,
    MedicineCategory,
    PatientGender,
)
from app.db.session import SessionLocal
from app.models.doctor_attendance import DoctorAttendance
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit
from app.models.stock_movement import StockMovement


DEMO_CENTERS = (
    ("DEMO-PHC-01", "Demo PHC North", 20, 7),
    ("DEMO-PHC-02", "Demo PHC Central", 20, 18),
    ("DEMO-CHC-01", "Demo CHC South", 60, 21),
)
DEMO_MEDICINE_CODE = "DEMO-MED-01"


def seed() -> None:
    if settings.ENVIRONMENT.casefold() == "production":
        raise RuntimeError("Synthetic demo data cannot be seeded in production.")

    db = SessionLocal()
    try:
        centers: dict[str, HealthCenter] = {}
        for code, name, total_beds, occupied_beds in DEMO_CENTERS:
            center = db.scalar(
                select(HealthCenter).where(HealthCenter.center_code == code)
            )
            if center is None:
                center = HealthCenter(
                    center_code=code,
                    name=name,
                    type=(
                        HealthCenterType.CHC
                        if code.startswith("DEMO-CHC")
                        else HealthCenterType.PHC
                    ),
                    address="Synthetic demo site",
                    district="Demo District",
                    state="Demo State",
                    pincode="000000",
                    total_beds=total_beds,
                    occupied_beds=occupied_beds,
                    doctor_capacity=5,
                    pharmacy_capacity=100,
                    is_active=True,
                )
                db.add(center)
                db.flush()
            centers[code] = center

        medicine = db.scalar(
            select(Medicine).where(
                Medicine.medicine_code == DEMO_MEDICINE_CODE
            )
        )
        if medicine is None:
            medicine = Medicine(
                medicine_code=DEMO_MEDICINE_CODE,
                name="Demo oral rehydration salts",
                generic_name="Synthetic demo medicine",
                category=MedicineCategory.OTHER,
                dosage_form="Powder",
                strength="Demo pack",
                unit="Packet",
                requires_prescription=False,
                is_active=True,
            )
            db.add(medicine)
            db.flush()

        opening_stock = {
            "DEMO-PHC-01": 250,
            "DEMO-PHC-02": 10,
            "DEMO-CHC-01": 0,
        }
        inventory_by_code: dict[str, MedicineInventory] = {}
        for center_code, stock in opening_stock.items():
            center = centers[center_code]
            inventory = db.scalar(
                select(MedicineInventory).where(
                    MedicineInventory.health_center_id == center.id,
                    MedicineInventory.medicine_id == medicine.id,
                )
            )
            if inventory is None:
                inventory = MedicineInventory(
                    health_center_id=center.id,
                    medicine_id=medicine.id,
                    current_stock=stock,
                    minimum_stock=20,
                    maximum_stock=300,
                    reorder_level=50,
                    expiry_date=date.today() + timedelta(days=365),
                    status=(
                        InventoryStatus.OUT_OF_STOCK
                        if stock == 0
                        else InventoryStatus.LOW
                        if stock <= 50
                        else InventoryStatus.NORMAL
                    ),
                    is_active=True,
                )
                db.add(inventory)
                db.flush()
                if stock:
                    db.add(
                        StockMovement(
                            inventory_id=inventory.id,
                            movement_type="INITIAL_BALANCE",
                            quantity=stock,
                            actor="demo-seed",
                            notes="Synthetic demo opening balance.",
                        )
                    )
            inventory_by_code[center_code] = inventory

        today = date.today()
        for offset in range(7):
            visit_date = today - timedelta(days=offset)
            for center in centers.values():
                exists = db.scalar(
                    select(PatientVisit.id).where(
                        PatientVisit.health_center_id == center.id,
                        PatientVisit.visit_date == visit_date,
                        PatientVisit.doctor_name == "Synthetic Demo Clinician",
                    )
                )
                if exists is None:
                    db.add(
                        PatientVisit(
                            health_center_id=center.id,
                            patient_age=30,
                            patient_gender=PatientGender.OTHER,
                            visit_date=visit_date,
                            department=Department.GENERAL,
                            diagnosis="Synthetic demo record",
                            symptoms=None,
                            prescribed_medicines=None,
                            doctor_name="Synthetic Demo Clinician",
                            consultation_time_minutes=15,
                            follow_up_required=False,
                            is_emergency=False,
                        )
                    )

        for center in centers.values():
            exists = db.scalar(
                select(DoctorAttendance.id).where(
                    DoctorAttendance.health_center_id == center.id,
                    DoctorAttendance.attendance_date == today,
                    DoctorAttendance.doctor_name == "Synthetic Demo Clinician",
                )
            )
            if exists is None:
                db.add(
                    DoctorAttendance(
                        health_center_id=center.id,
                        doctor_name="Synthetic Demo Clinician",
                        specialization="Demo",
                        attendance_date=today,
                        status=AttendanceStatus.PRESENT,
                        patients_seen=7,
                        remarks="Synthetic demonstration record.",
                    )
                )

        db.commit()
        print("Synthetic demo facilities and operational records are ready.")
        print("Run this script again safely; existing demo records are retained.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
