@echo off
REM Civic Proof AI - Windows Setup Script

echo.
echo ============================================
echo  Civic Proof AI - Setup Script (Windows)
echo ============================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed
    exit /b 1
)

REM Check Docker
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Docker is not installed
    exit /b 1
)

setlocal enabledelayedexpansion

REM Setup Backend
echo Setting up Backend...
cd backend

if not exist .env (
    copy .env.example .env
    echo Created .env file - please update GEMINI_API_KEY
)

call npm install
echo Backend installed.
echo.

REM Setup Mobile App
cd ..\mobile-app

echo Setting up Mobile App...

if not exist .env (
    copy .env.example .env
    echo Created .env file - Update API_URL if needed
)

call npm install
echo Mobile App installed.
echo.

cd ..

REM Docker setup
echo Starting Docker services...
docker-compose up -d

echo.
echo Waiting for database to start...
timeout /t 5 /nobreak

echo Setting up Database...
docker exec civic_proof_backend npx prisma db push
docker exec civic_proof_backend npm run db:seed

echo.
echo ============================================
echo  Setup Complete!
echo ============================================
echo.
echo Backend API: http://localhost:3000
echo Database: postgresql://postgres:postgres@localhost:5432/civic_proof
echo PgAdmin: http://localhost:5050
echo.
echo Next steps:
echo 1. Update backend\.env with your GEMINI_API_KEY
echo 2. Start backend: cd backend && npm run dev
echo 3. Start mobile: cd mobile-app && npm start
echo.

pause
