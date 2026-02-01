# AI Doctor Voice Analysis - Backend API

NestJS microservice cho hệ thống phân tích giọng nói bác sĩ với AI.

## Tech Stack

- **NestJS 11** - Framework backend
- **Prisma ORM 7** - Database ORM với driver adapter pattern
- **PostgreSQL** - Database
- **TypeScript 5.7** - Static typing
- **class-validator** - DTO validation

## Prerequisites

- Node.js 20.19.0+
- PostgreSQL 13+
- npm hoặc pnpm

## Installation

```bash
# Install dependencies
npm install

# Generate Prisma Client
npm run prisma:generate
```

## Environment Setup

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Update `DATABASE_URL` trong `.env`:

```
DATABASE_URL="postgresql://user:password@localhost:5432/doctor_voice_dev"
PORT=3000
```

## Database Setup

```bash
# Create database
createdb doctor_voice_dev

# Push Prisma schema to database
npx prisma db push

# (Optional) Open Prisma Studio để xem database
npx prisma studio
```

## Running the App

```bash
# Development mode với auto-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

Server sẽ chạy tại: **http://localhost:3000/api**

## API Documentation

Xem [walkthrough.md](../../../.gemini/antigravity/brain/076f7528-9f06-4920-b373-85fda3fd69ce/walkthrough.md) để biết chi tiết về tất cả endpoints.

### Quick Reference

#### Patient Management

- `GET /api/patients` - Search patients
- `POST /api/patients` - Create patient

#### Session Management

- `POST /api/sessions` - Create examination session
- `GET /api/sessions/recent` - Get recent sessions

#### Transcript Management

- `GET /api/sessions/:id/transcript` - Get transcripts
- `PUT /api/sessions/:sessionId/transcript/:id` - Update segment
- `POST /api/sessions/:id/transcript/finalize` - Finalize transcript

#### Analysis (Mock AI)

- `GET /api/sessions/:id/analysis` - Get analysis
- `POST /api/sessions/:id/analysis/trigger` - Trigger mock AI analysis
- `PUT /api/sessions/:id/analysis/draft` - Update draft

#### Review & Comparison

- `POST /api/sessions/:id/review/compare` - Create comparison record

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Project Structure

```
src/
├── prisma/          # Prisma module & service
├── patient/         # Patient management
├── session/         # Examination sessions
├── transcript/      # Audio transcripts
├── analysis/        # SOAP notes & AI analysis
├── review/          # AI vs Doctor comparison
├── app.module.ts    # Root module
└── main.ts          # Bootstrap
```

## Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema changes to DB
npx prisma db push

# Create migration
npx prisma migrate dev --name <migration-name>

# Open Prisma Studio
npx prisma studio
```

## Development

```bash
# Format code
npm run format

# Lint code
npm run lint

# Build project
npm run build
```

## Notes

### Prisma V7

Dự án sử dụng Prisma ORM v7 với driver adapter pattern. Database connection URL được config qua environment variable và passed vào PrismaClient thông qua `@prisma/adapter-pg` adapter.

### Mock AI Analysis

Endpoint `POST /api/sessions/:id/analysis/trigger` tạo mock SOAP notes và ICD codes cho mục đích demo. Trong production, endpoint này sẽ gọi AI service thực tế.

## License

UNLICENSED
