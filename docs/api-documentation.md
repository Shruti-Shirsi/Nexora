# NEXORA REST API Documentation

Base URL: `http://localhost:8000/api/v1`

---

## 1. Health & Telemetry

### `GET /api/v1/health`
Returns live platform health, MySQL ping latency, Gemini AI engine status, and real task metrics from MySQL.

**Response `200 OK`:**
```json
{
  "app_name": "NEXORA",
  "tagline": "Think. Navigate. Execute.",
  "version": "1.0.0",
  "status": "healthy",
  "timestamp": "2026-11-15T09:37:13.800969+00:00",
  "environment": "development",
  "database": {
    "status": "connected",
    "database": "nexora_db",
    "version": "8.0.45",
    "latency_ms": 25.16,
    "error": null
  },
  "ai_engine": {
    "provider": "Google Gemini",
    "status": "key_required",
    "model": "gemini-1.5-pro / flash"
  },
  "browser_engine": {
    "engine": "Playwright Chromium",
    "status": "ready",
    "active_sessions": 0
  },
  "stats": {
    "total_tasks": 0,
    "completed_tasks": 0,
    "running_tasks": 0,
    "failed_tasks": 0,
    "success_rate": 100.0,
    "avg_execution_time_sec": 0.0
  }
}
```

---

## 2. Tasks

### `POST /api/v1/tasks`
Create a new agent task.

**Request Body:**
```json
{
  "title": "Quantum Computing Market Overview",
  "instruction": "Research leading quantum computing hardware manufacturers and compare qubit fidelities.",
  "task_mode": "Research",
  "browser_mode": "Background"
}
```

**Response `201 Created`:**
```json
{
  "id": "e30dc403-ec54-44b4-82a0-410fb59aa3d5",
  "title": "Quantum Computing Market Overview",
  "instruction": "Research leading quantum computing hardware manufacturers and compare qubit fidelities.",
  "task_mode": "Research",
  "browser_mode": "Background",
  "status": "pending",
  "created_at": "2026-11-15T15:07:13",
  "updated_at": "2026-11-15T15:07:13",
  "steps": []
}
```

### `GET /api/v1/tasks`
Query tasks with optional filters:
- `skip` (int): Offset
- `limit` (int): Page size (1-100)
- `task_mode` (str): 'Research' | 'Web Execution' | 'Hybrid'
- `status` (str): 'pending' | 'running' | 'completed' | 'failed'

### `GET /api/v1/tasks/{task_id}`
Retrieve a task by ID including its execution steps.

### `DELETE /api/v1/tasks/{task_id}`
Delete a task and cascade all steps, logs, and approvals.

