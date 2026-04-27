# Backend Requirements - NestJS

## 1. Mục tiêu backend

Backend NestJS chịu trách nhiệm:

- Quản lý project
- Nhận file CSV từ frontend
- Parse dữ liệu CSV
- Lưu dữ liệu vào PostgreSQL qua Prisma
- Tính toán metrics
- Gọi AI analysis service
- Cung cấp API cho dashboard

## 2. Module cần tạo

```text
src/modules/
├── projects/
├── uploads/
├── metrics/
├── dashboard/
├── ai-analysis/
└── auth/
```

## 3. API Projects

### Create project

```http
POST /projects
```

Body:

```json
{
  "name": "E-commerce Testing Project",
  "description": "Dashboard for testing quality assessment"
}
```

### Get all projects

```http
GET /projects
```

### Get project detail

```http
GET /projects/:id
```

### Delete project

```http
DELETE /projects/:id
```

## 4. API Upload

### Upload test cases

```http
POST /uploads/:projectId/test-cases
```

### Upload test executions

```http
POST /uploads/:projectId/test-executions
```

### Upload bugs

```http
POST /uploads/:projectId/bugs
```

### Upload requirements

```http
POST /uploads/:projectId/requirements
```

### Upload code coverage

```http
POST /uploads/:projectId/code-coverage
```

Tất cả API upload dùng form-data:

```text
file: data.csv
```

## 5. API Metrics

### Calculate metrics

```http
POST /metrics/:projectId/calculate
```

### Get latest metrics

```http
GET /metrics/:projectId/latest
```

## 6. API Dashboard

### Get dashboard data

```http
GET /dashboard/:projectId
```

Response:

```json
{
  "project": {},
  "metrics": {},
  "charts": {
    "passFailRatio": [],
    "defectTrend": [],
    "coverageByModule": []
  },
  "aiAnalysis": {}
}
```

## 7. API AI Analysis

### Run AI analysis

```http
POST /ai-analysis/:projectId/run
```

### Get latest AI analysis

```http
GET /ai-analysis/:projectId/latest
```

## 8. Backend coding rules for AI Agent

- Dùng DTO cho request body.
- Dùng service để xử lý business logic.
- Controller chỉ nhận request và gọi service.
- Không viết logic tính toán phức tạp trong controller.
- PrismaService đặt trong module riêng.
- Upload CSV nên validate header trước khi lưu.
- Sau khi upload xong, gọi metrics service để tính lại chỉ số.
- AI service có thể dùng mock trước.
