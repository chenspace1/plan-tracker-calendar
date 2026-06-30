@echo off
chcp 65001 >nul
echo ================================
echo   计划追踪月历 — 安装依赖
echo ================================
echo.
echo 正在安装 Electron 和 Chart.js...
echo 这可能需要几分钟，请耐心等待。
echo.

cd /d "%~dp0"
call npm install

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================
    echo   安装成功！正在启动程序...
    echo ================================
    call npm start
) else (
    echo.
    echo ================================
    echo   安装失败，请检查：
    echo   1. 是否已安装 Node.js
    echo   2. 网络连接是否正常
    echo ================================
    pause
)
