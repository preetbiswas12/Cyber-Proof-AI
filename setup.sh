#!/bin/bash
set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Civic Proof AI - Setup Script${NC}\n"

# Check prerequisites
echo -e "${YELLOW}📋 Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Prerequisites OK${NC}\n"

# Setup Backend
echo -e "${YELLOW}⚙️  Setting up Backend...${NC}"
cd backend

if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${YELLOW}Created .env file. Please update GEMINI_API_KEY${NC}"
fi

npm install
echo -e "${GREEN}✅ Backend installed${NC}\n"

# Setup Mobile App
cd ../mobile-app

echo -e "${YELLOW}⚙️  Setting up Mobile App...${NC}"

if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${YELLOW}Update API_URL if needed${NC}"
fi

npm install
echo -e "${GREEN}✅ Mobile App installed${NC}\n"

cd ..

# Docker setup
echo -e "${YELLOW}🐳 Starting Docker services...${NC}"
docker-compose up -d

echo -e "${GREEN}✅ Docker services started${NC}\n"

# Database setup
echo -e "${YELLOW}🗄️  Setting up Database...${NC}"
sleep 5  # Wait for database to start
docker exec civic_proof_backend npx prisma db push
docker exec civic_proof_backend npm run db:seed

echo -e "${GREEN}✅ Database initialized with sample data${NC}\n"

echo -e "${GREEN}═══════════════════════════════════════${NC}"
echo -e "${GREEN}🎉 Setup Complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════${NC}\n"

echo -e "Backend API: ${YELLOW}http://localhost:3000${NC}"
echo -e "Database: ${YELLOW}postgresql://postgres:postgres@localhost:5432/civic_proof${NC}"
echo -e "PgAdmin: ${YELLOW}http://localhost:5050${NC}\n"

echo -e "${YELLOW}Next steps:${NC}"
echo -e "1. Update ${YELLOW}backend/.env${NC} with your GEMINI_API_KEY"
echo -e "2. Start backend: ${YELLOW}cd backend && npm run dev${NC}"
echo -e "3. Start mobile app: ${YELLOW}cd mobile-app && npm start${NC}\n"
