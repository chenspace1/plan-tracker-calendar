@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动计划追踪月历...
call npm start
pause
