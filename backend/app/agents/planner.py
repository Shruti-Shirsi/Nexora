from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.services.ai_service import ai_service
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog


class PlannerAgent:
    name = "Planner Agent"

    @staticmethod
    async def run(task: Task, db: Session) -> Dict[str, Any]:
        """
        Deconstructs natural-language instruction, classifies task mode,
        and generates a structured execution plan.
        """
        # Log start
        log_start = ActionLog(
            task_id=task.id,
            agent_name=PlannerAgent.name,
            action_type="plan_generation_started",
            action_description=f"Deconstructing instruction: '{task.instruction[:80]}...'",
            action_status="running"
        )
        db.add(log_start)
        db.commit()

        # Generate execution graph plan via Gemini / AI Service
        plan_data = await ai_service.generate_plan(
            title=task.title,
            instruction=task.instruction,
            task_mode=task.task_mode,
            browser_mode=task.browser_mode
        )

        # Update task in DB
        task.execution_plan = plan_data
        task.category = plan_data.get("category", "General Information Research")
        task.status = "planning"
        db.commit()

        # Insert steps into task_steps table
        raw_steps = plan_data.get("steps", [])
        for s in raw_steps:
            is_first = s.get("step_number") == 1
            step_record = TaskStep(
                task_id=task.id,
                agent_name=s.get("agent_name", "Planner Agent"),
                step_number=s.get("step_number", 1),
                description=s.get("description", "Agent action step"),
                status="completed" if is_first else "pending",
                output={"plan": plan_data} if is_first else None
            )
            db.add(step_record)

        db.commit()

        # Check if sensitive external action requires approval
        if plan_data.get("requires_approval"):
            from app.models.approval import Approval
            approval_record = Approval(
                task_id=task.id,
                action_description=plan_data.get("approval_reason") or "External action requires explicit authorization.",
                status="pending"
            )
            db.add(approval_record)
            db.commit()

        # Log completion
        target_qs = plan_data.get("target_questions", [])
        log_end = ActionLog(
            task_id=task.id,
            agent_name=PlannerAgent.name,
            action_type="plan_generation_complete",
            action_description=f"Plan synthesized: Category '{task.category}' with {len(raw_steps)} stages and {len(target_qs)} target research questions.",
            action_status="success",
            evidence=plan_data
        )
        db.add(log_end)
        db.commit()

        return plan_data
