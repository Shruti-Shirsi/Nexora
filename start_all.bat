@echo off
title NEXORA - Launcher
echo ======================================================================
echo           NEXORA - Autonomous Multi-Agent AI Platform
echo                  "Think. Navigate. Execute."
echo ======================================================================
echo Launching NEXORA Backend and Frontend Services...
echo.

start "NEXORA Backend [FastAPI :8000]" cmd /k "%~dp0start_backend.bat"
timeout /t 3 /nobreak > nul
start "NEXORA Frontend [Vite :5173]" cmd /k "%~dp0start_frontend.bat"

echo.
echo ======================================================================
echo Both services have been launched in separate dedicated consoles:
echo  - Backend API & Docs:   http://localhost:8000/docs
echo  - Frontend Dashboard:    http://localhost:5173
echo ======================================================================
pause

