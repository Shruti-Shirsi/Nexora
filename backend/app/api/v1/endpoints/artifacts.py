import os
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.artifact import Artifact
from app.models.task import Task
from app.models.task_step import TaskStep
from app.services.report_service import report_service

router = APIRouter()


class RegenerateReportRequest(BaseModel):
    writing_style: str = "Simple"  # "Simple" or "Detailed"
    include_sources: bool = True


@router.get("", summary="List all generated artifacts")
def list_artifacts(
    task_id: Optional[str] = None,
    file_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Artifact)
    if task_id:
        query = query.filter(Artifact.task_id == task_id)
    if file_type:
        query = query.filter(Artifact.file_type == file_type)

    return query.order_by(desc(Artifact.created_at)).all()


@router.get("/{artifact_id}/download", summary="Download or view artifact file (PDF, Excel, Word, CSV, Screenshot, ZIP)")
def download_artifact(
    artifact_id: str,
    inline: bool = Query(False, description="Set true to preview in browser instead of download"),
    db: Session = Depends(get_db)
):
    art = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")

    # Search across candidate directories to resolve file path robustly
    candidates = [
        # Project root (5 levels up from endpoints)
        os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../..", art.file_path)),
        # Backend directory (4 levels up from endpoints)
        os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../..", art.file_path)),
        # Relative to current working directory
        os.path.abspath(art.file_path),
    ]

    target_path = None
    for cand in candidates:
        if os.path.exists(cand):
            target_path = cand
            break

    if not target_path:
        raise HTTPException(status_code=404, detail="File not found on server storage disk")

    # MIME types
    media_type = "application/octet-stream"
    if art.file_type == "pdf":
        media_type = "application/pdf"
    elif art.file_type == "xlsx":
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    elif art.file_type == "docx":
        media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    elif art.file_type == "csv":
        media_type = "text/csv"
    elif art.file_type == "screenshot":
        media_type = "image/png"
    elif art.file_type == "zip":
        media_type = "application/zip"

    headers = {}
    if inline and art.file_type in ["pdf", "screenshot", "csv"]:
        headers["Content-Disposition"] = f'inline; filename="{art.file_name}"'
    else:
        headers["Content-Disposition"] = f'attachment; filename="{art.file_name}"'

    return FileResponse(
        path=target_path,
        filename=art.file_name,
        media_type=media_type,
        headers=headers
    )


@router.get("/{artifact_id}/preview", summary="Get structured preview metadata for on-site report view")
def preview_artifact(artifact_id: str, db: Session = Depends(get_db)):
    art = db.query(Artifact).filter(Artifact.id == artifact_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")

    task = db.query(Task).filter(Task.id == art.task_id).first()

    # Get extracted findings from Extraction Agent step
    findings = []
    sources = []
    if task:
        extract_step = db.query(TaskStep).filter(
            TaskStep.task_id == task.id,
            TaskStep.agent_name == "Extraction Agent"
        ).first()
        if extract_step and extract_step.output:
            findings = extract_step.output.get("records", [])

        research_step = db.query(TaskStep).filter(
            TaskStep.task_id == task.id,
            TaskStep.agent_name == "Research Agent"
        ).first()
        if research_step and research_step.output:
            sources = research_step.output.get("sources", [])

    return {
        "artifact_id": art.id,
        "task_id": art.task_id,
        "file_name": art.file_name,
        "file_type": art.file_type,
        "writing_style": art.writing_style or "Simple",
        "file_size": art.file_size or "0",
        "created_at": art.created_at.isoformat() if art.created_at else None,
        "download_url": f"/api/v1/artifacts/{art.id}/download",
        "inline_url": f"/api/v1/artifacts/{art.id}/download?inline=true",
        "task_title": task.title if task else "Autonomous Task",
        "instruction": task.instruction if task else "",
        "summary": task.result_summary if task else "",
        "category": task.category or report_service.detect_category(task.title if task else "", task.instruction if task else ""),
        "research_status": task.research_status or "Complete",
        "verification_status": task.verification_status or "Verified",
        "quality_metrics": task.quality_metrics or {},
        "findings": findings[:20],
        "sources": sources[:15]
    }


@router.post("/tasks/{task_id}/regenerate", summary="Regenerate reports with selected writing style & source preferences")
def regenerate_task_reports(
    task_id: str,
    req: RegenerateReportRequest,
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Retrieve findings & sources
    extract_step = db.query(TaskStep).filter(
        TaskStep.task_id == task.id,
        TaskStep.agent_name == "Extraction Agent"
    ).first()
    findings = extract_step.output.get("records", []) if (extract_step and extract_step.output) else []

    research_step = db.query(TaskStep).filter(
        TaskStep.task_id == task.id,
        TaskStep.agent_name == "Research Agent"
    ).first()
    sources = research_step.output.get("sources", []) if (research_step and research_step.output) else []

    # Clean old report artifacts from DB
    db.query(Artifact).filter(
        Artifact.task_id == task.id,
        Artifact.file_type.in_(["pdf", "xlsx", "docx", "csv", "zip"])
    ).delete(synchronize_session=False)
    db.commit()

    # Generate new reports
    gen_paths = report_service.generate_all_reports(
        task_id=task.id,
        title=task.title,
        instruction=task.instruction,
        summary=task.result_summary or f"Research brief generated for: {task.title}",
        findings=findings,
        sources=sources,
        writing_style=req.writing_style,
        include_sources=req.include_sources,
        verification_status=task.verification_status or "Verified",
        category=task.category,
        quality_metrics=task.quality_metrics
    )

    base_storage = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
    new_artifacts = []

    for f_type, rel_path in gen_paths.items():
        full_path = os.path.join(base_storage, rel_path)
        size_bytes = os.path.getsize(full_path) if os.path.exists(full_path) else 0

        art = Artifact(
            task_id=task.id,
            file_name=rel_path.split("/")[-1],
            file_type=f_type,
            file_path=rel_path,
            writing_style=req.writing_style,
            file_size=str(size_bytes)
        )
        db.add(art)
        new_artifacts.append(art)

    db.commit()
    return {"message": "Reports regenerated successfully", "writing_style": req.writing_style, "artifacts": gen_paths}


@router.get("/tasks/{task_id}/bundle/zip", summary="Download complete ZIP bundle containing PDF, Excel, Word, and CSV")
def download_task_zip_bundle(task_id: str, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Look for existing zip artifact
    zip_art = db.query(Artifact).filter(
        Artifact.task_id == task_id,
        Artifact.file_type == "zip"
    ).first()

    if not zip_art:
        # Generate bundle on the fly
        rel_zip = report_service.generate_zip_bundle(task_id=task.id, title=task.title)
        base_storage = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
        full_path = os.path.join(base_storage, rel_zip)
        size_bytes = os.path.getsize(full_path) if os.path.exists(full_path) else 0

        zip_art = Artifact(
            task_id=task_id,
            file_name=rel_zip.split("/")[-1],
            file_type="zip",
            file_path=rel_zip,
            writing_style="Simple",
            file_size=str(size_bytes)
        )
        db.add(zip_art)
        db.commit()

    return download_artifact(zip_art.id, inline=False, db=db)
