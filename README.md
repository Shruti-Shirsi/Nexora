# NEXORA

> **Tagline:** Think. Navigate. Execute.

NEXORA is a production-grade, autonomous multi-agent web research and execution platform. It understands user instructions in natural language, deconstructs them into a dynamic Directed Acyclic Graph (DAG) using LangGraph, conducts multi-source web research, drives real browser automation via Playwright (Chromium), extracts and cross-verifies facts, and synthesizes downloadable deliverables (PDF, Excel, CSV, and visual screenshots).

---

## 🌟 Key Capabilities

1. **6-Agent Autonomous Mesh:**
   - **Planner Agent:** Instruction comprehension, task classification, DAG step breakdown, and error re-planning.
   - **Research Agent:** Multi-source web search (DuckDuckGo Search/DDGS), content parsing, and citation indexing.
   - **Web Execution Agent:** Playwright Chromium driver supporting navigation, scrolling, clicking, form submission, and visual audit trail captures.
   - **Extraction Agent:** Structured entity recognition, schema normalization, deduplication, and JSON synthesis.
   - **Verification Agent:** Anti-hallucination fact checking, source cross-referencing, and confidence scoring.
   - **Report Agent:** Deliverable synthesis producing downloadable ReportLab PDFs, multi-tab OpenPyXL Excel workbooks, and Pandas CSV exports.

2. **3 Execution Modes:**
   - **Research Mode:** Multi-source query aggregation, extraction, cross-verification, and reporting.
   - **Web Execution Mode:** Direct browser automation, DOM actions, and visual evidence capture.
   - **Hybrid Mode:** Combined research and automated browser execution pipeline.

3. **2 Browser Automation Modes:**
   - **Visible Mode:** Launches an actual Chromium browser window allowing users to watch agent actions live.
   - **Background Mode:** Headless execution with real-time viewport screenshot streaming and action logs.

4. **Human-in-the-Loop (HITL) Safety Protocol:**
   - External state changes and sensitive submissions pause automatically and await operator authorization in the Approvals Center.

---

## 🛠 Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS (v4), Lucide React, Axios, WebSockets
- **Backend:** Python 3.11, FastAPI, SQLAlchemy 2.0, Pydantic v2, Uvicorn
- **AI & Orchestration:** Google GenAI SDK (`google-genai`), LangGraph, LangChain
- **Browser Automation:** Playwright (Chromium/System Chrome & Edge channels)
- **Data & Reports:** ReportLab (PDF), OpenPyXL (Excel), Pandas (CSV), Beautiful Soup 4
- **Database:** MySQL 8.0+ Community Server (`nexora_db`)
- **Storage:** Local storage (`storage/reports`, `storage/downloads`, `storage/screenshots`)

---

## 📂 Project Architecture

```
NEXORA/
├── backend/
│   ├── app/
│   │   ├── agents/            # Planner, Researcher, WebExecutor, Extractor, Verifier, Reporter, Orchestrator
│   │   ├── api/v1/endpoints/  # health, tasks, artifacts, approvals, research, browser, websocket
│   │   ├── core/              # Database connection pool, ping check, config settings
│   │   ├── models/            # SQLAlchemy models (User, Task, TaskStep, ActionLog, Artifact, Approval)
│   │   ├── schemas/           # Pydantic v2 request/response schemas
│   │   ├── services/          # ai_service (Gemini), browser_service (Playwright), report_service (PDF/Excel)
│   │   └── main.py            # FastAPI entry point, static mount (/storage), CORS
│   ├── tests/                 # Full automated test suite (pytest + anyio)
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment secrets and database URI
├── frontend/
│   ├── src/
│   │   ├── components/        # Sidebar, Topbar, TaskExecutionWorkspace modal
│   │   ├── pages/             # Overview, NewTask, TaskHistory, AgentWorkspace, BrowserMonitor,
│   │   │                      # ResearchLibrary, Reports, Approvals, Settings
│   │   ├── services/          # Axios API service
│   │   ├── types/             # TypeScript definitions
│   │   ├── App.tsx            # Navigation, tab switching, live polling
│   │   └── index.css          # Tailwind CSS futuristic styling
│   ├── tailwind.config.js     # Dark futuristic palette (#080B16, #101629, #141D32, #7667F7, #19C6D8)
│   └── package.json           # React dependencies
├── database/
│   └── schema.sql             # MySQL 8.0 schema DDL (users, tasks, task_steps, action_logs, artifacts, approvals)
├── storage/
│   ├── screenshots/           # Captured Chromium screenshots
│   ├── reports/               # Synthesized PDF reports
│   └── downloads/             # Generated Excel workbooks and CSV files
├── start_all.bat              # One-click dual server launcher
├── start_backend.bat          # FastAPI backend launcher
├── start_frontend.bat         # Vite frontend launcher
└── README.md
```

---

## 🚀 One-Click Launch

Double-click `start_all.bat` or run from PowerShell:
```powershell
.\start_all.bat
```
This automatically launches:
1. **Backend Server:** `http://localhost:8000` (API Docs at `http://localhost:8000/docs`)
2. **Frontend Dashboard:** `http://localhost:5173`

---

## 🧪 Automated Testing

All 6 autonomous multi-agent lifecycle tests pass with 100% verification:
```powershell
cd backend
.\.venv\Scripts\python -m pytest -v
```

### Verified Test Suite:
- `test_database_direct_connection`: Live MySQL 8.0 TCP handshake & schema audit.
- `test_api_health_endpoint`: Subsystem telemetry matrix (FastAPI, MySQL, AI Engine, Browser).
- `test_task_lifecycle_crud`: Task creation, retrieval, and deletion lifecycle.
- `test_full_autonomous_orchestration`: Complete Research mode DAG (Planner → Research → Extractor → Verifier → Reporter).
- `test_web_execution_orchestration`: Complete Web Execution mode DAG with Playwright Chromium & screenshot verification.
- `test_hybrid_orchestration`: Complete Hybrid mode DAG combining web research with browser DOM automation.

---

## 📊 Dashboard Modules

1. **Overview:** Subsystem telemetry (Backend, MySQL, Gemini, Playwright, WebSockets), real database task metrics, agent mesh health, and recent executions.
2. **New Task:** Natural-language task dispatch with mode selection (Research, Web Execution, Hybrid), browser visibility toggles (Visible, Background), target URL input, and pre-built templates.
3. **Task History:** Full searchable, filterable table of past executions with direct modal inspection and task deletion.
4. **Task Execution Workspace:** Live modal showing DAG step progress, event logs, captured screenshots, and direct download buttons.
5. **Agent Workspace:** Real telemetry for each of the 6 specialized agents, including active and completed operation counts.
6. **Browser Monitor:** Chromium session viewport with real-time screenshot previews, active URL bar, and visual audit trail gallery.
7. **Research Library:** Searchable index of extracted facts, executive summaries, and authoritative citations.
8. **Reports & Downloads:** File repository indexing generated ReportLab PDFs, OpenPyXL Excel spreadsheets, and CSV exports with direct download endpoints.
9. **Approvals Center:** Human-in-the-Loop authorization center for sensitive external actions.
10. **Settings:** Runtime configuration for Gemini reasoning models, browser timeouts, and retry limits.
