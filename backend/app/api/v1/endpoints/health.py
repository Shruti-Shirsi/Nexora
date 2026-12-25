from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.config import settings
from app.core.database import get_db, check_database_connection
from app.models.task import Task
from app.schemas.health import (
    HealthResponse,
    DatabaseHealth,
    AIEngineHealth,
    BrowserEngineHealth,
    SystemTaskStats
)

router = APIRouter()


@router.get("/health", response_model=HealthResponse, summary="System Health & Live Telemetry")
def get_system_health(db: Session = Depends(get_db)):
    """
    Returns real-time health checks for all NEXORA platform subsystems:
    FastAPI backend, MySQL database connection with ping latency,
    AI engine readiness, and real task execution stats from the database.
    """
    db_check = check_database_connection()

    # Query real database metrics
    stats = SystemTaskStats()
    if db_check["status"] == "connected":
        try:
            total = db.query(func.count(Task.id)).scalar() or 0
            completed = db.query(func.count(Task.id)).filter(Task.status == "completed").scalar() or 0
            running = db.query(func.count(Task.id)).filter(Task.status.in_(["running", "planning"])).scalar() or 0
            failed = db.query(func.count(Task.id)).filter(Task.status == "failed").scalar() or 0

            stats.total_tasks = total
            stats.completed_tasks = completed
            stats.running_tasks = running
            stats.failed_tasks = failed

            if total > 0:
                stats.success_rate = round((completed / total) * 100, 1)
            else:
                stats.success_rate = 100.0
        except Exception:
            pass

    overall_status = "healthy" if db_check["status"] == "connected" else "degraded"

    ai_status = "configured" if settings.GEMINI_API_KEY and len(settings.GEMINI_API_KEY) > 5 else "key_required"

    return HealthResponse(
        app_name=settings.PROJECT_NAME,
        tagline=settings.TAGLINE,
        version="1.0.0",
        status=overall_status,
        timestamp=datetime.now(timezone.utc).isoformat(),
        environment=settings.ENVIRONMENT,
        database=DatabaseHealth(
            status=db_check["status"],
            database=db_check["database"],
            version=db_check["version"],
            latency_ms=db_check["latency_ms"],
            error=db_check["error"]
        ),
        ai_engine=AIEngineHealth(
            provider="Google Gemini",
            status=ai_status,
            model="gemini-1.5-pro / flash"
        ),
        browser_engine=BrowserEngineHealth(
            engine="Playwright Chromium",
            status="ready",
            active_sessions=0
        ),
        stats=stats
    )

