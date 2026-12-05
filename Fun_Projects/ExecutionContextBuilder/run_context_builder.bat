@echo off
echo ====================================
echo    Execution Context Builder
echo ====================================
echo.

if "%1"=="detailed" (
    echo Running detailed system analysis...
    powershell.exe -ExecutionPolicy Bypass -File "Get-ExecutionContext.ps1" -Detailed
) else if "%1"=="quick" (
    echo Running quick system analysis...
    powershell.exe -ExecutionPolicy Bypass -File "Get-ExecutionContext.ps1"
) else (
    echo Usage: %0 [quick^|detailed]
    echo.
    echo Examples:
    echo   %0 quick     - Basic system information
    echo   %0 detailed  - Comprehensive system information
    echo.
    echo Or run the PowerShell script directly:
    echo   powershell.exe -ExecutionPolicy Bypass -File "Get-ExecutionContext.ps1" [options]
    pause
    exit /b 1
)

echo.
echo Done! Check the generated JSON file.
pause
