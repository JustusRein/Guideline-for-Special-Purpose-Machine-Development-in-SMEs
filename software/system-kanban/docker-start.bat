@echo off
REM Start System-Kanban in Docker on a free, rarely used port.
cd /d "%~dp0"
py -3 docker_up.py %* 2>nul || python docker_up.py %*
pause
