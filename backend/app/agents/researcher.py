import asyncio
import re
from typing import Dict, Any, List, Optional
from urllib.parse import urlparse
from sqlalchemy.orm import Session
import httpx
from bs4 import BeautifulSoup
from duckduckgo_search import DDGS

from app.models.task import Task
from app.models.task_step import TaskStep
from app.models.action_log import ActionLog


class ResearchAgent:
    name = "Research Agent"

    @staticmethod
    async def fetch_webpage_content(client: httpx.AsyncClient, url: str) -> Optional[Dict[str, str]]:
        """
        Visits and reads the actual webpage, extracting title, headers, and clean body text.
        Never treats search engine snippets as the complete truth.
        """
        try:
            resp = await client.get(url)
            if resp.status_code != 200:
                return None

            soup = BeautifulSoup(resp.text, "html.parser")

            # Remove scripts, styles, noscript, and footer boilerplate
            for tag in soup(["script", "style", "noscript", "svg", "nav", "footer", "header"]):
                tag.decompose()

            title = soup.title.string.strip() if soup.title and soup.title.string else ""
            
            # Extract meta description if available
            meta_desc = ""
            meta_tag = soup.find("meta", attrs={"name": re.compile(r"description", re.I)})
            if meta_tag and meta_tag.get("content"):
                meta_desc = meta_tag["content"].strip()

            # Extract substantive paragraphs and list items
            paragraphs = []
            for p in soup.find_all(["p", "li", "h2", "h3", "td"]):
                text = " ".join(p.stripped_strings)
                if len(text) > 40 and not any(bad in text.lower() for bad in ["cookie policy", "terms of use", "all rights reserved", "enable javascript"]):
                    paragraphs.append(text)

            body_sample = " \n".join(paragraphs[:12])
            if not body_sample and meta_desc:
                body_sample = meta_desc

            if not body_sample:
                return None

            domain = urlparse(url).netloc.replace("www.", "")
            return {
                "title": title or f"Information from {domain}",
                "url": url,
                "domain": domain,
                "body": body_sample[:1800],
                "meta_description": meta_desc
            }
        except Exception:
            return None

    @staticmethod
    async def run(task: Task, db: Session) -> Dict[str, Any]:
        """
        Executes multi-source web queries, visits actual web pages to read full contents,
        collects verifiable evidence, and updates research completion status.
        """
        step = db.query(TaskStep).filter(
            TaskStep.task_id == task.id,
            TaskStep.agent_name == ResearchAgent.name
        ).first()
        if step:
            step.status = "in_progress"
            db.commit()

        log_start = ActionLog(
            task_id=task.id,
            agent_name=ResearchAgent.name,
            action_type="web_search_initiated",
            action_description=f"Initiating autonomous multi-source research for '{task.title}'",
            action_status="running"
        )
        db.add(log_start)
        db.commit()

        # Build search queries: primary query + specific question expansions
        queries = [task.title] if task.title else [task.instruction[:80]]
        
        # Check if plan contains target questions for multi-angle queries
        if task.execution_plan and isinstance(task.execution_plan, dict):
            target_qs = task.execution_plan.get("target_questions", [])
            for q in target_qs[:2]:
                clean_q = re.sub(r'[\'"]', '', q)
                if len(clean_q) > 10 and clean_q not in queries:
                    queries.append(clean_q)

        candidate_urls = []
        snippets_cache = {}

        # 1. Multi-query search execution
        for q in queries[:2]:
            try:
                with DDGS(timeout=6) as ddgs:
                    results = list(ddgs.text(q, max_results=5))
                    for r in results:
                        u = r.get("href", "")
                        if u and u.startswith("http") and not any(b in u for b in ["duckduckgo.com", "bing.com/ck"]):
                            if u not in candidate_urls:
                                candidate_urls.append(u)
                                snippets_cache[u] = {
                                    "title": r.get("title", ""),
                                    "snippet": r.get("body", "")
                                }
            except Exception as e:
                print(f"[!] Search query '{q}' notice: {e}")

        # 2. Deep-reading: Open and read real webpages (concurrently)
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
        }

        verified_findings = []
        confirmed_sources = []

        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=headers) as client:
            scrape_tasks = [ResearchAgent.fetch_webpage_content(client, u) for u in candidate_urls[:6]]
            page_results = await asyncio.gather(*scrape_tasks, return_exceptions=True)

            for idx, res in enumerate(page_results):
                if isinstance(res, dict) and res.get("body"):
                    u = res["url"]
                    confirmed_sources.append(u)
                    verified_findings.append({
                        "title": res["title"],
                        "url": u,
                        "source": res["domain"],
                        "summary": res["meta_description"] or res["body"][:250] + "...",
                        "evidence_excerpt": res["body"][:1200],
                        "is_deep_scraped": True
                    })
                elif idx < len(candidate_urls):
                    # Fallback to search snippet if page was blocked or timed out
                    u = candidate_urls[idx]
                    snip = snippets_cache.get(u, {})
                    if snip.get("snippet"):
                        confirmed_sources.append(u)
                        domain = urlparse(u).netloc.replace("www.", "")
                        verified_findings.append({
                            "title": snip.get("title", f"Source: {domain}"),
                            "url": u,
                            "source": domain,
                            "summary": snip.get("snippet", ""),
                            "evidence_excerpt": snip.get("snippet", ""),
                            "is_deep_scraped": False
                        })

        # 3. Determine Research Completion Status
        if len(confirmed_sources) >= 2 and any(f.get("is_deep_scraped") for f in verified_findings):
            research_status = "Complete"
        elif len(confirmed_sources) >= 1:
            research_status = "Partially Complete"
        else:
            research_status = "Failed"

        task.research_status = research_status
        db.commit()

        output_data = {
            "queries_executed": queries[:2],
            "sources_count": len(confirmed_sources),
            "sources": confirmed_sources,
            "findings": verified_findings,
            "research_status": research_status,
            "deep_pages_read": sum(1 for f in verified_findings if f.get("is_deep_scraped"))
        }

        # Update step
        if step:
            step.status = "completed"
            step.output = output_data

        log_end = ActionLog(
            task_id=task.id,
            agent_name=ResearchAgent.name,
            action_type="research_completed",
            action_description=f"Research {research_status}: Indexed {len(confirmed_sources)} sources ({output_data['deep_pages_read']} deep-read webpages) with {len(verified_findings)} evidence findings.",
            action_status="success" if research_status != "Failed" else "warning",
            evidence=output_data
        )
        db.add(log_end)
        db.commit()

        return output_data
