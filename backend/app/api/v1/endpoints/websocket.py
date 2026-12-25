import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.database import SessionLocal
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog

router = APIRouter()


@router.websocket("/ws/tasks/{task_id}")
async def websocket_task_stream(websocket: WebSocket, task_id: str):
    """
    Streams live task telemetry, agent state transitions, and screenshots to the client.
    """
    await websocket.accept()
    last_log_id = 0

    try:
        while True:
            db = SessionLocal()
            try:
                task = db.query(Task).filter(Task.id == task_id).first()
                if not task:
                    await websocket.send_json({"type": "error", "message": "Task not found"})
                    break

                # Query steps
                steps = db.query(TaskStep).filter(TaskStep.task_id == task_id).order_by(TaskStep.step_number).all()

                # Query new logs since last tick
                new_logs = db.query(ActionLog).filter(
                    ActionLog.task_id == task_id,
                    ActionLog.id > last_log_id
                ).order_by(ActionLog.id).all()

                if new_logs:
                    last_log_id = new_logs[-1].id

                payload = {
                    "type": "telemetry_update",
                    "task_id": task.id,
                    "status": task.status,
                    "result_summary": task.result_summary,
                    "steps": [
                        {
                            "id": s.id,
                            "agent_name": s.agent_name,
                            "step_number": s.step_number,
                            "description": s.description,
                            "status": s.status,
                            "output": s.output
                        }
                        for s in steps
                    ],
                    "new_logs": [
                        {
                            "id": l.id,
                            "agent_name": l.agent_name,
                            "action_type": l.action_type,
                            "description": l.action_description,
                            "status": l.action_status,
                            "evidence": l.evidence,
                            "timestamp": l.created_at.isoformat() if l.created_at else None
                        }
                        for l in new_logs
                    ]
                }

                await websocket.send_json(payload)

                if task.status in ["completed", "failed", "cancelled"]:
                    # Final update sent, break or wait
                    await asyncio.sleep(2)
                    break

            finally:
                db.close()

            await asyncio.sleep(1.2)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"[!] WebSocket streaming error: {e}")

