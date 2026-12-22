@echo off
setlocal
 title ABOBA ENHANCER - One-click installer
set "SCRIPT=%~dp0INSTALL-ABOBA-ONE-CLICK.ps1"
if not exist "%SCRIPT%" (
  echo Installer file is missing: INSTALL-ABOBA-ONE-CLICK.ps1
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%"
if errorlevel 1 pause
