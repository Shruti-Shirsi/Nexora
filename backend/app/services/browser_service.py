import os
import uuid
import asyncio
from typing import Optional, Dict, Any, List
from playwright.async_api import async_playwright, Browser, BrowserContext, Page

SCREENSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../storage/screenshots"))
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)


class BrowserSession:
    def __init__(self, task_id: str, mode: str = "Background"):
        self.task_id = task_id
        self.mode = mode
        self.headless = mode != "Visible"
        self.playwright = None
        self.browser: Optional[Browser] = None
        self.context: Optional[BrowserContext] = None
        self.page: Optional[Page] = None
        self.current_url: str = "about:blank"
        self.current_title: str = "Blank"
        self.screenshots: List[str] = []
        self.actions_log: List[Dict[str, Any]] = []

    async def start(self):
        """
        Initializes Chromium Playwright session using system Chrome or Edge.
        If Visible mode is blocked by the OS/environment, automatically falls back to Headless mode.
        """
        if not self.playwright:
            self.playwright = await async_playwright().start()

        launch_args = [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-blink-features=AutomationControlled",
        ]

        if not self.headless:
            launch_args.extend(["--start-maximized"])

        # Strategy 1: Launch Google Chrome
        try:
            self.browser = await self.playwright.chromium.launch(
                channel="chrome",
                headless=self.headless,
                args=launch_args
            )
        except Exception as e_chrome:
            # Strategy 2: Launch Microsoft Edge
            try:
                self.browser = await self.playwright.chromium.launch(
                    channel="msedge",
                    headless=self.headless,
                    args=launch_args
                )
            except Exception as e_edge:
                # Strategy 3: Standard Playwright Chromium
                try:
                    self.browser = await self.playwright.chromium.launch(
                        headless=self.headless,
                        args=launch_args
                    )
                except Exception as e_chromium:
                    # Strategy 4: Fallback to Headless if Visible was denied by window server
                    if not self.headless:
                        try:
                            self.headless = True
                            self.browser = await self.playwright.chromium.launch(
                                channel="chrome",
                                headless=True,
                                args=launch_args
                            )
                        except Exception:
                            self.browser = await self.playwright.chromium.launch(
                                channel="msedge",
                                headless=True,
                                args=launch_args
                            )
                    else:
                        raise e_chromium

        if not self.browser:
            raise RuntimeError("Unable to initialize Chromium or Edge browser driver.")

        self.context = await self.browser.new_context(
            viewport={"width": 1920, "height": 1080} if self.headless else None,
            no_viewport=not self.headless,
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
        )
        self.page = await self.context.new_page()

    async def navigate(self, url: str) -> Dict[str, Any]:
        """Navigates to URL and records screenshot with robust error resilience."""
        if not self.page or self.page.is_closed():
            await self.start()

        url = url.strip().rstrip('.,;:!?)')
        if not url.startswith("http://") and not url.startswith("https://"):
            url = f"https://{url}"

        try:
            await self.page.goto(url, timeout=25000, wait_until="domcontentloaded")
            self.current_url = self.page.url
            self.current_title = await self.page.title()
        except Exception as e:
            try:
                if self.page and not self.page.is_closed():
                    await self.page.set_content(
                        f"<html><body style='font-family:sans-serif;padding:40px;background:#080b16;color:#f5f7ff;'>"
                        f"<h2>Browser Execution Notice</h2>"
                        f"<p>Target URL: {url}</p>"
                        f"<p>Navigation Status: {str(e)}</p>"
                        f"</body></html>"
                    )
                    self.current_url = url
                    self.current_title = "Navigation Notice"
            except Exception:
                pass

        # If Visible mode, pause briefly so the user can see the loaded page
        if not self.headless:
            try:
                await asyncio.sleep(2)
            except Exception:
                pass

        screenshot_path = await self.capture_screenshot("navigate")

        action_data = {
            "action": "navigate",
            "url": self.current_url,
            "title": self.current_title,
            "screenshot": screenshot_path
        }
        self.actions_log.append(action_data)
        return action_data

    async def click(self, selector: str) -> Dict[str, Any]:
        """Clicks an element with safety checks."""
        if not self.page or self.page.is_closed():
            return {"error": "Browser not initialized or page closed"}

        try:
            await self.page.wait_for_selector(selector, timeout=8000)
            await self.page.click(selector)
            await asyncio.sleep(1)
        except Exception as e:
            return {"error": f"Click failed: {str(e)}"}

        screenshot_path = await self.capture_screenshot("click")
        action_data = {
            "action": "click",
            "selector": selector,
            "screenshot": screenshot_path
        }
        self.actions_log.append(action_data)
        return action_data

    async def scroll(self, direction: str = "down", pixels: int = 500) -> Dict[str, Any]:
        """Scrolls page down or up with safety checks."""
        if not self.page or self.page.is_closed():
            return {"error": "Browser page closed"}

        try:
            y_offset = pixels if direction == "down" else -pixels
            await self.page.evaluate(f"window.scrollBy(0, {y_offset})")
            await asyncio.sleep(0.8)
        except Exception:
            pass

        screenshot_path = await self.capture_screenshot("scroll")
        action_data = {
            "action": "scroll",
            "direction": direction,
            "pixels": pixels,
            "screenshot": screenshot_path
        }
        self.actions_log.append(action_data)
        return action_data

    async def extract_content(self) -> Dict[str, Any]:
        """Extracts visible text, headings, and links from current page."""
        if not self.page or self.page.is_closed():
            return {"title": self.current_title, "url": self.current_url, "text": "", "links": []}

        try:
            title = await self.page.title()
        except Exception:
            title = self.current_title or "Page"

        try:
            url = self.page.url
        except Exception:
            url = self.current_url or ""

        try:
            text_content = await self.page.evaluate("""() => {
                const body = document.body;
                if (!body) return "";
                const clone = body.cloneNode(true);
                const removes = clone.querySelectorAll("script, style, noscript, svg, nav, footer");
                removes.forEach(el => el.remove());
                return clone.innerText.slice(0, 8000);
            }""")
        except Exception:
            text_content = ""

        try:
            links = await self.page.evaluate("""() => {
                const anchors = Array.from(document.querySelectorAll("a[href]"));
                return anchors
                    .map(a => ({ text: a.innerText.trim(), href: a.href }))
                    .filter(item => item.text.length > 2 && item.href.startsWith("http"))
                    .slice(0, 15);
            }""")
        except Exception:
            links = []

        # Structured elements (cards, table rows, headings)
        structured_elements = []
        try:
            structured_elements = await self.page.evaluate("""() => {
                const results = [];
                // Extract tables
                document.querySelectorAll("table").forEach((tbl, tIdx) => {
                    const rows = [];
                    tbl.querySelectorAll("tr").forEach(tr => {
                        const cells = Array.from(tr.querySelectorAll("th, td")).map(c => c.innerText.trim());
                        if (cells.length > 1) rows.push(cells);
                    });
                    if (rows.length > 1) {
                        results.push({ type: "table", rows: rows.slice(0, 10) });
                    }
                });
                // Extract headings & sub-points
                document.querySelectorAll("h1, h2, h3").forEach(h => {
                    const txt = h.innerText.trim();
                    if (txt.length > 5 && txt.length < 120) {
                        results.push({ type: "heading", text: txt });
                    }
                });
                return results.slice(0, 15);
            }""")
        except Exception:
            structured_elements = []

        return {
            "title": title,
            "url": url,
            "text": text_content,
            "links": links,
            "structured_elements": structured_elements
        }

    async def detect_access_restrictions(self) -> Dict[str, Any]:
        """
        Detects if current page presents a CAPTCHA, 2FA, login wall, or Cloudflare challenge.
        Never attempts to bypass access controls.
        """
        if not self.page or self.page.is_closed():
            return {"restricted": False}

        try:
            is_restricted = await self.page.evaluate("""() => {
                const text = document.body ? document.body.innerText.toLowerCase() : "";
                const title = document.title ? document.title.toLowerCase() : "";
                if (text.includes("verify you are human") || text.includes("cloudflare") && title.includes("just a moment")) {
                    return { restricted: true, type: "CAPTCHA / Anti-Bot Gate" };
                }
                if (text.includes("please sign in to continue") || text.includes("log in to access")) {
                    return { restricted: true, type: "Authentication Gate" };
                }
                return { restricted: false };
            }""")
            return is_restricted
        except Exception:
            return {"restricted": False}

    async def capture_screenshot(self, prefix: str = "shot") -> str:
        """Captures page screenshot and returns relative storage path safely."""
        if not self.page or self.page.is_closed():
            return ""

        shot_id = f"{self.task_id}_{prefix}_{uuid.uuid4().hex[:6]}.png"
        full_path = os.path.join(SCREENSHOTS_DIR, shot_id)
        try:
            await self.page.screenshot(path=full_path, full_page=False, timeout=6000)
            rel_path = f"storage/screenshots/{shot_id}"
            self.screenshots.append(rel_path)
            return rel_path
        except Exception:
            return ""

    async def close(self):
        """Safely closes browser session without raising errors."""
        try:
            if self.context:
                await self.context.close()
        except Exception:
            pass

        try:
            if self.browser:
                await self.browser.close()
        except Exception:
            pass

        try:
            if self.playwright:
                await self.playwright.stop()
        except Exception:
            pass


class BrowserService:
    def __init__(self):
        self.active_sessions: Dict[str, BrowserSession] = {}

    def get_or_create_session(self, task_id: str, mode: str = "Background") -> BrowserSession:
        if task_id not in self.active_sessions:
            self.active_sessions[task_id] = BrowserSession(task_id, mode)
        return self.active_sessions[task_id]

    async def close_session(self, task_id: str):
        if task_id in self.active_sessions:
            await self.active_sessions[task_id].close()
            del self.active_sessions[task_id]


browser_service = BrowserService()
