from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db

from app.repositories.dashboard_repository import (
    DashboardRepository,
)

from app.schemas.dashboard import (
    DashboardSummaryResponse,
    InventoryStatusCount,
    DepartmentVisitCount,
    HealthCenterPerformance,
    InventoryAlert,
    RedistributionRecommendation,
    DemandForecast,
    DepartmentVisitResponse,
    HealthCenterPerformanceResponse,
)

from app.schemas.ai import AIInsightsResponse

from app.services.dashboard_service import (
    DashboardService,
)


from app.repositories.health_center_repository import (
    HealthCenterRepository,
)
from app.repositories.medicine_inventory_repository import (
    MedicineInventoryRepository,
)
from app.repositories.patient_visit_repository import (
    PatientVisitRepository,
)

from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import DashboardSummaryResponse


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


def get_dashboard_service(
    db: Session = Depends(get_db),
):
    return DashboardService(
        HealthCenterRepository(db),
        MedicineInventoryRepository(db),
        PatientVisitRepository(db),
    )


@router.get(
    "/summary",
    response_model=DashboardSummaryResponse,
)
def dashboard_summary(
    service: DashboardService = Depends(
        get_dashboard_service
    ),
):
    return service.get_summary()
@router.get(
    "/inventory-status",
    response_model=list[InventoryStatusCount],
)
def inventory_status(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_inventory_status()
@router.get(
    "/department-visits",
    response_model=list[DepartmentVisitCount],
)
def department_visits(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_department_visits()

@router.get(
    "/health-center-performance",
    response_model=list[HealthCenterPerformance],
)
def health_center_performance(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_health_center_performance()

@router.get(
    "/inventory-alerts",
    response_model=list[InventoryAlert],
)
def inventory_alerts(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_inventory_alerts()

@router.get(
    "/redistribution-recommendations",
    response_model=list[RedistributionRecommendation],
)
def redistribution_recommendations(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_redistribution_recommendations()

@router.get(
    "/demand-forecast",
    response_model=list[DemandForecast],
)
def demand_forecast(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_demand_forecast()

@router.get(
    "/ai-insights",
    response_model=AIInsightsResponse,
)
def ai_insights(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.generate_ai_insights()

@router.get(
    "/ai-insights",
    response_model=AIInsightsResponse,
)
def ai_insights(
    service: DashboardService = Depends(
        get_dashboard_service
    ),
):
    return service.generate_ai_insights()

@router.get(
    "/summary",
    response_model=DashboardSummaryResponse,
)
def dashboard_summary(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_summary()
@router.get(
    "/department-visits",
    response_model=list[
        DepartmentVisitResponse
    ],
)
def department_visits(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return service.get_department_visits()
@router.get(
    "/health-center-performance",
    response_model=list[
        HealthCenterPerformanceResponse
    ],
)
def health_center_performance(
    service: DashboardService = Depends(
        get_dashboard_service,
    ),
):
    return (
        service
        .get_health_center_performance()
    )