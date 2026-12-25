# NEXORA System Architecture

**Tagline:** Think. Navigate. Execute.

NEXORA is an autonomous multi-agent web research and execution platform designed for high-assurance web exploration, browser automation, and data synthesis.

---

## 1. High-Level Architecture

```
+-------------------------------------------------------------+
|                      React 18 + Vite                        |
|  Tailwind CSS v4 &bull; Lucide React &bull; WebSockets      |
|  Dark Futuristic UI &bull; Real Database Telemetry Matrix   |
+------------------------------+------------------------------+
                               |
                   HTTP REST / WebSocket JSON
                               |
+------------------------------v------------------------------+
|                    FastAPI Backend Core                     |
|           Uvicorn ASGI Engine &bull; Pydantic v2            |
+--------------+-------------------------------+--------------+
               |                               |
       SQLAlchemy 2.0 ORM             LangGraph State Machine
               |                               |
+--------------v---------------+ +-------------v--------------+
|     MySQL 8.0 (nexora_db)    | |     Multi-Agent Swarm      |
| - users       - task_steps   | | 1. Planner Agent           |
| - tasks       - action_logs  | | 2. Research Agent          |
| - artifacts   - approvals    | | 3. Web Execution Agent     |
+------------------------------+ | 4. Extraction Agent        |
                                 | 5. Verification Agent      |
                                 | 6. Report Agent            |
                                 +--------------+-------------+
                                                |
                                 +--------------v-------------+
                                 | Playwright Chromium Driver |
                                 | Visible / Background Modes |
                                 +----------------------------+
```

---

## 2. Multi-Agent Mesh Nodes

1. **Planner Agent:** Formulates the DAG execution plan and conditionally routes tasks between Research, Web Execution, or Hybrid pipelines.
2. **Research Agent:** Performs broad internet intelligence gathering, parsing and storing source citations.
3. **Web Execution Agent:** Controls Playwright Chromium for interactive form-filling, pagination, file downloads, and screenshot logging.
4. **Extraction Agent:** Normalizes unstructured HTML/text into clean, typed, deduplicated JSON datasets.
5. **Verification Agent:** Audits facts against indexed sources, flags uncertainty, and prevents hallucinations from reaching final deliverables.
6. **Report Agent:** Synthesizes verified data into PDF (ReportLab), Excel (OpenPyXL), and CSV artifacts.

---

## 3. Storage Hierarchy

- `storage/screenshots/`: Visual verification screenshots captured by Playwright.
- `storage/reports/`: Generated PDF briefs and whitepapers.
- `storage/downloads/`: Downloaded files from websites and generated Excel/CSV files.

