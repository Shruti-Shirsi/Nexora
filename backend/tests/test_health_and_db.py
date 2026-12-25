import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import check_database_connection

client = TestClient(app)


def test_database_direct_connection():
    """Verify SQLAlchemy connects to MySQL nexora_db with active ping."""
    conn = check_database_connection()
    assert conn["status"] == "connected"
    assert conn["database"] == "nexora_db"
    assert "8.0" in conn["version"]
    assert conn["latency_ms"] > 0


def test_api_health_endpoint():
    """Verify /api/v1/health returns 200 with full telemetry."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["app_name"] == "NEXORA"
    assert data["tagline"] == "Think. Navigate. Execute."
    assert data["status"] == "healthy"
    assert data["database"]["status"] == "connected"
    assert data["database"]["database"] == "nexora_db"
    assert "stats" in data


def test_task_lifecycle_crud():
    """Verify task creation, retrieval, and deletion in MySQL."""
    # 1. Create Task
    payload = {
        "title": "Phase 1 Verification Probe",
        "instruction": "Test multi-agent architecture database pipeline.",
        "task_mode": "Hybrid",
        "browser_mode": "Background"
    }
    create_resp = client.post("/api/v1/tasks", json=payload)
    assert create_resp.status_code == 201
    task = create_resp.json()
    task_id = task["id"]
    assert task["title"] == payload["title"]
    assert task["status"] == "pending"

    # 2. Retrieve Task
    get_resp = client.get(f"/api/v1/tasks/{task_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == task_id

    # 3. Clean up
    del_resp = client.delete(f"/api/v1/tasks/{task_id}")
    assert del_resp.status_code == 204

    # 4. Confirm deleted
    confirm_resp = client.get(f"/api/v1/tasks/{task_id}")
    assert confirm_resp.status_code == 404

