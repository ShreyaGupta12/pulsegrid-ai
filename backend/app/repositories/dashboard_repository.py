from sqlalchemy.orm import Session
from datetime import date, timedelta

from sqlalchemy import func
from sqlalchemy import case

from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit
from app.core.enums import InventoryStatus

class DashboardRepository:

    def __init__(
        self,
        db: Session,
    ):
        self.db = db

    def get_summary(self):
        return {
            "health_centers": self.db.query(HealthCenter).count(),

            "active_health_centers": (
                self.db.query(HealthCenter)
                .filter(HealthCenter.is_active.is_(True))
                .count()
            ),

            "total_medicines": (
                self.db.query(Medicine).count()
            ),

            "inventory_items": (
                self.db.query(MedicineInventory).count()
            ),

            "low_stock_items": (
                self.db.query(MedicineInventory)
                .filter(
                    MedicineInventory.status == InventoryStatus.LOW
                )
                .count()
            ),

            "out_of_stock_items": (
                self.db.query(MedicineInventory)
                .filter(
                    MedicineInventory.status == InventoryStatus.OUT_OF_STOCK
                )
                .count()
            ),

            "expired_items": (
                self.db.query(MedicineInventory)
                .filter(
                    MedicineInventory.status == InventoryStatus.EXPIRED
                )
                .count()
            ),

            "today_visits": (
                self.db.query(PatientVisit)
                .filter(
                    PatientVisit.visit_date == date.today()
                )
                .count()
            ),

            "emergency_visits": (
                self.db.query(PatientVisit)
                .filter(
                    PatientVisit.is_emergency.is_(True)
                )
                .count()
            ),
        }
    def get_inventory_status(self):
        results = (
            self.db.query(
                MedicineInventory.status,
                func.count(MedicineInventory.id),
            )
            .group_by(MedicineInventory.status)
            .all()
        )

        return [
            {
                "status": status,
                "count": count,
            }
            for status, count in results
        ]
    def get_department_visits(self):
        results = (
            self.db.query(
                PatientVisit.department,
                func.count(PatientVisit.id),
            )
            .group_by(PatientVisit.department)
            .order_by(func.count(PatientVisit.id).desc())
            .all()
        )

        return [
            {
                "department": department,
                "count": count,
            }
            for department, count in results
        ]
    def get_health_center_performance(self):
        results = (
            self.db.query(
                HealthCenter.name.label("health_center"),
                func.count(PatientVisit.id).label("total_visits"),
                func.sum(
                    case(
                        (
                            MedicineInventory.status == InventoryStatus.LOW,
                            1,
                        ),
                        else_=0,
                    )
                ).label("low_stock_items"),
            )
            .outerjoin(
                PatientVisit,
                PatientVisit.health_center_id == HealthCenter.id,
            )
            .outerjoin(
                MedicineInventory,
                MedicineInventory.health_center_id == HealthCenter.id,
            )
            .group_by(HealthCenter.id)
            .order_by(func.count(PatientVisit.id).desc())
            .all()
        )

        return [
            {
                "health_center": row.health_center,
                "total_visits": row.total_visits or 0,
                "low_stock_items": row.low_stock_items or 0,
            }
            for row in results
        ]
    def get_inventory_alerts(self):
        rows = (
            self.db.query(
                HealthCenter.name,
                Medicine.name,
                MedicineInventory.current_stock,
                MedicineInventory.status,
                MedicineInventory.expiry_date,
            )
            .join(
                Medicine,
                Medicine.id == MedicineInventory.medicine_id,
            )
            .join(
                HealthCenter,
                HealthCenter.id == MedicineInventory.health_center_id,
            )
            .filter(
                MedicineInventory.status.in_(
                    [
                        InventoryStatus.LOW,
                        InventoryStatus.OUT_OF_STOCK,
                        InventoryStatus.EXPIRED,
                    ]
                )
            )
            .all()
        )

        alerts = []

        today = date.today()

        for row in rows:

            if row.status == InventoryStatus.LOW:
                message = (
                    f"Only {row.current_stock} units remaining"
                )

            elif row.status == InventoryStatus.OUT_OF_STOCK:
                message = "Stock exhausted"

            else:
                days = (
                    today - row.expiry_date
                ).days if row.expiry_date else 0

                message = f"Expired {days} days ago"

            alerts.append(
                {
                    "health_center": row[0],
                    "medicine": row[1],
                    "status": row.status,
                    "current_stock": row.current_stock,
                    "message": message,
                }
            )

        return alerts
    
    def get_redistribution_recommendations(self):

        low_inventory = (
            self.db.query(MedicineInventory)
            .filter(
                MedicineInventory.status.in_(
                    [
                        InventoryStatus.LOW,
                        InventoryStatus.OUT_OF_STOCK,
                    ]
                )
            )
            .all()
        )

        recommendations = []

        for item in low_inventory:

            donor = (
                self.db.query(MedicineInventory)
                .filter(
                    MedicineInventory.medicine_id == item.medicine_id,
                    MedicineInventory.status == InventoryStatus.NORMAL,
                    MedicineInventory.current_stock > item.reorder_level,
                    MedicineInventory.health_center_id
                    != item.health_center_id,
                )
                .order_by(
                    MedicineInventory.current_stock.desc()
                )
                .first()
            )

            if donor is None:
                continue

            recommendations.append(
                {
                    "medicine": donor.medicine.name,
                    "from_health_center": donor.health_center.name,
                    "to_health_center": item.health_center.name,
                    "available_stock": donor.current_stock,
                    "required_stock": (
                        item.reorder_level
                        - item.current_stock
                    ),
                    "recommended_transfer": min(
                        donor.current_stock
                        - donor.reorder_level,
                        item.reorder_level
                        - item.current_stock,
                    ),
                    "priority": (
                        "HIGH"
                        if item.status
                        == InventoryStatus.OUT_OF_STOCK
                        else "MEDIUM"
                    ),
                }
            )

        return recommendations
    
    def get_demand_forecast(self):

        last_30_days = date.today() - timedelta(days=30)

        medicines = self.db.query(Medicine).all()

        forecasts = []

        for medicine in medicines:

            inventory = (
                self.db.query(
                    func.sum(MedicineInventory.current_stock)
                )
                .filter(
                    MedicineInventory.medicine_id == medicine.id
                )
                .scalar()
                or 0
            )

            usage = (
                self.db.query(PatientVisit)
                .filter(
                    PatientVisit.visit_date >= last_30_days,
                    PatientVisit.prescribed_medicines.contains(
                        medicine.name
                    ),
                )
                .count()
            )

            average_daily = usage / 30

            predicted = round(average_daily * 30)

            if average_daily > 0:
                days_left = int(inventory / average_daily)
            else:
                days_left = None

            if days_left is None:
                risk = "LOW"
            elif days_left < 7:
                risk = "HIGH"
            elif days_left < 14:
                risk = "MEDIUM"
            else:
                risk = "LOW"

            forecasts.append(
                {
                    "medicine": medicine.name,
                    "current_stock": inventory,
                    "average_daily_usage": round(
                        average_daily,
                        2,
                    ),
                    "predicted_demand_next_30_days": predicted,
                    "days_until_stockout": days_left,
                    "risk": risk,
                }
            )

        return forecasts