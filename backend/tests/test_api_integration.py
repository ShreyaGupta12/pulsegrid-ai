from collections.abc import Generator
from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.config import settings
from app.main import app

ADMIN_TOKEN = "a" * 32
VIEWER_TOKEN = "v" * 32


@pytest.fixture
def api_client(db: Session, monkeypatch) -> Generator[TestClient, None, None]:
    monkeypatch.setattr(settings, "ADMIN_API_TOKEN", ADMIN_TOKEN)
    monkeypatch.setattr(settings, "VIEWER_API_TOKEN", VIEWER_TOKEN)
    app.dependency_overrides[get_db] = lambda: db
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.pop(get_db, None)


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def make_facility(client: TestClient, code: str, name: str) -> str:
    response = client.post(
        "/api/v1/health-centers",
        headers=auth(ADMIN_TOKEN),
        json={
            "center_code": code,
            "name": name,
            "type": "PHC",
            "address": "Synthetic test location",
            "district": "Test District",
            "state": "Test State",
            "pincode": "000000",
            "total_beds": 10,
            "occupied_beds": 2,
            "doctor_capacity": 3,
            "pharmacy_capacity": 100,
            "is_active": True,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()["id"]


def test_operational_api_is_persisted_and_role_protected(
    api_client: TestClient, monkeypatch
):
    from app.services.ai_service import AIUnavailableError, ai_service

    client = api_client
    admin = auth(ADMIN_TOKEN)
    viewer = auth(VIEWER_TOKEN)

    def unavailable(_prompt: str):
        raise AIUnavailableError("Gemini disabled for this integration test.")

    monkeypatch.setattr(ai_service, "generate_json", unavailable)
    health = client.get("/api/v1/health")
    assert health.status_code == 200, health.text
    assert health.json()["status"] == "healthy"
    assert client.get("/api/v1/dashboard/summary").status_code == 401
    assert client.get("/api/v1/dashboard/summary", headers=auth("x" * 32)).status_code == 401
    assert client.post("/api/v1/workflow/run").status_code == 401
    assert client.post("/api/v1/workflow/run", headers=viewer).status_code == 501
    assert client.post(
        "/api/v1/health-centers",
        headers=viewer,
        json={},
    ).status_code == 403

    donor_center = make_facility(client, "API-DONOR", "API Donor PHC")
    recipient_center = make_facility(client, "API-RECIPIENT", "API Recipient PHC")

    capacity_error = client.patch(
        f"/api/v1/health-centers/{donor_center}/beds",
        headers=admin,
        params={"occupied_beds": 11},
    )
    assert capacity_error.status_code == 422
    bed_update = client.patch(
        f"/api/v1/health-centers/{donor_center}/beds",
        headers=admin,
        params={"occupied_beds": 7},
    )
    assert bed_update.status_code == 200
    assert bed_update.json()["occupied_beds"] == 7

    medicine_response = client.post(
        "/api/v1/medicines",
        headers=admin,
        json={
            "medicine_code": "API-MED-01",
            "name": "Synthetic test medicine",
            "generic_name": "Synthetic test medicine",
            "category": "OTHER",
            "dosage_form": "Tablet",
            "strength": "10 mg",
            "unit": "Tablet",
            "requires_prescription": False,
            "is_active": True,
        },
    )
    assert medicine_response.status_code == 201, medicine_response.text
    medicine_id = medicine_response.json()["id"]

    def add_stock(center_id: str, stock: int, minimum: int, maximum: int) -> str:
        response = client.post(
            "/api/v1/medicine-inventory",
            headers=admin,
            json={
                "health_center_id": center_id,
                "medicine_id": medicine_id,
                "current_stock": stock,
                "minimum_stock": minimum,
                "maximum_stock": maximum,
                "reorder_level": max(minimum, 25),
                "expiry_date": None,
                "is_active": True,
            },
        )
        assert response.status_code == 201, response.text
        return response.json()["id"]

    donor_inventory = add_stock(donor_center, 80, 20, 100)
    recipient_inventory = add_stock(recipient_center, 5, 10, 50)
    inventory_list = client.get("/api/v1/medicine-inventory", headers=viewer)
    assert inventory_list.status_code == 200, inventory_list.text
    assert {item["id"] for item in inventory_list.json()} == {
        donor_inventory,
        recipient_inventory,
    }

    forbidden_movement = client.post(
        f"/api/v1/medicine-inventory/{donor_inventory}/movements",
        headers=viewer,
        json={"movement_type": "ISSUE", "quantity": 1},
    )
    assert forbidden_movement.status_code == 403
    insufficient_stock = client.post(
        f"/api/v1/medicine-inventory/{donor_inventory}/movements",
        headers=admin,
        json={"movement_type": "ISSUE", "quantity": 81},
    )
    assert insufficient_stock.status_code == 409
    issued = client.post(
        f"/api/v1/medicine-inventory/{donor_inventory}/movements",
        headers=admin,
        json={"movement_type": "ISSUE", "quantity": 5, "notes": "Integration test"},
    )
    assert issued.status_code == 201, issued.text
    assert issued.json()["actor"] == "admin"
    movements = client.get(
        f"/api/v1/medicine-inventory/{donor_inventory}/movements",
        headers=viewer,
    )
    assert movements.status_code == 200
    assert [item["movement_type"] for item in movements.json()] == [
        "ISSUE",
        "INITIAL_BALANCE",
    ]

    overdrawn_proposal = client.post(
        "/api/v1/redistributions",
        headers=admin,
        json={
            "donor_inventory_id": donor_inventory,
            "recipient_inventory_id": recipient_inventory,
            "quantity": 60,
        },
    )
    assert overdrawn_proposal.status_code == 409

    proposal_response = client.post(
        "/api/v1/redistributions",
        headers=admin,
        json={
            "donor_inventory_id": donor_inventory,
            "recipient_inventory_id": recipient_inventory,
            "quantity": 15,
        },
    )
    assert proposal_response.status_code == 201, proposal_response.text
    proposal = proposal_response.json()
    assert proposal["status"] == "PENDING"
    donor_before_decision = client.get(
        f"/api/v1/medicine-inventory/{donor_inventory}", headers=viewer
    ).json()["current_stock"]
    assert donor_before_decision == 75
    viewer_approval = client.post(
        f"/api/v1/redistributions/{proposal['id']}/approve",
        headers=viewer,
        json={},
    )
    assert viewer_approval.status_code == 403
    approval = client.post(
        f"/api/v1/redistributions/{proposal['id']}/approve",
        headers=admin,
        json={"decision_note": "Approved in integration test"},
    )
    assert approval.status_code == 200, approval.text
    assert approval.json()["status"] == "APPROVED"
    assert client.get(
        f"/api/v1/medicine-inventory/{donor_inventory}", headers=viewer
    ).json()["current_stock"] == 60
    recipient_movements = client.get(
        f"/api/v1/medicine-inventory/{recipient_inventory}/movements",
        headers=viewer,
    ).json()
    assert "TRANSFER_IN" in [movement["movement_type"] for movement in recipient_movements]

    attendance_response = client.post(
        "/api/v1/doctor-attendance",
        headers=admin,
        json={
            "health_center_id": donor_center,
            "doctor_name": "Synthetic test clinician",
            "specialization": "General",
            "attendance_date": date.today().isoformat(),
            "status": "PRESENT",
            "patients_seen": 4,
        },
    )
    assert attendance_response.status_code == 201, attendance_response.text
    assert client.get("/api/v1/doctor-attendance", headers=viewer).json()[0][
        "doctor_name"
    ] == "Synthetic test clinician"

    visit_response = client.post(
        "/api/v1/patient-visits",
        headers=admin,
        json={
            "health_center_id": donor_center,
            "patient_age": 30,
            "patient_gender": "OTHER",
            "visit_date": date.today().isoformat(),
            "department": "GENERAL",
            "diagnosis": "Synthetic test",
            "doctor_name": "Synthetic test clinician",
            "consultation_time_minutes": 15,
            "follow_up_required": False,
            "is_emergency": True,
        },
    )
    assert visit_response.status_code == 201, visit_response.text
    assert client.get("/api/v1/patient-visits", headers=viewer).status_code == 403
    assert client.get("/api/v1/patient-visits", headers=admin).json()[0][
        "diagnosis"
    ] == "Synthetic test"

    summary_response = client.get("/api/v1/dashboard/summary", headers=viewer)
    assert summary_response.status_code == 200, summary_response.text
    summary = summary_response.json()
    assert summary["today_visits"] == 1
    assert summary["emergency_visits"] == 1
    assert summary["active_doctors"] == 1
    assert summary["occupied_beds"] == 9
    assert summary["available_beds"] == 11
    assert summary["low_stock_items"] == 1

    copilot = client.post(
        "/api/v1/agents/query",
        headers=viewer,
        json={"query": "Which medicine needs attention today?"},
    )
    assert copilot.status_code == 200, copilot.text
    copilot_result = copilot.json()["results"]["inventory"]
    assert copilot_result["data"]["summary_source"] == "rules"
    assert copilot_result["data"]["inventory_alerts"][0]["medicine"] == (
        "Synthetic test medicine"
    )


def test_malformed_copilot_request_and_grounded_fallback(
    api_client, monkeypatch, caplog
):
    from app.services.ai_service import AIUnavailableError, ai_service

    client = api_client
    viewer = auth(VIEWER_TOKEN)
    assert client.post(
        "/api/v1/agents/query",
        headers=viewer,
        json={"query": "x"},
    ).status_code == 422

    def unavailable(_prompt: str):
        raise AIUnavailableError("Gemini unavailable in integration test.")

    monkeypatch.setattr(ai_service, "generate_json", unavailable)
    response = client.post(
        "/api/v1/agents/query",
        headers=viewer,
        json={"query": "Which medicine needs review?"},
    )
    assert response.status_code == 200, response.text
    body = response.json()
    inventory_result = body["results"]["inventory"]
    assert inventory_result["data"]["summary_source"] == "rules"
    assert inventory_result["summary"].startswith("No current low-stock")
    assert "Gemini unavailable in integration test." not in caplog.text


def test_copilot_rejects_unsupported_provider_claims(api_client, monkeypatch):
    from app.services.ai_service import ai_service

    monkeypatch.setattr(
        ai_service,
        "generate_json",
        lambda _prompt: {"summary": "There are 9999 urgent alerts."},
    )
    response = api_client.post(
        "/api/v1/agents/query",
        headers=auth(VIEWER_TOKEN),
        json={"query": "Summarize inventory status"},
    )
    assert response.status_code == 200, response.text
    inventory_result = response.json()["results"]["inventory"]
    assert inventory_result["data"]["summary_source"] == "rules"
    assert inventory_result["summary"].startswith("No current low-stock")
