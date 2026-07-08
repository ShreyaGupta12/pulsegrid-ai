from fastapi import Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.repositories.health_center_repository import HealthCenterRepository
from app.services.health_center_service import HealthCenterService
from app.repositories.medicine_repository import MedicineRepository
from app.services.medicine_service import MedicineService

def get_health_center_service(
    db: Session = Depends(get_db),
) -> HealthCenterService:
    """
    Dependency that provides a HealthCenterService instance.
    """
    repository = HealthCenterRepository(db)
    return HealthCenterService(repository)

def get_medicine_service(
    db: Session = Depends(get_db),
) -> MedicineService:
    repository = MedicineRepository(db)
    return MedicineService(repository)