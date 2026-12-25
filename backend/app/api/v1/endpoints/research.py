from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.task import Task
from app.models.task_step import TaskStep

router = APIRouter()


@router.get("", summary="List structured research findings from tasks")
def get_research_items(db: Session = Depends(get_db)):
    research_tasks = db.query(Task).filter(
        Task.task_mode.in_(["Research", "Hybrid"]),
        Task.status == "completed"
    ).order_by(desc(Task.created_at)).all()

    results = []
    for t in research_tasks:
        step = db.query(TaskStep).filter(
            TaskStep.task_id == t.id,
            TaskStep.agent_name == "Extraction Agent"
        ).first()

        findings = step.output.get("records", []) if step and step.output else []
        results.append({
            "task_id": t.id,
            "title": t.title,
            "instruction": t.instruction,
            "summary": t.result_summary,
            "findings": findings,
            "created_at": t.created_at
        })

    return results

