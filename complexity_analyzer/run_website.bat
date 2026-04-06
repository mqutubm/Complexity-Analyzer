@echo off
setlocal

set "ROOT_DIR=%~dp0.."
cd /d "%ROOT_DIR%"

set "VENV_DIR=.venv"
set "PYTHON_CMD=python"

where py >nul 2>&1
if %errorlevel%==0 set "PYTHON_CMD=py"

if not exist "%VENV_DIR%\Scripts\python.exe" (
  echo [1/4] Creating virtual environment...
  %PYTHON_CMD% -m venv "%VENV_DIR%"
  if errorlevel 1 (
    echo Failed to create virtual environment.
    pause
    exit /b 1
  )
)

echo [2/4] Activating virtual environment...
call "%VENV_DIR%\Scripts\activate.bat"
if errorlevel 1 (
  echo Failed to activate virtual environment.
  pause
  exit /b 1
)

echo [3/4] Installing/updating dependencies...
python -m pip install -r complexity_analyzer\requirements.txt >nul
if errorlevel 1 (
  echo Failed to install dependencies.
  pause
  exit /b 1
)

echo [4/4] Starting website...
start "" "http://127.0.0.1:5000"
python app.py

echo.
echo Website server stopped.
pause

