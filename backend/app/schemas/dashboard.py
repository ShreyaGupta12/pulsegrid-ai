from pydantic import BaseModel
from app.core.enums import InventoryStatus
from uuid import UUID
class DashboardSummaryResponse(BaseModel):
    health_centers: int
    active_health_centers: int

    total_medicines: int

    inventory_items: int
    low_stock_items: int
    out_of_stock_items: int
    expired_items: int

    today_visits: int
    emergency_visits: int
    total_health_centers: int
    total_patient_visits: int
    total_inventory_items: int

class InventoryStatusCount(BaseModel):
    status: str
    count: int

class DepartmentVisitCount(BaseModel):
    department: str
    count: int

class HealthCenterPerformance(BaseModel):
    health_center: str
    total_visits: int
    low_stock_items: int

class InventoryAlert(BaseModel):
    health_center: str
    medicine: str
    status: InventoryStatus
    current_stock: int
    message: str

class RedistributionRecommendation(BaseModel):
    medicine: str
    from_health_center: str
    to_health_center: str
    available_stock: int
    required_stock: int
    recommended_transfer: int
    priority: str

class DemandForecast(BaseModel):
    medicine: str
    current_stock: int
    average_daily_usage: float
    predicted_demand_next_30_days: int
    days_until_stockout: int | None
    risk: str

from app.core.enums import Department


class DepartmentVisitResponse(BaseModel):
    department: Department
    visits: int

class HealthCenterPerformanceResponse(BaseModel):
    health_center_id: UUID
    health_center_name: str

    total_visits: int

    low_stock_items: int

    out_of_stock_items: int