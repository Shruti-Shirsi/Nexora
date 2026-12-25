@echo off
title NEXORA - Frontend Dashboard (React + Vite + Tailwind CSS)
echo ======================================================================
echo           NEXORA - Autonomous Multi-Agent AI Platform
echo                  "Think. Navigate. Execute."
echo ======================================================================
echo Starting React Vite Frontend on http://localhost:5173 ...
cd /d "%~dp0frontend"
npm run dev
pause

