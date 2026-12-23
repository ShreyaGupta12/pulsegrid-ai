from datetime import date, timedelta

from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.core.enums import AttendanceStatus, InventoryStatus
from app.models.doctor_attendance import DoctorAttendance
from app.models.health_center import HealthCenter
from app.models.medicine import Medicine
from app.models.medicine_inventory import MedicineInventory
from app.models.patient_visit import PatientVisit


class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_summary(self) -> dict:
        today = date.today()
        status_counts = dict(self.get_inventory_status())

        totals = self.db.query(
            func.count(HealthCenter.id),
            func.sum(case((HealthCenter.is_active.is_(True), 1), else_=0)),
            func.coalesce(
                func.sum(
                    case(
                        (HealthCenter.is_active.is_(True), HealthCenter.total_beds),
                        else_=0,
                    )
                ),
                0,
            ),
            func.coalesce(
                func.sum(
                    case(
                        (
                            HealthCenter.is_active.is_(True),
                            HealthCenter.occupied_beds,
                        ),
                        else_=0,
                    )
                ),
                0,
            ),
        ).one()
        visit_totals = self.db.query(
            func.sum(case((PatientVisit.visit_date == today, 1), else_=0)),
            func.sum(
                case(
                    (
                        (PatientVisit.visit_date == today)
                        & PatientVisit.is_emergency.is_(True),
                        1,
                    ),
                    else_=0,
                )
            ),
            func.count(PatientVisit.id),
        ).one()
        inventory_count = self.db.query(
            func.count(MedicineInventory.id)
        ).scalar() or 0
        active_doctors = self.db.query(
            DoctorAttendance.health_center_id,
            DoctorAttendance.doctor_name,
        ).join(
            HealthCenter,
            HealthCenter.id == DoctorAttendance.health_center_id,
        ).filter(
            DoctorAttendance.attendance_date == today,
            DoctorAttendance.status.in_(
                [AttendanceStatus.PRESENT, AttendanceStatus.LATE]
            ),
            HealthCenter.is_active.is_(True),
        ).distinct().count()

        return {
            "health_centers": totals[0] or 0,
            "active_health_centers": totals[1] or 0,
            "total_medicines": self.db.query(func.count(Medicine.id)).scalar() or 0,
            "inventory_items": inventory_count,
            "low_stock_items": status_counts.get(InventoryStatus.LOW, 0),
            "out_of_stock_items": status_counts.get(InventoryStatus.OUT_OF_STOCK, 0),
            "expired_items": status_counts.get(InventoryStatus.EXPIRED, 0),
            "today_visits": visit_totals[0] or 0,
            "emergency_visits": visit_totals[1] or 0,
            "total_health_centers": totals[0] or 0,
            "total_patient_visits": visit_totals[2] or 0,
            "total_inventory_items": inventory_count,
            "total_beds": totals[2] or 0,
            "occupied_beds": totals[3] or 0,
            "available_beds": max((totals[2] or 0) - (totals[3] or 0), 0),
            "active_doctors": active_doctors,
            "weekly_visits": self.get_weekly_visits(),
            "facilities": self.get_facilities(),
            "inventory_alerts": self.get_inventory_alerts(),
        }

    def get_inventory_status(self) -> list[tuple[InventoryStatus, int]]:
        status_expression = case(
            (MedicineInventory.expiry_date < date.today(), InventoryStatus.EXPIRED),
            (MedicineInventory.current_stock <= 0, InventoryStatus.OUT_OF_STOCK),
            (
                MedicineInventory.current_stock <= MedicineInventory.reorder_level,
                InventoryStatus.LOW,
            ),
            else_=InventoryStatus.NORMAL,
        )
        rows = self.db.query(
            status_expression,
            func.count(MedicineInventory.id),
        ).join(
            HealthCenter,
            HealthCenter.id == MedicineInventory.health_center_id,
        ).filter(
            MedicineInventory.is_active.is_(True),
            HealthCenter.is_active.is_(True),
        ).group_by(status_expression).all()
        return [(status, count) for status, count in rows]

    def get_weekly_visits(self) -> list[dict]:
        start_date = date.today() - timedelta(days=6)
        rows = self.db.query(
            PatientVisit.visit_date,
            func.count(PatientVisit.id),
        ).filter(
            PatientVisit.visit_date >= start_date,
            PatientVisit.visit_date <= date.today(),
        ).group_by(PatientVisit.visit_date).all()
        by_day = {visit_day: count for visit_day, count in rows}
        return [
            {"day": start_date + timedelta(days=offset),
             "visits": by_day.get(start_date + timedelta(days=offset), 0)}
            for offset in range(7)
        ]

    def get_facilities(self) -> list[dict]:
        visit_counts = self.db.query(
            PatientVisit.health_center_id.label("center_id"),
            func.count(PatientVisit.id).label("visits"),
        ).group_by(PatientVisit.health_center_id).subquery()
        stock_counts = self.db.query(
            MedicineInventory.health_center_id.label("center_id"),
            func.sum(
                case(
                    (
                        MedicineInventory.status.in_(
                            [InventoryStatus.LOW, InventoryStatus.OUT_OF_STOCK]
                        ),
                        1,
                    ),
                    else_=0,
                )
            ).label("low_stock"),
        ).filter(
            MedicineInventory.is_active.is_(True)
        ).group_by(MedicineInventory.health_center_id).subquery()
        rows = self.db.query(
            HealthCenter.id,
            HealthCenter.name,
            HealthCenter.type,
            HealthCenter.district,
            HealthCenter.total_beds,
            HealthCenter.occupied_beds,
            func.coalesce(visit_counts.c.visits, 0),
            func.coalesce(stock_counts.c.low_stock, 0),
        ).outerjoin(
            visit_counts, visit_counts.c.center_id == HealthCenter.id
        ).outerjoin(
            stock_counts, stock_counts.c.center_id == HealthCenter.id
        ).filter(
            HealthCenter.is_active.is_(True)
        ).order_by(HealthCenter.name).all()
        return [
            {
                "id": row[0],
                "name": row[1],
                "type": row[2],
                "district": row[3],
                "total_beds": row[4],
                "occupied_beds": row[5],
                "total_visits": row[6],
                "low_stock_items": row[7],
            }
            for row in rows
        ]

    def get_department_visits(self) -> list[dict]:
        rows = self.db.query(
            PatientVisit.department,
            func.count(PatientVisit.id),
        ).group_by(PatientVisit.department).order_by(
            func.count(PatientVisit.id).desc()
        ).all()
        return [{"department": department, "count": count} for department, count in rows]

    def get_inventory_alerts(self) -> list[dict]:
        rows = self.db.query(
            HealthCenter.name,
            Medicine.name,
            MedicineInventory.current_stock,
            MedicineInventory.status,
            MedicineInventory.expiry_date,
            MedicineInventory.reorder_level,
        ).join(
            Medicine, Medicine.id == MedicineInventory.medicine_id
        ).join(
            HealthCenter, HealthCenter.id == MedicineInventory.health_center_id
        ).filter(
            MedicineInventory.is_active.is_(True),
            HealthCenter.is_active.is_(True),
        ).all()

        alerts = []
        today = date.today()
        for center, medicine, stock, status, expiry, reorder_level in rows:
            if expiry and expiry < today:
                alert_status = InventoryStatus.EXPIRED
                message = f"Expired {(today - expiry).days} days ago"
            elif stock <= 0:
                alert_status = InventoryStatus.OUT_OF_STOCK
                message = "Stock exhausted"
            elif stock <= reorder_level:
                alert_status = InventoryStatus.LOW
                message = f"Only {stock} units remaining"
            else:
                continue
            alerts.append(
                {
                    "health_center": center,
                    "medicine": medicine,
                    "status": alert_status,
                    "current_stock": stock,
                    "message": message,
                }
            )
        return alerts[:50]

    def get_health_center_performance(self) -> list[dict]:
        return [
            {
                "health_center": facility["name"],
                "total_visits": facility["total_visits"],
                "low_stock_items": facility["low_stock_items"],
            }
            for facility in self.get_facilities()
        ]

    def get_redistribution_recommendations(self) -> list[dict]:
        recipients = self.db.query(MedicineInventory).join(
            HealthCenter,
            HealthCenter.id == MedicineInventory.health_center_id,
        ).filter(
            MedicineInventory.is_active.is_(True),
            MedicineInventory.current_stock <= MedicineInventory.reorder_level,
            MedicineInventory.expiry_date.is_(None)
            | (MedicineInventory.expiry_date >= date.today()),
            HealthCenter.is_active.is_(True),
        ).all()
        recommendations = []
        for recipient in recipients:
            donors = self.db.query(MedicineInventory).join(
                HealthCenter,
                HealthCenter.id == MedicineInventory.health_center_id,
            ).filter(
                MedicineInventory.medicine_id == recipient.medicine_id,
                MedicineInventory.is_active.is_(True),
                MedicineInventory.health_center_id != recipient.health_center_id,
                HealthCenter.is_active.is_(True),
                HealthCenter.district == recipient.health_center.district,
                MedicineInventory.current_stock > MedicineInventory.minimum_stock,
                MedicineInventory.expiry_date.is_(None)
                | (MedicineInventory.expiry_date >= date.today()),
            ).order_by(MedicineInventory.current_stock.desc()).all()
            donor = next(
                (
                    candidate for candidate in donors
                    if candidate.current_stock - recipient.current_stock > 0
                ),
                None,
            )
            if donor is None:
                continue
            quantity = min(
                donor.current_stock - donor.minimum_stock,
                recipient.reorder_level - recipient.current_stock,
                recipient.maximum_stock - recipient.current_stock,
            )
            if quantity <= 0:
                continue
            recommendations.append(
                {
                    "medicine": recipient.medicine.name,
                    "donor_inventory_id": donor.id,
                    "recipient_inventory_id": recipient.id,
                    "from_health_center": donor.health_center.name,
                    "to_health_center": recipient.health_center.name,
                    "available_stock": donor.current_stock - donor.minimum_stock,
                    "required_stock": max(
                        recipient.reorder_level - recipient.current_stock, 0
                    ),
                    "recommended_transfer": quantity,
                    "priority": (
                        "HIGH" if recipient.current_stock <= 0 else "MEDIUM"
                    ),
                }
            )
        return recommendations
