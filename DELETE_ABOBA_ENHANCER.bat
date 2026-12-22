@echo off
setlocal
title Delete ABOBA ENHANCER
echo ============================================
echo   DELETE ABOBA ENHANCER
echo ============================================
echo.
echo This will delete the ABOBA ENHANCER app folder,
echo its saved settings, and desktop/Start Menu shortcuts.
echo.
set /p CONFIRM="Type DELETE to continue: "
if /I not "%CONFIRM%"=="DELETE" (
  echo Cancelled.
  pause
  exit /b 0
)
set "APPDIR=%~dp0"
taskkill /F /IM "ABOBA ENHANCER.exe" >nul 2>&1
taskkill /F /IM "ABOBA-ENHANCER-Setup.exe" >nul 2>&1
set "USERDATA=%LOCALAPPDATA%\aboba-enhancer"
if exist "%USERDATA%" rmdir /S /Q "%USERDATA%"
set "DESKTOP=%USERPROFILE%\Desktop"
del /F /Q "%DESKTOP%\ABOBA ENHANCER.lnk" >nul 2>&1
del /F /Q "%DESKTOP%\ABOBA-ENHANCER.lnk" >nul 2>&1
set "STARTMENU=%APPDATA%\Microsoft\Windows\Start Menu\Programs"
del /F /Q "%STARTMENU%\ABOBA ENHANCER.lnk" >nul 2>&1
echo.
echo Data and shortcuts removed.
echo Now deleting this folder: %APPDIR%
echo (If deletion fails, close any open ABOBA window and delete the folder manually.)
timeout /t 2 /nobreak >nul
endlocal
cd /d "%~dp0.."
rmdir /S /Q "%~dp0" 2>nul
if exist "%~dp0" (
  echo Could not remove folder automatically - please delete it manually.
  pause
)
