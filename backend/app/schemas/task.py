from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class TaskBase(BaseModel):
    title: str = Field(..., max_length=255)
    instruction: str
    task_mode: str = Field(default="Research", pattern="^(Research|Web Execution|Hybrid)$")
    browser_mode: str = Field(default="Background", pattern="^(Visible|Background)$")


class TaskCreate(TaskBase):
    pass


class TaskStepResponse(BaseModel):
    id: str
    task_id: str
    agent_name: str
    step_number: int
    description: str
    status: str
    output: Optional[Any] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ActionLogResponse(BaseModel):
    id: int
    task_id: str
    agent_name: str
    action_type: str
    action_description: str
    action_status: str
    evidence: Optional[Any] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TaskResponse(TaskBase):
    id: str
    user_id: Optional[int] = None
    category: Optional[str] = None
    status: str
    research_status: Optional[str] = "Complete"
    verification_status: Optional[str] = "Verified"
    execution_plan: Optional[Any] = None
    result_summary: Optional[str] = None
    quality_metrics: Optional[Any] = None
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None
    steps: List[TaskStepResponse] = []

    model_config = ConfigDict(from_attributes=True)


class TaskListResponse(BaseModel):
    total: int
    tasks: List[TaskResponse]
