from fastapi import APIRouter
from app.api.v1.endpoints import (
    health,
    tasks,
    artifacts,
    approvals,
    research,
    browser,
    websocket
)

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health & System"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
api_router.include_router(artifacts.router, prefix="/artifacts", tags=["Artifacts & Downloads"])
api_router.include_router(approvals.router, prefix="/approvals", tags=["Human Approvals"])
api_router.include_router(research.router, prefix="/research", tags=["Research Knowledge Base"])
api_router.include_router(browser.router, prefix="/browser", tags=["Browser Automation"])
api_router.include_router(websocket.router, tags=["WebSocket Live Telemetry"])
