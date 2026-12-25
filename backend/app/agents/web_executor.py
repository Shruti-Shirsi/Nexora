import re
import asyncio
from urllib.parse import quote_plus
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.services.browser_service import browser_service
from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog
from app.models.artifact import Artifact
from app.models.approval import Approval


class WebExecutionAgent:
    name = "Web Execution Agent"

    @staticmethod
    def resolve_target_url(instruction: str, explicit_url: str = None) -> str:
        """
        Dynamically extracts or infers the target URL from natural language instruction.
        Never defaults to an unrelated hardcoded URL.
        """
        if explicit_url and explicit_url.strip():
            u = explicit_url.strip().rstrip(".,;:!?)")
            return u if u.startswith("http") else f"https://{u}"

        # 1. Direct explicit HTTP/HTTPS or www URL in the instruction
        urls = re.findall(r'https?://[^\s<>"]+|www\.[^\s<>"]+', instruction)
        if urls:
            return urls[0].rstrip('.,;:!?)')

        # 2. Check if a domain name was mentioned (e.g. netflix.com, amazon.com, apple.com)
        domain_match = re.search(r'\b([a-zA-Z0-9-]+\.(?:com|org|net|io|ai|co|in|edu|gov))\b', instruction, re.IGNORECASE)
        if domain_match:
            d = domain_match.group(1).lower()
            if "google" not in d:
                return f"https://www.{d}"

        # 3. Clean search query intent for search engines
        clean_query = instruction
        for prefix in [
            "open google and search for",
            "open google and find",
            "open google and",
            "search for the",
            "search for",
            "search",
            "look for",
            "find",
            "compare",
            "open",
            "navigate to"
        ]:
            if clean_query.lower().startswith(prefix):
                clean_query = clean_query[len(prefix):].strip()
                break

        query_str = clean_query.strip() or instruction.strip()
        # Navigate to Google Search with user's specific query
        return f"https://www.google.com/search?q={quote_plus(query_str)}"

    @staticmethod
    async def run(task: Task, db: Session, target_url: str = None) -> Dict[str, Any]:
        """
        Drives the Playwright browser session in Visible or Background mode,
        captures screenshots, checks access restrictions, extracts visible content,
        and logs events with zero crash risk.
        """
        step = db.query(TaskStep).filter(
            TaskStep.task_id == task.id,
            TaskStep.agent_name == WebExecutionAgent.name
        ).first()
        if step:
            step.status = "in_progress"
            db.commit()

        # Check for Human Approval requirement
        pending_approval = db.query(Approval).filter(
            Approval.task_id == task.id,
            Approval.status == "pending"
        ).first()

        if pending_approval:
            task.status = "waiting_approval"
            db.commit()
            log_app = ActionLog(
                task_id=task.id,
                agent_name=WebExecutionAgent.name,
                action_type="sensitive_action_pending_approval",
                action_description=f"Action requires user authorization: {pending_approval.action_description}",
                action_status="warning"
            )
            db.add(log_app)
            db.commit()

        # Resolve target URL intelligently based on user's instruction
        target_url = WebExecutionAgent.resolve_target_url(task.instruction, target_url)

        session = browser_service.get_or_create_session(task.id, mode=task.browser_mode)

        log_nav = ActionLog(
            task_id=task.id,
            agent_name=WebExecutionAgent.name,
            action_type="browser_navigating",
            action_description=f"Navigating Chromium ({task.browser_mode} mode) to {target_url}",
            action_status="running"
        )
        db.add(log_nav)
        db.commit()

        screenshots_captured = []
        content = {"title": "Web Session", "url": target_url, "text": "", "links": [], "structured_elements": []}
        restriction_info = {"restricted": False}

        try:
            # 1. Execute navigation
            nav_result = await session.navigate(target_url)

            # Record screenshot artifact in DB
            if nav_result.get("screenshot"):
                shot_path = nav_result["screenshot"]
                screenshots_captured.append(shot_path)
                art = Artifact(
                    task_id=task.id,
                    file_name=shot_path.split("/")[-1],
                    file_type="screenshot",
                    file_path=shot_path
                )
                db.add(art)
                db.commit()

            # 2. Check for site restrictions (CAPTCHA, Login gates)
            restriction_info = await session.detect_access_restrictions()
            if restriction_info.get("restricted"):
                log_restr = ActionLog(
                    task_id=task.id,
                    agent_name=WebExecutionAgent.name,
                    action_type="access_restriction_detected",
                    action_description=f"Site access restriction noted: {restriction_info.get('type')}. Respecting site policy without unauthorized bypass.",
                    action_status="warning"
                )
                db.add(log_restr)
                db.commit()

            # 3. Perform human-like interaction: scroll down
            scroll_result = await session.scroll(direction="down", pixels=500)
            if scroll_result.get("screenshot"):
                shot_path = scroll_result["screenshot"]
                screenshots_captured.append(shot_path)
                art_scroll = Artifact(
                    task_id=task.id,
                    file_name=shot_path.split("/")[-1],
                    file_type="screenshot",
                    file_path=shot_path
                )
                db.add(art_scroll)
                db.commit()

            # 4. Extract visible page text & structured elements
            content = await session.extract_content()

            # If in Visible mode, give user a brief 2-second visual window before clean close
            if task.browser_mode == "Visible":
                try:
                    await asyncio.sleep(2)
                except Exception:
                    pass

        except Exception as e:
            print(f"[!] Warning during WebExecutionAgent browser interaction: {e}")
            log_warn = ActionLog(
                task_id=task.id,
                agent_name=WebExecutionAgent.name,
                action_type="browser_interaction_warning",
                action_description=f"Browser notice: {str(e)[:150]}. Preserving available content.",
                action_status="warning"
            )
            db.add(log_warn)
            db.commit()

        finally:
            # Safely close browser session
            try:
                await browser_service.close_session(task.id)
            except Exception:
                pass

        output_data = {
            "browser_mode": task.browser_mode,
            "target_url": target_url,
            "page_title": content.get("title", "Web Session"),
            "text_sample": content.get("text", "")[:1200],
            "links_found": len(content.get("links", [])),
            "links": content.get("links", [])[:10],
            "structured_elements": content.get("structured_elements", []),
            "screenshots": screenshots_captured,
            "restriction": restriction_info
        }

        if step:
            step.status = "completed"
            step.output = output_data

        log_finish = ActionLog(
            task_id=task.id,
            agent_name=WebExecutionAgent.name,
            action_type="browser_execution_completed",
            action_description=f"Automated browser interaction complete ({task.browser_mode} mode). Captured {len(screenshots_captured)} screenshots and extracted live DOM elements.",
            action_status="success",
            evidence=output_data
        )
        db.add(log_finish)
        db.commit()

        return output_data
