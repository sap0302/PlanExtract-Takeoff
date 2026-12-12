@echo off
:: Always run from the folder where this bat file lives
cd /d "%~dp0"

echo ============================================
echo   PlanExtract Pro - Desktop Installation
echo ============================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Node.js is not installed.
    echo Please download and install Node.js from https://nodejs.org
    echo Choose the LTS version ^(recommended^).
    echo.
    echo After installing Node.js, run this installer again.
    pause
    exit /b 1
)

:: Generate .env file with fresh secrets
echo [2/5] Generating configuration...
node scripts\create-env.mjs
echo.

:: Fix Prisma junction point issue on Windows
set PRISMA_ENGINES_MIRROR=https://binaries.prisma.sh
if exist "node_modules\.prisma" (
    echo    Cleaning stale Prisma cache...
    rmdir /s /q "node_modules\.prisma" 2>nul
)
if exist "src\generated" (
    rmdir /s /q "src\generated" 2>nul
)

:: Install dependencies
echo [3/5] Installing dependencies... ^(this may take a few minutes^)
call npm install --ignore-scripts
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to install dependencies.
    pause
    exit /b 1
)

:: Generate Prisma client separately (avoids junction point conflicts)
echo    Generating Prisma client...
call npx prisma generate
echo.

:: Set up database
echo [4/5] Setting up database...
call npx prisma db push
if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to set up database.
    pause
    exit /b 1
)
echo.

:: Build production version
echo [5/6] Building production version... ^(this takes 1-2 minutes^)
call npm run build
if %ERRORLEVEL% neq 0 (
    echo WARNING: Production build failed. The app will run in development mode.
    echo.
)
echo.

:: Create admin account
echo [6/6] Creating admin account...
echo.
set /p ADMIN_NAME="Enter admin name (e.g. John Smith): "
set /p ADMIN_EMAIL="Enter admin email: "
set /p ADMIN_PASS="Enter admin password (min 8 characters): "

node scripts\create-admin.mjs

echo.
echo ============================================
echo   Installation Complete!
echo ============================================
echo.
echo To start PlanExtract Pro:
echo   1. Double-click "start.bat"
echo   2. Open http://localhost:3000 in your browser
echo   3. Log in with your admin credentials
echo.
pause
