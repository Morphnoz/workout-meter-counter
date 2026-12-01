@echo off
title Bike Meter Counter
rem Double-click to start the meter counter. Close this window (or press Ctrl+C) to stop it.
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org and try again.
  pause
  exit /b 1
)

rem "node -v" prints e.g. v24.19.0; take the major version
for /f "tokens=1 delims=v." %%v in ('node -v') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 18 (
  echo Node.js 18 or newer is required, but this computer has:
  node -v
  echo Install the current LTS version from https://nodejs.org and try again.
  pause
  exit /b 1
)

rem Open the browser once the server has had a moment to start
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul && start http://localhost:3000"

echo Starting the meter counter...
echo Close this window to stop it.
echo.
node server.js

rem Only reached if the server stops on its own, e.g. port 3000 is already in use
echo.
echo The server stopped. If it says EADDRINUSE, the counter is already running in another window.
pause
