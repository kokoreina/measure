# P8 - AI-based Test Metrics Dashboard for Software Quality Assessment

## 1. Mục tiêu dự án

Xây dựng một hệ thống dashboard giúp đánh giá chất lượng kiểm thử phần mềm dựa trên các chỉ số kiểm thử và phân tích hỗ trợ bởi AI.

Hệ thống cho phép người dùng upload hoặc nhập dữ liệu từ:

- Test case repositories
- Test execution reports
- Bug tracking systems như JIRA hoặc GitHub Issues
- Code repository
- Requirement list hoặc requirement mapping

Sau đó hệ thống tính toán các chỉ số kiểm thử, hiển thị dashboard trực quan và sử dụng AI để phân tích rủi ro, phát hiện vùng test chưa đủ và gợi ý thêm test case.

## 2. Công nghệ sử dụng

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Axios
- React Router DOM

### Backend

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Multer hoặc file upload module
- JWT Authentication nếu có đăng nhập

### Database

- PostgreSQL
- Prisma schema

### AI Integration

- AI service layer trong NestJS
- Có thể dùng OpenAI API hoặc mock AI trước
- AI phân tích dữ liệu test metrics, bug history, module risk

## 3. Các nhóm chức năng chính

### User / Project Management

- Tạo project kiểm thử
- Xem danh sách project
- Xem chi tiết project
- Upload dữ liệu test cho từng project

### Data Input

- Upload file test cases CSV
- Upload file test execution report CSV
- Upload file bugs CSV
- Upload file requirements CSV
- Upload file code coverage CSV

### Metrics Calculation

- Test Case Execution Rate
- Test Pass / Fail Ratio
- Defect Detection Percentage
- Defect Leakage Rate
- Requirement Coverage
- Code Coverage
- Test Case Coverage

### Dashboard

- Tổng quan chất lượng kiểm thử
- Biểu đồ pass / fail
- Biểu đồ defect trend
- Biểu đồ coverage
- Danh sách risk areas
- Danh sách suggested test cases

### AI Analysis

- Phát hiện module test chưa đủ
- Dự đoán module dễ fail
- Gợi ý test case mới
- Tóm tắt tình trạng testing của project

## 4. Output cuối cùng

Dashboard tương tác hiển thị:

- Testing effectiveness
- Coverage metrics
- Defect detection trends
- Risk areas in the system
- AI insights
- Suggested additional test cases

## 5. Nguyên tắc code cho AI Agent

AI agent cần tuân thủ:

- Code theo từng module rõ ràng
- Không code tất cả trong một file
- Tách frontend, backend, database, AI service
- Backend dùng NestJS module structure
- Database dùng Prisma schema
- Frontend dùng component-based structure
- API response phải nhất quán
- Có seed data để demo
- Có file CSV mẫu để test
