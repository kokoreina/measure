# System Architecture

## 1. Tổng quan kiến trúc

Dự án gồm 4 layer chính:

```text
Frontend React
    ↓
Backend NestJS API
    ↓
Prisma ORM
    ↓
PostgreSQL Database

Backend NestJS
    ↓
AI Integration Service
```

## 2. Layer 1 - Frontend React

Frontend chịu trách nhiệm:

- Hiển thị dashboard
- Upload file CSV
- Gọi API backend
- Hiển thị biểu đồ metrics
- Hiển thị AI insights
- Quản lý project

Thư mục đề xuất:

```text
frontend/
├── src/
│   ├── api/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── types/
│   ├── utils/
│   └── App.tsx
```

## 3. Layer 2 - Backend NestJS

Backend chịu trách nhiệm:

- Nhận request từ frontend
- Upload và parse CSV
- Lưu dữ liệu vào PostgreSQL
- Tính toán test metrics
- Gọi AI service
- Trả dữ liệu dashboard cho frontend

Thư mục đề xuất:

```text
backend/
├── src/
│   ├── modules/
│   │   ├── projects/
│   │   ├── uploads/
│   │   ├── metrics/
│   │   ├── dashboard/
│   │   ├── ai-analysis/
│   │   └── auth/
│   ├── prisma/
│   ├── common/
│   └── main.ts
```

## 4. Layer 3 - PostgreSQL Database

Database lưu:

- Projects
- Test cases
- Test executions
- Bugs
- Requirements
- Code coverage
- Calculated metrics
- AI analysis results

## 5. Layer 4 - AI Integration

AI service nhận dữ liệu đã tổng hợp từ backend, sau đó trả về:

- Risk modules
- Weak testing areas
- Suggested test cases
- Summary analysis

Trong giai đoạn đầu, có thể dùng mock AI để demo.

Sau khi hệ thống ổn định, có thể thay mock AI bằng OpenAI API.

## 6. Data Flow

```text
User upload CSV
    ↓
Frontend sends file to Backend
    ↓
Backend parses CSV
    ↓
Backend validates data
    ↓
Backend saves data to PostgreSQL
    ↓
Backend calculates metrics
    ↓
Backend calls AI Analysis Service
    ↓
Frontend displays dashboard
```

## 7. Nguyên tắc thiết kế

- Project là trung tâm của hệ thống.
- Mỗi dữ liệu test đều gắn với một project.
- Metrics nên được tính lại sau mỗi lần upload dữ liệu mới.
- AI analysis nên chạy sau khi metrics đã có.
- Dashboard chỉ lấy dữ liệu đã được tính toán, không tự tính quá nhiều ở frontend.
