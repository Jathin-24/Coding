@echo off
title WhisperFlow Installer
color 0A

echo ================================================
echo    WhisperFlow - Voice Dictation Installer
echo ================================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found!
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo [1/3] Installing dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt

echo.
echo [2/3] Setting up WhisperFlow...
python whisperflow.py --setup

echo.
echo [3/3] Creating desktop shortcut...
echo Set oWS = WScript.CreateObject("WScript.Shell") > CreateShortcut.vbs
echo sLinkFile = "%USERPROFILE%\Desktop\WhisperFlow.lnk" >> CreateShortcut.vbs
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> CreateShortcut.vbs
echo oLink.TargetPath = "%CD%\run.bat" >> CreateShortcut.vbs
echo oLink.WorkingDirectory = "%CD%" >> CreateShortcut.vbs
echo oLink.Description = "WhisperFlow Voice Dictation" >> CreateShortcut.vbs
echo oLink.Save >> CreateShortcut.vbs
cscript CreateShortcut.vbs
del CreateShortcut.vbs

echo.
echo ================================================
echo    ✅ Installation Complete!
echo ================================================
echo.
echo Next Steps:
echo 1. Download whisper.cpp from GitHub
echo 2. Download a model (ggml-base.bin recommended)
echo 3. Configure paths in Settings
echo.
echo Desktop shortcut created! Double-click to start.
echo.
pause