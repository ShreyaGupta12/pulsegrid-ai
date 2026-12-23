from app.repositories.dashboard_repository import DashboardRepository


class DashboardService:
    def __init__(self, repository: DashboardRepository):
        self.repository = repository

    def get_summary(self) -> dict:
        return self.repository.get_summary()

    def get_inventory_status(self) -> list[dict]:
        return [
            {"status": status, "count": count}
            for status, count in self.repository.get_inventory_status()
        ]

    def get_department_visits(self) -> list[dict]:
        return self.repository.get_department_visits()

    def get_health_center_performance(self) -> list[dict]:
        return self.repository.get_health_center_performance()

    def get_inventory_alerts(self) -> list[dict]:
        return self.repository.get_inventory_alerts()

    def get_redistribution_recommendations(self) -> list[dict]:
        return self.repository.get_redistribution_recommendations()

    def get_demand_forecast(self) -> list[dict]:
        # There is no verified dispensing/consumption data to support forecasts.
        return []

    def generate_ai_insights(self) -> dict:
        summary = self.repository.get_summary()
        alerts = summary["inventory_alerts"]
        if alerts:
            description = (
                f"{len(alerts)} recorded inventory alert(s) require review. "
                "These are calculated from current stock and expiry records."
            )
        else:
            description = (
                "No low-stock, out-of-stock, or expired inventory records "
                "were found."
            )
        return {
            "summary": description,
            "recommendations": [],
        }
