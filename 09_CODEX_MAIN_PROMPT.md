# Main Prompt for CodeX / Codex Agent

Bạn là một senior full-stack developer. Hãy code dự án theo tài liệu sau.

## Project

P8 - AI-based Test Metrics Dashboard for Software Quality Assessment

## Tech Stack

Frontend:

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Axios

Backend:

- NestJS
- TypeScript
- Prisma
- PostgreSQL

AI:

- Mock AI service first
- Optional OpenAI integration later

## Important Rules

1. Không code tất cả trong một file.
2. Chia module rõ ràng.
3. Backend phải theo cấu trúc NestJS chuẩn.
4. Frontend phải component-based.
5. Database dùng Prisma.
6. Tạo sample CSV để test.
7. Tạo README hướng dẫn chạy.
8. Nếu thiếu thông tin thì tự chọn giải pháp đơn giản, dễ chạy nhất.
9. Ưu tiên chạy được demo trước, sau đó mới tối ưu.
10. Không bỏ qua phần AI analysis, nhưng giai đoạn đầu dùng mock AI.

## Required Features

### Project Management

- Create project
- List projects
- View project detail
- Delete project

### Upload CSV

Allow uploading:

- requirements.csv
- test_cases.csv
- test_executions.csv
- bugs.csv
- code_coverage.csv

### Metrics

Calculate:

- Test Case Execution Rate
- Test Pass Ratio
- Test Fail Ratio
- Defect Detection Percentage
- Defect Leakage Rate
- Requirement Coverage
- Code Coverage
- Test Case Coverage

### Dashboard

Display:

- Metric cards
- Pass / fail chart
- Defect trend chart
- Coverage chart
- AI summary
- Risk areas
- Suggested test cases

### AI Analysis

Mock AI should:

- Detect low coverage modules
- Detect high failed test modules
- Detect modules with many bugs
- Suggest additional test cases

## Output

Please implement the full project with this structure:

```text
p8-ai-test-metrics-dashboard/
├── frontend/
├── backend/
├── sample-data/
├── docs/
└── README.md
```

Start by creating the project structure, then implement backend, database, frontend, and sample data.
