import os
import uuid
import pytest
from starlette.testclient import TestClient

from app.main import app
from app.core.database import SessionLocal
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.artifact import Artifact
from app.services.report_service import report_service


client = TestClient(app)


def test_report_service_pdf_excel_word_generation():
    """Validates PDF, Excel, Word, CSV, and ZIP generation with simple & professional styling."""
    task_id = str(uuid.uuid4())
    title = "Top Project Management Platforms 2026"
    instruction = "Compare top project management platforms for small business teams."
    summary = "This report compares Jira, Asana, and Linear for team productivity."
    findings = [
        {"name": "Linear", "details": "High speed, modern UI, keyboard shortcuts", "source": "https://linear.app"},
        {"name": "Asana", "details": "Great for non-technical teams with customizable views", "source": "https://asana.com"},
        {"name": "Jira", "details": "Enterprise standard with deep agile reporting", "source": "https://atlassian.com/jira"}
    ]
    sources = ["https://linear.app", "https://asana.com", "https://atlassian.com/jira"]

    # Generate all formats
    paths = report_service.generate_all_reports(
        task_id=task_id,
        title=title,
        instruction=instruction,
        summary=summary,
        findings=findings,
        sources=sources,
        writing_style="Simple",
        include_sources=True,
        verification_status="VERIFIED"
    )

    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))

    try:
        assert "pdf" in paths
        assert "xlsx" in paths
        assert "docx" in paths
        assert "csv" in paths
        assert "zip" in paths

        for f_type, rel_path in paths.items():
            full = os.path.join(base_dir, rel_path)
            assert os.path.exists(full), f"Deliverable {f_type} at {full} must exist"
            assert os.path.getsize(full) > 50, f"Deliverable {f_type} must not be empty"

    finally:
        # Cleanup disk files
        for rel_path in paths.values():
            full = os.path.join(base_dir, rel_path)
            if os.path.exists(full):
                try:
                    os.remove(full)
                except Exception:
                    pass


def test_api_view_inline_and_preview_endpoints():
    """Validates on-site viewing (inline=true) and structured preview without downloading."""
    db = SessionLocal()
    task_id = str(uuid.uuid4())
    try:
        # Create Task & Artifact in DB
        task = Task(
            id=task_id,
            title="AI Tools for Teachers",
            instruction="Research AI tools helpful for high school teachers.",
            task_mode="Research",
            browser_mode="Background",
            status="completed",
            result_summary="AI assistants like Claude and Gemini help draft lesson plans."
        )
        db.add(task)

        # Generate a test PDF
        pdf_rel = report_service.generate_pdf(
            task_id=task_id,
            title=task.title,
            instruction=task.instruction,
            summary=task.result_summary,
            findings=[{"name": "Gemini", "details": "Generates interactive study quizzes"}],
            sources=["https://gemini.google.com"],
            writing_style="Simple",
            include_sources=True
        )

        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
        full_pdf = os.path.join(base_dir, pdf_rel)
        file_size = os.path.getsize(full_pdf)

        art = Artifact(
            id=str(uuid.uuid4()),
            task_id=task_id,
            file_name=os.path.basename(pdf_rel),
            file_type="pdf",
            file_path=pdf_rel,
            writing_style="Simple",
            file_size=str(file_size)
        )
        db.add(art)
        db.commit()

        # 1. Test Download Inline (View on Site)
        res_view = client.get(f"/api/v1/artifacts/{art.id}/download?inline=true")
        assert res_view.status_code == 200
        assert "application/pdf" in res_view.headers.get("content-type", "")
        assert "inline" in res_view.headers.get("content-disposition", "")

        # 2. Test Preview Metadata Endpoint
        res_preview = client.get(f"/api/v1/artifacts/{art.id}/preview")
        assert res_preview.status_code == 200
        pdata = res_preview.json()
        assert pdata["file_type"] == "pdf"
        assert pdata["writing_style"] == "Simple"
        assert "inline_url" in pdata
        assert "download_url" in pdata

        # 3. Test Task ZIP Bundle Endpoint
        res_zip = client.get(f"/api/v1/artifacts/tasks/{task_id}/bundle/zip")
        assert res_zip.status_code == 200
        assert "application/zip" in res_zip.headers.get("content-type", "")

        # 4. Test Report Regeneration with 'Detailed' style
        res_regen = client.post(
            f"/api/v1/artifacts/tasks/{task_id}/regenerate",
            json={"writing_style": "Detailed", "include_sources": True}
        )
        assert res_regen.status_code == 200
        rdata = res_regen.json()
        assert rdata["writing_style"] == "Detailed"
        assert "pdf" in rdata["artifacts"]
        assert "docx" in rdata["artifacts"]
        assert "xlsx" in rdata["artifacts"]

    finally:
        # Cleanup
        del_task = db.query(Task).filter(Task.id == task_id).first()
        if del_task:
            db.delete(del_task)
            db.commit()
        db.close()

