@echo off
setlocal
cd /d "%~dp0"
echo ======================================
echo       ABOBA ENHANCER - SETUP BUILDER
echo ======================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required to build the installer.
  echo Download it from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
echo Installing app dependencies...
call npm install
if errorlevel 1 goto failed
echo.
echo Building Windows installer...
call npm run dist
if errorlevel 1 goto failed
echo.
echo SUCCESS! Your installer is in the release folder.
explorer "%~dp0release"
pause
exit /b 0
:failed
echo.
echo Build failed. Check the error messages above.
pause
exit /b 1
