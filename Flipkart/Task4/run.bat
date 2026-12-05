@echo off
echo Setting up environment...
REM Optional: Activate venv if needed
REM call venv\Scripts\activate

echo Installing Requirements...
pip install -r requirements.txt

echo.
echo ===================================================
echo   Flipkart Task 4 - Fleet Optimization System
echo ===================================================
echo.
echo 1. Train Models
echo 2. Run Dashboard
echo 3. Exit
echo.

set /p choice="Enter choice (1/2/3): "

if "%choice%"=="1" (
    python main.py train
    pause
) else if "%choice%"=="2" (
    streamlit run dashboard/app.py
) else (
    exit
)
