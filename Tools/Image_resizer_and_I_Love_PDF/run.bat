@echo off
echo.
echo ╔══════════════════════════════════════╗
echo ║       DocTools - Local Setup         ║
echo ╚══════════════════════════════════════╝
echo.

where python >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ❌ Python not found. Download from https://python.org
    pause
    exit /b
)

echo ✅ Python found
echo.

if not exist venv (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo 📥 Installing dependencies...
pip install -r requirements.txt --quiet

if not exist static\uploads mkdir static\uploads
if not exist static\output mkdir static\output

echo.
echo ✅ Setup complete!
echo.
echo 🚀 Starting DocTools at http://localhost:5000
echo    Press Ctrl+C to stop
echo.
python app.py
pause
