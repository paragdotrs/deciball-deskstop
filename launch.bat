@echo off
echo.
echo ╔══════════════════════════════════════╗
echo ║          🎵 DECIBALL DESKTOP         ║
echo ║         Music Together App           ║
echo ╚══════════════════════════════════════╝
echo.
echo 🚀 Starting Deciball Desktop...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    echo.
)

echo 🎶 Launching Deciball...
npm run dev

pause
