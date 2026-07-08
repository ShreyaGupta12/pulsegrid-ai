"""
Central registry for SQLAlchemy ORM models.

Import every model here so SQLAlchemy registers it with Base.metadata.
Alembic imports this module before generating migrations.
"""
from app.models.medicine import Medicine
from app.models.health_center import HealthCenter
from app.models.medicine_inventory import MedicineInventory

__all__ = [
    "HealthCenter",
]
