@echo off
title VMAKE AI ENHANCER
setlocal enabledelayedexpansion
echo ==========================================
echo   VMAKE AI ENHANCER (Local FFmpeg)
echo ==========================================
echo.
set /p INPUT=Drag/drop or paste input video path: 
set INPUT=%INPUT:"=%
if not exist "%INPUT%" (echo File not found.& pause & exit /b 1)
set /p SCALE=Upscale (1/2/4) [2]: 
if "%SCALE%"=="" set SCALE=2
set OUTPUT=%INPUT%_VMAKE_ENHANCED.mp4
echo.
echo Enhancing... Output: %OUTPUT%
echo.
ffmpeg -y -i "%INPUT%" -vf "scale=iw*%SCALE%:ih*%SCALE%:flags=lanczos,hqdn3d=1.5:1.2:6:4,unsharp=lx=5:ly=5:la=0.8:cx=3:cy=3:ca=0.2,cas=0.5,eq=contrast=1.03:saturation=1.04" -map 0:v:0 -map 0:a? -c:v libx264 -preset medium -crf 18 -c:a copy -movflags +faststart "%OUTPUT%"
if errorlevel 1 (echo. & echo Enhancement failed. Make sure ffmpeg is installed. & pause & exit /b 1)
echo.
echo Done: %OUTPUT%
pause
