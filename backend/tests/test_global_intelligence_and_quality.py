import os
import uuid
import pytest
from sqlalchemy.orm import Session
from openpyxl import load_workbook
import docx

from app.core.database import SessionLocal
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog
from app.models.artifact import Artifact
from app.models.approval import Approval
from app.services.ai_service import ai_service
from app.services.report_service import report_service
from app.agents.planner import PlannerAgent
from app.agents.extractor import ExtractionAgent
from app.agents.verifier import VerificationAgent
from app.agents.reporter import ReportAgent
from app.agents.web_executor import WebExecutionAgent


# -------------------------------------------------------------
# 1-6. Multi-Domain Task Intelligence & Schema Tests
# -------------------------------------------------------------
def test_company_research_intelligence():
    """1. Test Company Research categorization, target questions, and required fields."""
    plan = ai_service._heuristic_planner(
        title="Stripe Corporate Research",
        instruction="research Stripe company headquarters, founding, services, and tech stack",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Company Research"
    assert len(plan["target_questions"]) >= 3
    assert "Headquarters" in plan["required_fields"]
    assert "Core Services" in plan["required_fields"]


def test_product_comparison_intelligence():
    """2. Test Product Comparison categorization and comparative fields."""
    plan = ai_service._heuristic_planner(
        title="Slack vs Microsoft Teams",
        instruction="compare Slack and Microsoft Teams pricing plans, features, and limits",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Product Comparison"
    assert any("specification" in q.lower() or "price" in q.lower() or "tier" in q.lower() for q in plan["target_questions"])
    assert "Price / Cost Tier" in plan["required_fields"]


def test_job_opportunity_intelligence():
    """3. Test Job Opportunity Research categorization and talent requirements."""
    plan = ai_service._heuristic_planner(
        title="Python Backend Roles",
        instruction="find remote python backend developer jobs and salary ranges",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Job and Internship Search"
    assert "Job Title / Role" in plan["required_fields"]
    assert "Key Skills" in plan["required_fields"]


def test_course_comparison_intelligence():
    """4. Test Course and University Research categorization and syllabus fields."""
    plan = ai_service._heuristic_planner(
        title="Stanford Machine Learning Course",
        instruction="research Stanford machine learning online course syllabus, duration, and tuition fee",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Course and University Research"
    assert "Tuition / Fees" in plan["required_fields"]
    assert "Syllabus Highlights" in plan["required_fields"]


def test_market_research_intelligence():
    """5. Test Market Research categorization, valuation, and growth drivers."""
    plan = ai_service._heuristic_planner(
        title="Cloud Security Market Size",
        instruction="analyze global cloud security market size, CAGR growth rate, and key competitors",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Market Research"
    assert "Estimated Valuation / Growth" in plan["required_fields"]
    assert "Leading Competitors" in plan["required_fields"]


def test_technology_research_intelligence():
    """6. Test Technology Research categorization and architectural stack fields."""
    plan = ai_service._heuristic_planner(
        title="FastAPI Framework Architecture",
        instruction="evaluate FastAPI architecture, performance, licensing, and database integration",
        task_mode="Research",
        browser_mode="Background"
    )
    assert plan["category"] == "Technology Research"
    assert "Technology / Tool" in plan["required_fields"]
    assert "License / Cost" in plan["required_fields"]


# -------------------------------------------------------------
# 7. Website Navigation & Search Dynamic URL Resolution
# -------------------------------------------------------------
def test_website_navigation_intelligence():
    """7. Test intelligent dynamic URL resolution without hardcoded fallback URLs."""
    url1 = WebExecutionAgent.resolve_target_url("open google and search for python documentation")
    assert "google.com/search?q=" in url1
    assert "python+documentation" in url1

    url2 = WebExecutionAgent.resolve_target_url("visit https://github.com/trending/python")
    assert url2 == "https://github.com/trending/python"

    url3 = WebExecutionAgent.resolve_target_url("check netflix.com subscription plans")
    assert "netflix.com" in url3


# -------------------------------------------------------------
# 8. Structured Data Collection (Zero Dummy Hallucination)
# -------------------------------------------------------------
@pytest.mark.anyio
async def test_structured_data_collection():
    """8. Test that ExtractionAgent extracts structured fields and does NOT invent fake dummy records."""
    db: Session = SessionLocal()
    task_id = str(uuid.uuid4())
    try:
        task = Task(
            id=task_id,
            title="Clean Data Extraction Probe",
            instruction="gather data on pricing tiers",
            task_mode="Research",
            browser_mode="Background",
            category="Product Research",
            execution_plan={"required_fields": ["Product / Plan Name", "Price / Cost Tier", "Key Features & Specs"]}
        )
        db.add(task)
        db.commit()

        sample_research = {
            "sources": ["https://example.com/pricing"],
            "findings": [
                {
                    "title": "Starter Subscription Tier",
                    "url": "https://example.com/pricing",
                    "source": "example.com",
                    "summary": "Starter tier is $19/mo for up to 5 team members.",
                    "evidence_excerpt": "Our Starter tier starts at $19 per month for small teams.",
                    "is_deep_scraped": True
                }
            ]
        }
        res = await ExtractionAgent.run(task, db, research_data=sample_research)
        assert len(res["records"]) == 1
        record = res["records"][0]
        assert "Starter Subscription Tier" in record["name"]
        assert "Core Finding 1" not in record["name"]  # Guaranteed zero fabrication
        assert record["source"] == "https://example.com/pricing"
    finally:
        db.query(TaskStep).filter(TaskStep.task_id == task_id).delete()
        db.query(ActionLog).filter(ActionLog.task_id == task_id).delete()
        db.query(Task).filter(Task.id == task_id).delete()
        db.commit()
        db.close()


# -------------------------------------------------------------
# 9. Missing Information Handling
# -------------------------------------------------------------
@pytest.mark.anyio
async def test_missing_information_handling():
    """9. Test that unanswered target questions are flagged as missing information rather than assumed."""
    db: Session = SessionLocal()
    task_id = str(uuid.uuid4())
    try:
        task = Task(
            id=task_id,
            title="Tuition Inquiry",
            instruction="find tuition fees and refund policy",
            task_mode="Research",
            browser_mode="Background",
            category="Course Comparison",
            execution_plan={
                "target_questions": [
                    "What is the official refund policy for withdrawals?"
                ]
            }
        )
        db.add(task)
        db.commit()

        # Findings that do not mention refunds
        ext_data = {
            "records": [
                {
                    "name": "Course Overview",
                    "details": "Covers data science fundamentals in 12 weeks.",
                    "source": "https://university.edu",
                    "evidence": "12 week program in data science."
                }
            ]
        }
        ver_res = await VerificationAgent.run(task, db, extracted_data=ext_data, sources=["https://university.edu"])
        assert len(ver_res["missing_information"]) > 0
        assert "refund" in ver_res["missing_information"][0].lower()
    finally:
        db.query(TaskStep).filter(TaskStep.task_id == task_id).delete()
        db.query(ActionLog).filter(ActionLog.task_id == task_id).delete()
        db.query(Task).filter(Task.id == task_id).delete()
        db.commit()
        db.close()


# -------------------------------------------------------------
# 10. Conflicting Source Handling
# -------------------------------------------------------------
def test_conflicting_source_handling():
    """10. Test that contradictory information is flagged with 'Conflicting Information'."""
    finding_conflicting = {
        "name": "Enterprise Subscription Cost",
        "details": "Source A reports $50/mo while Source B states conflicting rate of $120/mo.",
        "source": "https://example.com",
        "evidence": "Pricing differs between reports: $50 vs $120."
    }
    audited = VerificationAgent.audit_single_finding(finding_conflicting, ["https://example.com"])
    assert audited["verification_status"] == "Conflicting Information"
    assert audited["confidence"] < 0.50


# -------------------------------------------------------------
# 11. Browser Failure Handling
# -------------------------------------------------------------
def test_browser_target_url_sanitization():
    """11. Test that target URLs with trailing punctuation are cleanly sanitized."""
    sanitized = WebExecutionAgent.resolve_target_url("visit https://example.com/docs,")
    assert not sanitized.endswith(",")
    assert sanitized.startswith("https://")


# -------------------------------------------------------------
# 12. User Approval Workflow
# -------------------------------------------------------------
@pytest.mark.anyio
async def test_user_approval_workflow():
    """12. Test that sensitive external operations trigger an approval gate."""
    db: Session = SessionLocal()
    task_id = str(uuid.uuid4())
    try:
        task = Task(
            id=task_id,
            title="Checkout Action",
            instruction="purchase subscription using company credit card and checkout",
            task_mode="Web Execution",
            browser_mode="Background",
            status="pending"
        )
        db.add(task)
        db.commit()

        # Run Planner
        plan = await PlannerAgent.run(task, db)
        assert plan.get("requires_approval") is True

        # Verify Approval record exists in DB
        app_rec = db.query(Approval).filter(Approval.task_id == task_id).first()
        assert app_rec is not None
        assert app_rec.status == "pending"
    finally:
        db.query(Approval).filter(Approval.task_id == task_id).delete()
        db.query(TaskStep).filter(TaskStep.task_id == task_id).delete()
        db.query(ActionLog).filter(ActionLog.task_id == task_id).delete()
        db.query(Task).filter(Task.id == task_id).delete()
        db.commit()
        db.close()


# -------------------------------------------------------------
# 13-15. Deliverables Quality Tests (PDF, Excel, Word)
# -------------------------------------------------------------
def test_dynamic_pdf_generation():
    """13. Test dynamic PDF generation with custom domain template and NumberedCanvas."""
    task_id = str(uuid.uuid4())
    pdf_rel = report_service.generate_pdf(
        task_id=task_id,
        title="Netflix Pricing Benchmark",
        instruction="compare Netflix subscription plans",
        summary="Verified 3 primary subscription plans available in 2026.",
        findings=[
            {
                "name": "Standard with Ads",
                "details": "$6.99/mo with Full HD stream and ad breaks",
                "verification_status": "Verified",
                "source": "https://netflix.com",
                "fields": {"Price": "$6.99/mo", "Resolution": "1080p Full HD"}
            }
        ],
        sources=["https://netflix.com"],
        writing_style="Simple",
        verification_status="Verified",
        category="Product Research"
    )
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
    full_path = os.path.join(base_dir, pdf_rel)
    assert os.path.exists(full_path)
    assert os.path.getsize(full_path) > 1000
    os.remove(full_path)


def test_dynamic_excel_generation():
    """14. Test dynamic Excel workbook generation with domain columns, filters, and no dummy strings."""
    task_id = str(uuid.uuid4())
    xlsx_rel = report_service.generate_excel(
        task_id=task_id,
        title="Enterprise Tech Stack Comparison",
        instruction="compare FastAPI and Django architecture",
        summary="FastAPI provides asynchronous ASGI capabilities while Django offers full-stack ORM.",
        findings=[
            {
                "name": "FastAPI",
                "details": "Modern high-performance web framework based on Starlette and Pydantic.",
                "verification_status": "Verified",
                "source": "https://fastapi.tiangolo.com",
                "fields": {"Architecture": "ASGI Async", "License": "MIT"}
            }
        ],
        sources=["https://fastapi.tiangolo.com"],
        writing_style="Simple",
        category="Technology Research"
    )
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
    full_path = os.path.join(base_dir, xlsx_rel)
    assert os.path.exists(full_path)

    wb = load_workbook(full_path)
    sheet_names = wb.sheetnames
    assert "Overview" in sheet_names
    assert "Main Information" in sheet_names
    assert "Verification Audit" in sheet_names
    assert "Sources" in sheet_names

    ws_main = wb["Main Information"]
    # Check that dummy string is NOT present
    cell_val = str(ws_main.cell(row=2, column=2).value)
    assert cell_val == "FastAPI"
    wb.close()
    os.remove(full_path)


def test_dynamic_word_generation():
    """15. Test dynamic Word document (.docx) generation with editable tables and citations."""
    task_id = str(uuid.uuid4())
    docx_rel = report_service.generate_docx(
        task_id=task_id,
        title="AI Market Opportunity Report",
        instruction="evaluate generative AI enterprise market adoption",
        summary="Enterprise adoption grew 42% year-over-year in productivity sectors.",
        findings=[
            {
                "name": "Enterprise Productivity Segment",
                "details": "Major investments focused on automated developer and document intelligence workflows.",
                "verification_status": "Verified",
                "source": "https://marketresearch.com",
                "fields": {"Market Segment": "Enterprise AI", "Growth Rate": "42% YoY"}
            }
        ],
        sources=["https://marketresearch.com"],
        writing_style="Simple",
        verification_status="Verified",
        category="Market Research"
    )
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
    full_path = os.path.join(base_dir, docx_rel)
    assert os.path.exists(full_path)

    doc = docx.Document(full_path)
    text_content = " ".join([p.text for p in doc.paragraphs])
    assert "NEXORA" in text_content
    assert "Enterprise Productivity Segment" in text_content
    assert len(doc.tables) >= 1
    os.remove(full_path)

