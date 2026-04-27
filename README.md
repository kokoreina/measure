# Dashboard chỉ số kiểm thử P8 có hỗ trợ AI

Ứng dụng hỗ trợ đánh giá chất lượng kiểm thử phần mềm. Hệ thống nhập dữ liệu kiểm thử từ CSV, tính các chỉ số chất lượng, hiển thị biểu đồ dashboard và chạy phân tích AI theo luật để chỉ ra khu vực rủi ro cùng các ca kiểm thử gợi ý.

## Công nghệ

- Giao diện: React, TypeScript, Vite, React Router, Axios, Recharts
- Máy chủ: NestJS, TypeScript, Prisma, PostgreSQL
- AI: dịch vụ phân tích theo luật, có thể mở rộng OpenAI sau

## Cấu trúc dự án

```text
frontend/     Giao diện dashboard React
backend/      API NestJS, Prisma, PostgreSQL
sample-data/  Tệp CSV mẫu để tải lên thử
docs/         Tài liệu hỗ trợ
```

## Yêu cầu môi trường

- Node.js 22+
- npm 10+
- PostgreSQL 15+ chạy local

## Cài đặt máy chủ

Tạo `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/p8_dashboard?schema=public"
FRONTEND_ORIGIN="http://localhost:5173"
JWT_SECRET="change-this-for-real-use"
JWT_EXPIRES_IN_SECONDS="86400"
AI_MODE="mock"
OPENAI_API_KEY=""
ADMIN_EMAIL="admin@p8.local"
ADMIN_FULL_NAME="Quản trị hệ thống"
ADMIN_PASSWORD="change-me"
```

Tạo cơ sở dữ liệu nếu cần:

```sql
CREATE DATABASE p8_dashboard;
```

Chạy máy chủ:

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:seed
npm run start:dev
```

Máy chủ chạy tại `http://localhost:3000`.

Kiểm tra sức khỏe hệ thống:

```bash
curl http://localhost:3000/health
```

## Cài đặt giao diện

Tạo `frontend/.env` nếu cần đổi URL máy chủ:

```env
VITE_API_BASE_URL="http://localhost:3000"
```

Chạy giao diện:

```bash
cd frontend
npm install
npm run dev
```

Giao diện chạy tại `http://localhost:5173`.

## Tài khoản demo

- Có thể đăng ký tài khoản người dùng thường từ giao diện hoặc đăng nhập bằng tài khoản có sẵn.
- Tài khoản quản trị được seed:
  - Email: `admin@p8.local`
  - Mật khẩu: `change-me`

## Luồng demo

1. Chạy máy chủ và giao diện.
2. Mở `http://localhost:5173`.
3. Đăng ký hoặc đăng nhập.
4. Tạo dự án mẫu từ thanh trên cùng nếu chưa có dự án.
5. Tải các tệp CSV trong `sample-data/` theo thứ tự:
   - `test_cases.csv`
   - `test_executions.csv`
   - `bugs.csv`
   - `code_coverage.csv`
6. Mở trang Tổng quan để xem chỉ số và biểu đồ.
7. Mở Phân tích AI và bấm `Chạy phân tích AI`.
8. Đăng nhập bằng tài khoản quản trị để mở Quản lý người dùng.

## API chính

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /projects`
- `POST /projects`
- `POST /uploads/:projectId/test-cases`
- `POST /uploads/:projectId/test-executions`
- `POST /uploads/:projectId/bugs`
- `POST /uploads/:projectId/code-coverage`
- `POST /metrics/:projectId/calculate`
- `GET /metrics/:projectId/latest`
- `GET /dashboard/:projectId`
- `POST /ai-analysis/:projectId/run`
- `GET /ai-analysis/:projectId/latest`
- `GET /users` chỉ dành cho quản trị viên
- `GET /users/:id` chỉ dành cho quản trị viên
- `DELETE /users/:id` chỉ dành cho quản trị viên

## Kiểm thử

Máy chủ:

```bash
cd backend
npm run build
npm run lint
npx jest --runInBand
npx jest --config ./test/jest-e2e.json --runInBand
```

Giao diện:

```bash
cd frontend
npm run lint
npm run build
```

Checklist kiểm thử thủ công nằm trong `MANUAL_TESTING_CHECKLIST.md`.

## Ghi chú xử lý lỗi

- CSV không hợp lệ trả về `400`.
- CSV trống trả về lỗi rõ ràng.
- Dòng thiếu dữ liệu sẽ được trả về dưới dạng cảnh báo khi có thể.
- Token không hợp lệ trả về `401`.
- Vai trò không đủ quyền trả về `403`.
- Phép chia cho 0 trong phần tính chỉ số trả về `0` thay vì làm ứng dụng lỗi.
