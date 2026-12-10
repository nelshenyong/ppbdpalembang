@echo off
title PPBD Website - Local Preview
cd /d "%~dp0"
echo.
echo ==========================================
echo       PPBD PALEMBANG - LOCAL PREVIEW
echo ==========================================
echo.
echo Website akan dibuka di:
echo http://localhost:8000/home/
echo.
echo Biarkan jendela ini tetap terbuka selama preview.
echo Tekan CTRL+C untuk menghentikan server.
echo.
start "" http://localhost:8000/home/
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8000
) else (
  python -m http.server 8000
)
pause
