from typing import Optional, Dict, Any
from pydantic import BaseModel, Field


class DatabaseHealth(BaseModel):
    status: str = Field(..., description="connected or disconnected")
    database: str
    version: Optional[str] = None
    latency_ms: float
    error: Optional[str] = None


class AIEngineHealth(BaseModel):
    provider: str = "Google Gemini"
    status: str = Field(..., description="configured or key_required")
    model: str = "gemini-1.5-pro / flash"


class BrowserEngineHealth(BaseModel):
    engine: str = "Playwright Chromium"
    status: str = "ready"
    active_sessions: int = 0


class SystemTaskStats(BaseModel):
    total_tasks: int = 0
    completed_tasks: int = 0
    running_tasks: int = 0
    failed_tasks: int = 0
    success_rate: float = 100.0
    avg_execution_time_sec: float = 0.0


class HealthResponse(BaseModel):
    app_name: str
    tagline: str
    version: str
    status: str
    timestamp: str
    environment: str
    database: DatabaseHealth
    ai_engine: AIEngineHealth
    browser_engine: BrowserEngineHealth
    stats: SystemTaskStats

