@echo off
REM Start System-Kanban (Windows). Creates a virtual environment on the first start.
cd /d "%~dp0"
if not exist .venv (
  py -3 -m venv .venv || python -m venv .venv
  .venv\Scripts\pip install --quiet -r requirements.txt
)
.venv\Scripts\python run.py %*
pause
