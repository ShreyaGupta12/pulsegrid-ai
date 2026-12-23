from datetime import date, timedelta

from app.core.enums import (
    AttendanceStatus,
    Department,
    HealthCenterType,
    InventoryStatus,
    MedicineCategory,
    PatientGender,
)
from app.models.doctor_attendance import DoctorAttendance
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit
from app.repositories.dashboard_repository import DashboardRepository


def test_summary_uses_recorded_facility_inventory_and_visits(db):
    center = HealthCenter(
        center_code="T-PHC-01",
        name="Test PHC",
        type=HealthCenterType.PHC,
        address="Test street",
        district="Test district",
        state="Test state",
        pincode="000000",
        total_beds=10,
        occupied_beds=4,
        doctor_capacity=2,
        pharmacy_capacity=50,
        is_active=True,
    )
    medicine = Medicine(
        medicine_code="T-MED-01",
        name="Test medicine",
        generic_name="Test generic",
        category=MedicineCategory.OTHER,
        dosage_form="Tablet",
        strength="10 mg",
        unit="Tablet",
    )
    db.add_all([center, medicine])
    db.flush()
    db.add(
        MedicineInventory(
            health_center_id=center.id,
            medicine_id=medicine.id,
            current_stock=0,
            minimum_stock=5,
            maximum_stock=100,
            reorder_level=10,
            status=InventoryStatus.OUT_OF_STOCK,
            expiry_date=date.today() + timedelta(days=30),
            is_active=True,
        )
    )
    db.add(
        PatientVisit(
            health_center_id=center.id,
            patient_age=35,
            patient_gender=PatientGender.OTHER,
            visit_date=date.today(),
            department=Department.GENERAL,
            diagnosis="Synthetic test visit",
            doctor_name="Test clinician",
            consultation_time_minutes=15,
            is_emergency=True,
        )
    )
    db.add(
        DoctorAttendance(
            health_center_id=center.id,
            doctor_name="Test clinician",
            specialization="General",
            attendance_date=date.today(),
            status=AttendanceStatus.PRESENT,
            patients_seen=1,
        )
    )
    inactive_center = HealthCenter(
        center_code="T-PHC-INACTIVE",
        name="Inactive PHC",
        type=HealthCenterType.PHC,
        address="Test street",
        district="Test district",
        state="Test state",
        pincode="000000",
        total_beds=100,
        occupied_beds=95,
        doctor_capacity=10,
        pharmacy_capacity=100,
        is_active=False,
    )
    db.add(inactive_center)
    db.flush()
    db.add(
        MedicineInventory(
            health_center_id=inactive_center.id,
            medicine_id=medicine.id,
            current_stock=1,
            minimum_stock=5,
            maximum_stock=100,
            reorder_level=10,
            status=InventoryStatus.LOW,
            is_active=True,
        )
    )
    db.commit()

    result = DashboardRepository(db).get_summary()

    assert result["active_health_centers"] == 1
    assert result["today_visits"] == 1
    assert result["emergency_visits"] == 1
    assert result["active_doctors"] == 1
    assert result["occupied_beds"] == 4
    assert result["available_beds"] == 6
    assert result["total_beds"] == 10
    assert result["low_stock_items"] == 0
    assert result["out_of_stock_items"] == 1
    assert result["weekly_visits"][-1]["visits"] == 1
    assert result["facilities"][0]["name"] == "Test PHC"
    assert result["inventory_alerts"][0]["medicine"] == "Test medicine"


def test_expired_records_are_classified_from_expiry_date(db):
    center = HealthCenter(
        center_code="T-PHC-02",
        name="Expired stock PHC",
        type=HealthCenterType.PHC,
        address="Test street",
        district="Test district",
        state="Test state",
        pincode="000000",
        total_beds=0,
        doctor_capacity=0,
        pharmacy_capacity=0,
    )
    medicine = Medicine(
        medicine_code="T-MED-02",
        name="Expired test medicine",
        generic_name="Test generic",
        category=MedicineCategory.OTHER,
        dosage_form="Tablet",
        strength="10 mg",
        unit="Tablet",
    )
    db.add_all([center, medicine])
    db.flush()
    db.add(
        MedicineInventory(
            health_center_id=center.id,
            medicine_id=medicine.id,
            current_stock=20,
            minimum_stock=5,
            maximum_stock=100,
            reorder_level=10,
            status=InventoryStatus.NORMAL,
            expiry_date=date.today() - timedelta(days=1),
            is_active=True,
        )
    )
    db.commit()

    counts = dict(DashboardRepository(db).get_inventory_status())

    assert counts[InventoryStatus.EXPIRED] == 1
    assert counts.get(InventoryStatus.NORMAL, 0) == 0
