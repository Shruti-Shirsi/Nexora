from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
import uuid

from app.core.database import get_db
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog
from app.schemas.task import TaskCreate, TaskResponse, TaskListResponse, TaskStepResponse, ActionLogResponse
from app.agents.orchestrator import execute_task_orchestration

router = APIRouter()


@router.get("", response_model=TaskListResponse, summary="List tasks with filters")
def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    task_mode: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db)
):
    query = db.query(Task)
    if task_mode:
        query = query.filter(Task.task_mode == task_mode)
    if status_filter:
        query = query.filter(Task.status == status_filter)

    total = query.count()
    tasks = query.order_by(desc(Task.created_at)).offset(skip).limit(limit).all()

    return TaskListResponse(total=total, tasks=tasks)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED, summary="Create and launch a new autonomous task")
async def create_task(
    task_in: TaskCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    task_id = str(uuid.uuid4())
    db_task = Task(
        id=task_id,
        title=task_in.title,
        instruction=task_in.instruction,
        task_mode=task_in.task_mode,
        browser_mode=task_in.browser_mode,
        status="pending"
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    # Launch LangGraph autonomous agent pipeline via FastAPI BackgroundTasks
    background_tasks.add_task(execute_task_orchestration, task_id)

    return db_task


@router.get("/{task_id}", response_model=TaskResponse, summary="Get task details")
def get_task(task_id: str, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    return db_task


@router.get("/{task_id}/steps", response_model=List[TaskStepResponse], summary="Get execution steps for a task")
def get_task_steps(task_id: str, db: Session = Depends(get_db)):
    steps = db.query(TaskStep).filter(TaskStep.task_id == task_id).order_by(TaskStep.step_number).all()
    return steps


@router.get("/{task_id}/logs", response_model=List[ActionLogResponse], summary="Get action logs for a task")
def get_task_logs(task_id: str, db: Session = Depends(get_db)):
    logs = db.query(ActionLog).filter(ActionLog.task_id == task_id).order_by(ActionLog.id).all()
    return logs


@router.post("/{task_id}/retry", response_model=TaskResponse, summary="Retry a failed task")
def retry_task(
    task_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_task.status = "pending"
    db.commit()

    background_tasks.add_task(execute_task_orchestration, task_id)
    return db_task


@router.post("/{task_id}/cancel", response_model=TaskResponse, summary="Cancel an in-flight task")
def cancel_task(task_id: str, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_task.status = "cancelled"
    db.commit()
    return db_task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a task")
def delete_task(task_id: str, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return None
