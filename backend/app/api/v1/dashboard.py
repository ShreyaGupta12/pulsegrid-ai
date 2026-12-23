from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.auth import get_current_role
from app.api.deps import get_db
from app.repositories.dashboard_repository import DashboardRepository
from app.schemas.ai import AIInsightsResponse
from app.schemas.dashboard import (
    DashboardSummaryResponse,
    DepartmentVisitCount,
    DemandForecast,
    HealthCenterPerformance,
    InventoryAlert,
    InventoryStatusCount,
    RedistributionRecommendation,
)
from app.services.dashboard_service import DashboardService

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_current_role)],
)


def get_dashboard_service(db: Session = Depends(get_db)) -> DashboardService:
    return DashboardService(DashboardRepository(db))


@router.get("/summary", response_model=DashboardSummaryResponse)
def dashboard_summary(
    service: DashboardService = Depends(get_dashboard_service),
) -> dict:
    return service.get_summary()


@router.get("/inventory-status", response_model=list[InventoryStatusCount])
def inventory_status(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_inventory_status()


@router.get("/department-visits", response_model=list[DepartmentVisitCount])
def department_visits(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_department_visits()


@router.get("/health-center-performance", response_model=list[HealthCenterPerformance])
def health_center_performance(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_health_center_performance()


@router.get("/inventory-alerts", response_model=list[InventoryAlert])
def inventory_alerts(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_inventory_alerts()


@router.get(
    "/redistribution-recommendations",
    response_model=list[RedistributionRecommendation],
)
def redistribution_recommendations(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_redistribution_recommendations()


@router.get("/demand-forecast", response_model=list[DemandForecast])
def demand_forecast(
    service: DashboardService = Depends(get_dashboard_service),
) -> list[dict]:
    return service.get_demand_forecast()


@router.get("/ai-insights", response_model=AIInsightsResponse)
def ai_insights(
    service: DashboardService = Depends(get_dashboard_service),
) -> dict:
    return service.generate_ai_insights()
