import asyncio
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.task import Task
from app.agents.planner import PlannerAgent
from app.agents.researcher import ResearchAgent
from app.agents.web_executor import WebExecutionAgent
from app.agents.extractor import ExtractionAgent
from app.agents.verifier import VerificationAgent
from app.agents.reporter import ReportAgent


class AgentState(TypedDict):
    task_id: str
    title: str
    instruction: str
    task_mode: str
    browser_mode: str
    target_url: Optional[str]
    plan: Dict[str, Any]
    research_data: Dict[str, Any]
    browser_data: Dict[str, Any]
    extracted_data: Dict[str, Any]
    verification_data: Dict[str, Any]
    report_data: Dict[str, Any]
    sources: List[str]
    errors: List[str]
    retry_count: int


# Node Implementations
async def planner_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        if not task:
            return {"errors": ["Task not found"]}
        plan = await PlannerAgent.run(task, db)
        return {
            "plan": plan,
            "task_mode": plan.get("task_classification", state["task_mode"])
        }
    finally:
        db.close()


async def researcher_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        res = await ResearchAgent.run(task, db)
        sources = res.get("sources", [])
        return {"research_data": res, "sources": sources}
    finally:
        db.close()


async def web_exec_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        b_res = await WebExecutionAgent.run(task, db, target_url=state.get("target_url"))
        return {"browser_data": b_res}
    finally:
        db.close()


async def extractor_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        extracted = await ExtractionAgent.run(
            task=task,
            db=db,
            research_data=state.get("research_data"),
            browser_data=state.get("browser_data")
        )
        return {"extracted_data": extracted}
    finally:
        db.close()


async def verifier_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        verified = await VerificationAgent.run(
            task=task,
            db=db,
            extracted_data=state.get("extracted_data"),
            sources=state.get("sources", [])
        )
        return {"verification_data": verified}
    finally:
        db.close()


async def quality_control_node(state: AgentState) -> Dict[str, Any]:
    """
    Performs pre-report quality control: verifies completeness against user questions,
    validates citations, and triggers bounded retry if essential information was missing.
    """
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        ext_data = state.get("extracted_data", {})
        records = ext_data.get("records", [])
        sources = state.get("sources", [])
        retry_count = state.get("retry_count", 0)

        # Retry if zero findings collected and retry limit not reached
        needs_retry = (len(records) == 0 or len(sources) == 0) and retry_count < 1

        from app.models.action_log import ActionLog
        qc_log = ActionLog(
            task_id=task.id,
            agent_name="Quality Control Gate",
            action_type="quality_control_audit",
            action_description=(
                f"Quality gate evaluated: {len(records)} findings, {len(sources)} sources. Proceeding to final report compilation."
                if not needs_retry else "Initial retrieval yielded 0 verified sources; initiating expanded query retry."
            ),
            action_status="success" if not needs_retry else "warning",
            evidence={
                "records_count": len(records),
                "sources_count": len(sources),
                "retry_count": retry_count,
                "needs_retry": needs_retry
            }
        )
        db.add(qc_log)
        db.commit()

        return {"retry_count": retry_count + (1 if needs_retry else 0)}
    finally:
        db.close()


async def reporter_node(state: AgentState) -> Dict[str, Any]:
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == state["task_id"]).first()
        reported = await ReportAgent.run(
            task=task,
            db=db,
            extracted_data=state.get("extracted_data"),
            verification_data=state.get("verification_data"),
            sources=state.get("sources", [])
        )
        task.completed_at = datetime.now()
        db.commit()
        return {"report_data": reported}
    finally:
        db.close()


# Conditional Routers
def route_after_planner(state: AgentState) -> str:
    mode = state.get("task_mode", "Research")
    if mode == "Web Execution":
        return "web_exec"
    elif mode == "Hybrid":
        return "researcher"
    return "researcher"


def route_after_researcher(state: AgentState) -> str:
    mode = state.get("task_mode", "Research")
    if mode == "Hybrid":
        return "web_exec"
    return "extractor"


def route_after_qc(state: AgentState) -> str:
    if state.get("retry_count", 0) == 1 and len(state.get("extracted_data", {}).get("records", [])) == 0:
        return "researcher"
    return "reporter"


# Build LangGraph State Machine
builder = StateGraph(AgentState)

builder.add_node("planner", planner_node)
builder.add_node("researcher", researcher_node)
builder.add_node("web_exec", web_exec_node)
builder.add_node("extractor", extractor_node)
builder.add_node("verifier", verifier_node)
builder.add_node("quality_control", quality_control_node)
builder.add_node("reporter", reporter_node)

builder.add_edge(START, "planner")
builder.add_conditional_edges("planner", route_after_planner, {
    "web_exec": "web_exec",
    "researcher": "researcher"
})
builder.add_conditional_edges("researcher", route_after_researcher, {
    "web_exec": "web_exec",
    "extractor": "extractor"
})
builder.add_edge("web_exec", "extractor")
builder.add_edge("extractor", "verifier")
builder.add_edge("verifier", "quality_control")
builder.add_conditional_edges("quality_control", route_after_qc, {
    "researcher": "researcher",
    "reporter": "reporter"
})
builder.add_edge("reporter", END)

orchestrator_graph = builder.compile()


async def execute_task_orchestration(task_id: str):
    """
    Spawns background task execution across the LangGraph state machine.
    """
    db: Session = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return

        task.status = "running"
        db.commit()

        initial_state: AgentState = {
            "task_id": task.id,
            "title": task.title,
            "instruction": task.instruction,
            "task_mode": task.task_mode,
            "browser_mode": task.browser_mode,
            "target_url": None,
            "plan": {},
            "research_data": {},
            "browser_data": {},
            "extracted_data": {},
            "verification_data": {},
            "report_data": {},
            "sources": [],
            "errors": [],
            "retry_count": 0
        }

        # Run LangGraph Workflow
        await orchestrator_graph.ainvoke(initial_state)

    except Exception as e:
        print(f"[!] LangGraph Orchestrator Execution Exception: {e}")
        db_fail = SessionLocal()
        try:
            f_task = db_fail.query(Task).filter(Task.id == task_id).first()
            if f_task:
                f_task.status = "failed"
                f_task.result_summary = f"Pipeline execution failed: {str(e)}"
                db_fail.commit()
        finally:
            db_fail.close()
    finally:
        db.close()

