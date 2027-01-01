@echo off
title Cadenza - Interactive Piano Atelier
cd /d "%~dp0"
if exist "release\win-unpacked\Cadenza.exe" (
  start "" "release\win-unpacked\Cadenza.exe"
  exit /b 0
)
if exist "release\Cadenza-1.0.0-Portable.exe" (
  start "" "release\Cadenza-1.0.0-Portable.exe"
  exit /b 0
)
echo Launching Cadenza Desktop App...
call npm run build && call npx electron .
pause
