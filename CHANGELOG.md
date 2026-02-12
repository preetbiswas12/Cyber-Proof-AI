# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-02-12

### Added

- Initial production release
- **Backend:**
  - Fastify REST API with TypeScript
  - Prisma ORM with PostgreSQL
  - Google Gemini AI integration via LangChain.js
  - Sensor data aggregation and analysis
  - SMS webhook integration
  - Comprehensive error handling and logging
  - JWT-ready authentication structure
  - Docker containerization

- **Mobile App:**
  - React Native + Expo setup
  - Bottom tab navigation (Locations, Sensors, About)
  - Real-time sensor monitoring (accelerometer, gyroscope)
  - Location tracking with GPS
  - Zustand state management
  - Production-grade UI components
  - Error boundaries and loading states
  - API client with interceptors

- **Infrastructure:**
  - Docker Compose setup (PostgreSQL, Backend, PgAdmin)
  - Setup scripts (Windows & Unix)
  - ESLint + Prettier configuration
  - Database migrations with Prisma
  - Sample data seeding

### Security

- Helmet.js for HTTP security headers
- CORS configured
- Input validation with Zod
- Non-root Docker user
- Environment variable management

### Documentation

- Comprehensive README
- API documentation
- Database schema documentation
- Contributing guidelines

### Known Limitations

- SMS integration requires third-party SMS gateway
- Expo development build needed for advanced sensors
- Gemini API requires valid key
