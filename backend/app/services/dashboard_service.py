from app.repositories.dashboard_repository import (
    DashboardRepository,
)
from app.schemas.ai import AIInsightsResponse
from app.services.gemini_service import GeminiService
from app.services.ai_context_service import AIContextService
from app.services.prompt_builder import PromptBuilder

from app.repositories.health_center_repository import HealthCenterRepository
from app.repositories.medicine_inventory_repository import MedicineInventoryRepository
from app.repositories.patient_visit_repository import PatientVisitRepository
from app.schemas.dashboard import DashboardSummaryResponse
from app.schemas.dashboard import (
    DepartmentVisitResponse,
    HealthCenterPerformanceResponse,
)
class DashboardService:

    def __init__(
        self,
        health_center_repository: HealthCenterRepository,
        inventory_repository: MedicineInventoryRepository,
        patient_visit_repository: PatientVisitRepository,
    ):
        self.health_centers = health_center_repository
        self.inventory = inventory_repository
        self.patient_visits = patient_visit_repository

        self.context_builder = AIContextService(
            health_center_repository,
            inventory_repository,
            patient_visit_repository,
        )

        self.gemini = GeminiService()

    def generate_ai_insights(self):
        context = self.context_builder.build_context()

        prompt = PromptBuilder.dashboard_prompt(
            context
        )

        result = self.gemini.generate_json(
            prompt
        )

        return result
    def get_summary(self) -> DashboardSummaryResponse:
        return DashboardSummaryResponse(
            total_health_centers=len(
                self.health_centers.list()
            ),

            total_patient_visits=len(
                self.patient_visits.list_all()
            ),

            total_inventory_items=len(
                self.inventory.list_all()
            ),

            low_stock_items=len(
                self.inventory.get_low_stock()
            ),

            out_of_stock_items=len(
                self.inventory.get_out_of_stock()
            ),

            expired_items=len(
                self.inventory.get_expired()
            ),
        )
    
    def get_department_visits(
        self,
    ) -> list[DepartmentVisitResponse]:

        rows = (
            self.patient_visits
            .get_department_statistics()
        )

        return [
            DepartmentVisitResponse(
                department=row.department,
                visits=row.visits,
            )
            for row in rows
        ]
    
    def get_health_center_performance(
        self,
    ) -> list[
        HealthCenterPerformanceResponse
    ]:

        rows = (
            self.health_centers.get_performance()
        )

        return [
            HealthCenterPerformanceResponse(
                health_center_id=row.id,
                health_center_name=row.name,
                total_visits=row.total_visits,
                low_stock_items=row.low_stock,
                out_of_stock_items=row.out_of_stock,
            )
            for row in rows
        ]