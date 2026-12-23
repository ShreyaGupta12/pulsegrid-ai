from fastapi import APIRouter

from app.api.v1.endpoints import health, workflow
from app.api.v1 import (
    agents,
    dashboard,
    health_centers,
    medicines,
    medicine_inventory,
    patient_visits,
    inventory_workflows,
    doctor_attendance,
    auth,
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(workflow.router)
api_router.include_router(agents.router)
api_router.include_router(dashboard.router)
api_router.include_router(health_centers.router)
api_router.include_router(medicines.router)
api_router.include_router(medicine_inventory.router)
api_router.include_router(patient_visits.router)
api_router.include_router(inventory_workflows.router)
api_router.include_router(doctor_attendance.router)
api_router.include_router(auth.router)
