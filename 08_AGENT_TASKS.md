# AI Agent Task Plan

File này dùng để giao việc cho CodeX / Codex / AI Agent.

## Phase 1 - Project Setup

### Task 1.1 - Create monorepo structure

Tạo cấu trúc:

```text
p8-ai-test-metrics-dashboard/
├── frontend/
├── backend/
├── sample-data/
├── docs/
└── README.md
```

### Task 1.2 - Setup frontend

Trong thư mục frontend:

- Tạo React app bằng Vite
- Cài TypeScript
- Cài Tailwind CSS
- Cài Axios
- Cài React Router DOM
- Cài Recharts

### Task 1.3 - Setup backend

Trong thư mục backend:

- Tạo NestJS project
- Cài Prisma
- Cài PostgreSQL driver
- Cài CSV parser
- Cài Multer
- Cấu hình env

### Task 1.4 - Setup database

- Tạo Prisma schema
- Tạo migration
- Tạo seed data
- Kết nối PostgreSQL

## Phase 2 - Backend Core

### Task 2.1 - Prisma module

Tạo PrismaService và PrismaModule.

### Task 2.2 - Projects module

Tạo:

- Project entity logic
- DTO
- Controller
- Service
- CRUD API

### Task 2.3 - Upload module

Tạo API upload CSV cho:

- requirements
- test cases
- test executions
- bugs
- code coverage

### Task 2.4 - CSV validation

Validate CSV header trước khi lưu.

### Task 2.5 - Metrics module

Tạo MetricsService để tính:

- Test Case Execution Rate
- Pass Rate
- Fail Rate
- DDP
- Defect Leakage Rate
- Requirement Coverage
- Code Coverage
- Test Case Coverage

### Task 2.6 - Dashboard module

Tạo API trả dashboard data tổng hợp.

### Task 2.7 - AI Analysis module

Tạo mock AI service trước.

## Phase 3 - Frontend Core

### Task 3.1 - Create routes

Tạo các route:

- `/projects`
- `/projects/:id`
- `/projects/:id/upload`
- `/projects/:id/dashboard`

### Task 3.2 - Project pages

Tạo trang:

- ProjectListPage
- ProjectDetailPage

### Task 3.3 - Upload page

Tạo UI upload 5 file CSV.

### Task 3.4 - Dashboard page

Tạo dashboard gồm:

- Metric cards
- Pass fail chart
- Defect trend chart
- Coverage chart
- AI summary
- Risk areas
- Suggested test cases

## Phase 4 - Integration

### Task 4.1 - Connect frontend to backend

Tạo API client bằng Axios.

### Task 4.2 - Test upload flow

Upload sample CSV và kiểm tra database.

### Task 4.3 - Test metrics calculation

So sánh metrics frontend hiển thị với dữ liệu backend.

### Task 4.4 - Test AI analysis

Chạy mock AI và hiển thị kết quả.

## Phase 5 - Polish

### Task 5.1 - UI improvements

- Responsive layout
- Loading state
- Error state
- Empty state

### Task 5.2 - README

Viết hướng dẫn chạy:

- Cài dependencies
- Tạo database
- Chạy migration
- Chạy backend
- Chạy frontend

### Task 5.3 - Demo data

Tạo sample-data đầy đủ để giảng viên test nhanh.

## Final Requirement

Sau khi hoàn thành, người dùng chỉ cần chạy:

```bash
cd backend
npm install
npx prisma migrate dev
npm run start:dev
```

và:

```bash
cd frontend
npm install
npm run dev
```

Sau đó mở frontend để upload CSV và xem dashboard.
