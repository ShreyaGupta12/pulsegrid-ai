"""
Central registry for SQLAlchemy ORM models.

Import every model here so SQLAlchemy registers it with Base.metadata.
Alembic imports this module before generating migrations.
"""

from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit
from app.models.doctor_attendance import DoctorAttendance
from app.models.stock_movement import StockMovement
from app.models.redistribution_request import RedistributionRequest

__all__ = [
    "HealthCenter",
    "Medicine",
    "MedicineInventory",
    "PatientVisit",
    "DoctorAttendance",
    "StockMovement",
    "RedistributionRequest",
]