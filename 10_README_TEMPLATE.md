# P8 AI-based Test Metrics Dashboard

## 1. Introduction

This project is an AI-based dashboard for software testing quality assessment.

It calculates testing effectiveness metrics, coverage metrics, defect trends, and uses AI-assisted analysis to detect risk areas and suggest additional test cases.

## 2. Tech Stack

Frontend:

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts

Backend:

- NestJS
- Prisma
- PostgreSQL

AI:

- Mock AI service
- Optional OpenAI integration

## 3. Project Structure

```text
p8-ai-test-metrics-dashboard/
├── frontend/
├── backend/
├── sample-data/
├── docs/
└── README.md
```

## 4. Setup Database

Create PostgreSQL database:

```sql
CREATE DATABASE p8_test_metrics;
```

Create `.env` in backend:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/p8_test_metrics?schema=public"
AI_MODE="mock"
OPENAI_API_KEY=""
```

## 5. Run Backend

```bash
cd backend
npm install
npx prisma migrate dev
npx prisma generate
npm run start:dev
```

Backend runs at:

```text
http://localhost:3000
```

## 6. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 7. Sample CSV Upload Order

Upload files in this order:

1. requirements.csv
2. test_cases.csv
3. test_executions.csv
4. bugs.csv
5. code_coverage.csv

Then click calculate metrics or open dashboard.

## 8. Main Features

- Project management
- CSV upload
- Metrics calculation
- Interactive dashboard
- AI risk analysis
- Suggested test cases

## 9. Demo Scenario

Use sample data in `sample-data/`.

Expected result:

- Checkout and Payment modules should show higher risk.
- Code coverage below 60% should be highlighted.
- AI should suggest extra test cases for high-risk modules.
