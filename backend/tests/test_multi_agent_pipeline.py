import os
import pytest
from app.core.database import SessionLocal
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog
from app.models.artifact import Artifact
from app.agents.orchestrator import execute_task_orchestration
import uuid


@pytest.mark.anyio
async def test_full_autonomous_orchestration():
    """Tests complete LangGraph execution: Planner -> Research -> Extract -> Verify -> Report."""
    db = SessionLocal()
    task_id = str(uuid.uuid4())

    try:
        # 1. Create Task
        test_task = Task(
            id=task_id,
            title="E2E Autonomous Test Probe",
            instruction="Research AI multi-agent orchestration frameworks and summarize findings.",
            task_mode="Research",
            browser_mode="Background",
            status="pending"
        )
        db.add(test_task)
        db.commit()

        # 2. Execute full LangGraph orchestrator
        await execute_task_orchestration(task_id)

        # 3. Verify task completion
        db.refresh(test_task)
        assert test_task.status == "completed"
        assert test_task.result_summary is not None
        assert "Autonomous" in test_task.result_summary

        # 4. Verify steps completed
        steps = db.query(TaskStep).filter(TaskStep.task_id == task_id).all()
        assert len(steps) >= 4
        for s in steps:
            assert s.status == "completed"

        # 5. Verify action logs
        logs = db.query(ActionLog).filter(ActionLog.task_id == task_id).all()
        assert len(logs) >= 4

        # 6. Verify artifacts generated on disk
        artifacts = db.query(Artifact).filter(Artifact.task_id == task_id).all()
        assert len(artifacts) >= 3

        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
        for art in artifacts:
            full_path = os.path.join(base_dir, art.file_path)
            assert os.path.exists(full_path), f"File {full_path} must exist"

    finally:
        # Cleanup test task
        del_task = db.query(Task).filter(Task.id == task_id).first()
        if del_task:
            db.delete(del_task)
            db.commit()
        db.close()


@pytest.mark.anyio
async def test_web_execution_orchestration():
    """Tests Web Execution Mode with Playwright Chromium: Planner -> WebExec -> Extract -> Verify -> Report."""
    db = SessionLocal()
    task_id = str(uuid.uuid4())

    try:
        test_task = Task(
            id=task_id,
            title="E2E Web Execution Test",
            instruction="Navigate to https://example.com, take a screenshot, and extract page elements.",
            task_mode="Web Execution",
            browser_mode="Background",
            status="pending"
        )
        db.add(test_task)
        db.commit()

        await execute_task_orchestration(task_id)

        db.refresh(test_task)
        assert test_task.status == "completed"

        # Check screenshot artifact exists
        screenshots = db.query(Artifact).filter(
            Artifact.task_id == task_id,
            Artifact.file_type == "screenshot"
        ).all()
        assert len(screenshots) >= 1

        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
        for s in screenshots:
            full_path = os.path.join(base_dir, s.file_path)
            assert os.path.exists(full_path), f"Screenshot {full_path} must exist"

        # Verify steps
        steps = db.query(TaskStep).filter(TaskStep.task_id == task_id).all()
        step_agents = [st.agent_name for st in steps]
        assert "Web Execution Agent" in step_agents
        assert "Report Agent" in step_agents

    finally:
        del_task = db.query(Task).filter(Task.id == task_id).first()
        if del_task:
            db.delete(del_task)
            db.commit()
        db.close()


@pytest.mark.anyio
async def test_hybrid_orchestration():
    """Tests Hybrid Mode: Planner -> [Research + WebExec] -> Extract -> Verify -> Report."""
    db = SessionLocal()
    task_id = str(uuid.uuid4())

    try:
        test_task = Task(
            id=task_id,
            title="E2E Hybrid Mode Test",
            instruction="Research AI agent trends and visit https://news.ycombinator.com for latest discussions.",
            task_mode="Hybrid",
            browser_mode="Background",
            status="pending"
        )
        db.add(test_task)
        db.commit()

        await execute_task_orchestration(task_id)

        db.refresh(test_task)
        assert test_task.status == "completed"

        steps = db.query(TaskStep).filter(TaskStep.task_id == task_id).all()
        step_agents = [st.agent_name for st in steps]
        assert "Research Agent" in step_agents
        assert "Web Execution Agent" in step_agents
        assert "Report Agent" in step_agents

        artifacts = db.query(Artifact).filter(Artifact.task_id == task_id).all()
        assert len(artifacts) >= 3

    finally:
        del_task = db.query(Task).filter(Task.id == task_id).first()
        if del_task:
            db.delete(del_task)
            db.commit()
        db.close()
