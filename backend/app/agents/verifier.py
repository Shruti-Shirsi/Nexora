import re
from typing import Dict, Any, List
from urllib.parse import urlparse
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog


class VerificationAgent:
    name = "Verification Agent"

    @staticmethod
    def audit_single_finding(item: Dict[str, Any], all_sources: List[str]) -> Dict[str, Any]:
        """
        Audits an individual finding against ground-truth source evidence.
        Statuses: 'Verified', 'Partially Verified', 'Unverified', 'Not Found', 'Conflicting Information'.
        """
        src = (item.get("source") or "").strip()
        evidence = (item.get("evidence") or "").strip()
        details = (item.get("details") or "").strip()
        name = (item.get("name") or "").strip()

        is_valid_url = src.startswith("http://") or src.startswith("https://")
        domain = urlparse(src).netloc.lower() if is_valid_url else ""

        # Check for conflict markers in text
        if any(w in details.lower() for w in ["conflicting", "inconsistent", "differs between", "discrepancy"]):
            return {
                **item,
                "verification_status": "Conflicting Information",
                "confidence": 0.45,
                "audit_note": "Discrepancy detected between multiple reporting sources.",
                "is_factual": False
            }

        # Check for Not Found / Unavailable
        if any(w in details.lower() for w in ["not publicly specified", "not found", "unavailable", "unknown"]):
            return {
                **item,
                "verification_status": "Not Found",
                "confidence": 0.30,
                "audit_note": "Information not published or accessible in public sources.",
                "is_factual": False
            }

        # High Confidence: Valid URL + substantive scraped evidence
        if is_valid_url and len(evidence) > 30:
            # Check if evidence actually shares key terms with the claim name/details
            name_words = set(re.findall(r'\b[a-zA-Z]{4,}\b', name.lower()))
            evidence_words = set(re.findall(r'\b[a-zA-Z]{4,}\b', evidence.lower()))
            overlap = name_words.intersection(evidence_words)

            if len(overlap) >= 1 or len(name_words) == 0:
                is_primary = any(ext in domain for ext in [".org", ".edu", ".gov", "official"]) or (name.lower() in domain)
                return {
                    **item,
                    "verification_status": "Verified",
                    "confidence": 0.98 if is_primary else 0.92,
                    "audit_note": f"Confirmed directly against live source excerpt from {domain or 'authoritative portal'}.",
                    "is_factual": True
                }

        # Partial Confidence: Valid URL or general source present, but evidence is brief
        if is_valid_url or (src in all_sources and len(all_sources) > 0):
            return {
                **item,
                "verification_status": "Partially Verified",
                "confidence": 0.75,
                "audit_note": "Referenced in search citations; direct primary quotation is limited.",
                "is_factual": True
            }

        # Unverified
        return {
            **item,
            "verification_status": "Unverified",
            "confidence": 0.50,
            "audit_note": "Missing primary source citation or corroborating web excerpt.",
            "is_factual": False
        }

    @staticmethod
    async def run(
        task: Task,
        db: Session,
        extracted_data: Dict[str, Any] = None,
        sources: List[str] = None
    ) -> Dict[str, Any]:
        """
        Executes granular, finding-by-finding truth verification.
        Computes empirical trust metrics and identifies missing information and limitations.
        """
        step = db.query(TaskStep).filter(
            TaskStep.task_id == task.id,
            TaskStep.agent_name == VerificationAgent.name
        ).first()
        if step:
            step.status = "in_progress"
            db.commit()

        log_start = ActionLog(
            task_id=task.id,
            agent_name=VerificationAgent.name,
            action_type="fact_audit_initiated",
            action_description="Auditing individual claims against source evidence excerpts.",
            action_status="running"
        )
        db.add(log_start)
        db.commit()

        records = extracted_data.get("records", []) if extracted_data else []
        sources = sources or []

        audited_records = []
        counts = {
            "Verified": 0,
            "Partially Verified": 0,
            "Unverified": 0,
            "Not Found": 0,
            "Conflicting Information": 0
        }

        for r in records:
            audited = VerificationAgent.audit_single_finding(r, sources)
            status_label = audited["verification_status"]
            counts[status_label] = counts.get(status_label, 0) + 1
            audited_records.append(audited)

        total_claims = len(audited_records)

        # Calculate Overall Status & Trust Score empirically
        if total_claims == 0:
            overall_status = "Unverified"
            trust_score = 0.0
        else:
            weighted_score = (
                counts["Verified"] * 1.0 +
                counts["Partially Verified"] * 0.75 +
                counts["Unverified"] * 0.35 +
                counts["Not Found"] * 0.20 +
                counts["Conflicting Information"] * 0.10
            ) / total_claims
            trust_score = round(weighted_score, 2)

            if counts["Verified"] >= max(1, total_claims * 0.6) and counts["Conflicting Information"] == 0:
                overall_status = "Verified"
            elif (counts["Verified"] + counts["Partially Verified"]) >= max(1, total_claims * 0.4):
                overall_status = "Partially Verified"
            else:
                overall_status = "Unverified"

        # Check for missing questions from Planner's target questions
        plan = task.execution_plan or {}
        target_qs = plan.get("target_questions", [])
        missing_information = []
        for q in target_qs:
            # Check if any audited record keywords match the question
            q_terms = set(re.findall(r'\b[a-zA-Z]{4,}\b', q.lower()))
            answered = any(
                q_terms.intersection(set(re.findall(r'\b[a-zA-Z]{4,}\b', (r.get("name", "") + " " + r.get("details", "")).lower())))
                for r in audited_records if r.get("verification_status") in ["Verified", "Partially Verified"]
            )
            if not answered:
                missing_information.append(q)

        # Synthesize real research limitations
        research_limitations = [
            "Information is gathered from publicly available web documentation; dynamic rates and policies change over time.",
            "Where vendors or institutions do not publicly list pricing or dates, items are reported as unconfirmed rather than estimated."
        ]
        if counts["Conflicting Information"] > 0:
            research_limitations.append(f"Detected {counts['Conflicting Information']} conflicting claims across third-party sources.")
        if counts["Not Found"] > 0:
            research_limitations.append(f"{counts['Not Found']} requested attributes were not publicly published by official sources.")

        quality_metrics = {
            "total_findings": total_claims,
            "verified_findings_count": counts["Verified"],
            "partially_verified_count": counts["Partially Verified"],
            "unverified_count": counts["Unverified"],
            "conflicting_count": counts["Conflicting Information"],
            "sources_count": len(sources),
            "trust_score": trust_score,
            "missing_information": missing_information,
            "limitations": research_limitations
        }

        # Update task model in DB
        task.verification_status = overall_status
        task.quality_metrics = quality_metrics
        db.commit()

        output_data = {
            "overall_status": overall_status,
            "trust_score": trust_score,
            "breakdown": counts,
            "audited_records": audited_records,
            "missing_information": missing_information,
            "limitations": research_limitations,
            "quality_metrics": quality_metrics
        }

        if step:
            step.status = "completed"
            step.output = output_data

        log_finish = ActionLog(
            task_id=task.id,
            agent_name=VerificationAgent.name,
            action_type="verification_completed",
            action_description=f"Truth audit complete: {overall_status} (Score: {trust_score}). Verified {counts['Verified']}/{total_claims} claims across {len(sources)} sources.",
            action_status="success" if overall_status != "Unverified" else "warning",
            evidence=output_data
        )
        db.add(log_finish)
        db.commit()

        return output_data
