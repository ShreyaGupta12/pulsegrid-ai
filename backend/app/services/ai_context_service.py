from app.repositories.health_center_repository import (
    HealthCenterRepository,
)
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.repositories.patient_visit_repository import (
    PatientVisitRepository,
)


class AIContextService:
    """
    Builds structured healthcare context for Gemini.
    """

    def __init__(
        self,
        health_center_repository: HealthCenterRepository,
        inventory_repository: MedicineInventoryRepository,
        patient_visit_repository: PatientVisitRepository,
    ):
        self.health_centers = health_center_repository
        self.inventory = inventory_repository
        self.patient_visits = patient_visit_repository

    def build_context(self) -> dict:
        health_centers = self.health_centers.list()
        inventory = self.inventory.list_all()
        visits = self.patient_visits.list_all()

        return {
            "health_centers": len(health_centers),
            "inventory_items": len(inventory),
            "patient_visits": len(visits),

            "low_stock_items": len(
                self.inventory.get_low_stock()
            ),

            "out_of_stock_items": len(
                self.inventory.get_out_of_stock()
            ),

            "expired_items": len(
                self.inventory.get_expired()
            ),
        }
