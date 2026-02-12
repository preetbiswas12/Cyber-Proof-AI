# Civic Proof AI - Production Grade Backend & Mobile App

A full-stack TypeScript application for verifying civic infrastructure claims using AI analysis and sensor data.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | React Native (Expo) |
| **Backend** | Node.js + Fastify + TypeScript |
| **Database** | PostgreSQL (via Supabase or local) |
| **AI** | Google Gemini API + LangChain.js |
| **ORM** | Prisma |
| **State Management** | Zustand |
| **Containerization** | Docker & Docker Compose |

## 📋 Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Git
- Google Gemini API Key
- (Optional) Supabase Account

## 🔧 Setup & Installation

### 1. Clone & Install Dependencies

```bash
# Backend
cd backend
npm install

# Mobile App
cd ../mobile-app
npm install
```

### 2. Configure Environment Variables

**Backend** (`.env`):
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/civic_proof"
GEMINI_API_KEY="your-gemini-api-key"
NODE_ENV="development"
LOG_LEVEL="info"
PORT=3000
HOST="0.0.0.0"
CORS_ORIGIN="http://localhost:8081"
```

**Mobile App** (`.env.example` → copy to `.env`):
```
EXPO_PUBLIC_API_URL="http://192.168.1.100:3000"
```

## 🐳 Docker Setup

### Start All Services

```bash
docker-compose up -d
```

This will start:
- **PostgreSQL** on `localhost:5432`
- **Backend API** on `localhost:3000`
- **PgAdmin** on `localhost:5050` (admin/admin)

### Database Migrations

```bash
# Inside backend container
docker exec civic_proof_backend npx prisma db push
docker exec civic_proof_backend npm run db:seed
```

## 📱 Development Workflow

### Backend Development

```bash
cd backend
npm run dev
```

Starts at `http://localhost:3000`

**Available Endpoints:**
- `GET /health` - Health check
- `GET /api/locations` - List all locations
- `GET /api/claims` - List all claims
- `POST /api/signals` - Submit sensor data
- `POST /api/audits/analyze` - AI analysis endpoint
- `POST /api/sms-webhook` - SMS integration

### Mobile App Development

```bash
cd mobile-app
npm start

# Scan QR code with Expo Go app
# Or: npm start -- --android / --ios
```

### Database Management

```bash
# Open Prisma Studio
cd backend
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

## 🧠 AI Analysis Flow

1. Mobile app submits sensor signals and location data
2. Backend aggregates signals for a specific location
3. Gemini AI analyzes the evidence:
   - SMS reports (keypad phones)
   - Android sensor data (vibration, location, acceleration)
   - Frequency and consistency of reports
4. Returns confidence score (0-100%) and reasoning
5. Result stored in audit logs

## 📡 API Examples

### Create Location
```bash
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Water Pump - North District",
    "latitude": 40.7128,
    "longitude": -74.006,
    "type": "water_pump"
  }'
```

### Submit Sensor Signal
```bash
curl -X POST http://localhost:3000/api/signals \
  -H "Content-Type: application/json" \
  -d '{
    "deviceType": "android_expo",
    "signalType": "vibration",
    "payload": {"x": 1.5, "y": 2.3, "z": 0.8},
    "confidence": 0.85,
    "locationId": 1
  }'
```

### Trigger AI Analysis
```bash
curl -X POST http://localhost:3000/api/audits/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "locationId": 1,
    "claimId": 1
  }'
```

## 🏗️ Project Structure

```
civic-proof-ai/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Main server file
│   │   ├── types/
│   │   ├── utils/                # Logger, validators, AI service
│   │   ├── routes/               # API endpoints
│   │   └── services/             # Business logic
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema
│   │   └── seed.ts               # Sample data
│   ├── Dockerfile
│   └── package.json
├── mobile-app/
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── screens/              # App screens
│   │   ├── services/             # API & Sensor services
│   │   ├── store/                # Zustand state
│   │   ├── types/
│   │   └── utils/
│   ├── App.tsx
│   ├── app.json                  # Expo config
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔐 Security Best Practices

- ✅ Environment variables for sensitive data
- ✅ Input validation with Zod
- ✅ Error boundary components
- ✅ Helmet.js for HTTP security headers
- ✅ CORS configuration
- ✅ Non-root user in Docker
- ✅ Health checks for services

## 📊 Database Schema

### Locations
- id, name, latitude, longitude, type, imageUrl
- Relations: Claims, Signals, Audits

### Claims
- id, title, description, status, severity, locationId
- Relations: Location, Signals, Audits

### Signals
- id, deviceType, signalType, payload, confidence, locationId, claimId
- Relations: Location, Claim

### Audits
- id, confidence, reasoning, aiAnalysis, locationId, claimId
- Relations: Location, Claim

## 🚀 Production Deployment

### Supabase Setup
1. Create Supabase project at https://supabase.com
2. Get connection string from Project Settings
3. Update `DATABASE_URL` in backend `.env`

### Cloud Deployment (Render, Railway, etc.)
```bash
# Build image
docker build -t civic-proof-ai ./backend

# Push to container registry
docker tag civic-proof-ai your-registry/civic-proof-ai:1.0.0
docker push your-registry/civic-proof-ai:1.0.0
```

## 🐛 Troubleshooting

### Database Connection Errors
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# View logs
docker logs civic_proof_db
```

### Backend Build Errors
```bash
# Clear cache and rebuild
docker-compose build --no-cache backend
```

### Mobile App Network Issues
- Update `API_URL` to your machine's local IP
- Ensure backend CORS allows your mobile IP
- Check firewall allows port 3000

## 📝 License

MIT

## 🤝 Contributing

Pull requests welcome! Please follow the TypeScript strict mode and include tests.

---

**Built with ❤️ for Civic Proof AI**
