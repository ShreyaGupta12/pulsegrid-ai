"""
Central registry for SQLAlchemy ORM models.

Import every model here so SQLAlchemy registers it with Base.metadata.
Alembic imports this module before generating migrations.
"""

from app.models.health_center import HealthCenter

__all__ = [
    "HealthCenter",
]
