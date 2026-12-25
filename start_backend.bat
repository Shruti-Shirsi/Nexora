@echo off
title NEXORA - Backend Server (FastAPI + LangGraph)
echo ======================================================================
echo           NEXORA - Autonomous Multi-Agent AI Platform
echo                  "Think. Navigate. Execute."
echo ======================================================================
echo Starting FastAPI Backend on http://localhost:8000 ...
cd /d "%~dp0backend"
call .venv\Scripts\activate.bat
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause

