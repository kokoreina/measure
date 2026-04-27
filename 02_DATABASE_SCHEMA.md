# Database Design with PostgreSQL and Prisma

## 1. Các bảng chính

Database cần các bảng chính sau:

- User
- Project
- Requirement
- TestCase
- TestExecution
- Bug
- CodeCoverage
- MetricResult
- AiAnalysisResult

## 2. Prisma schema đề xuất

```prisma
model User {
  id        String    @id @default(uuid())
  email     String    @unique
  fullName  String
  password  String?
  role      UserRole  @default(USER)
  projects  Project[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

enum UserRole {
  ADMIN
  USER
}

model Project {
  id          String   @id @default(uuid())
  name        String
  description String?
  ownerId     String?
  owner       User?    @relation(fields: [ownerId], references: [id])

  requirements      Requirement[]
  testCases         TestCase[]
  testExecutions    TestExecution[]
  bugs              Bug[]
  codeCoverages     CodeCoverage[]
  metricResults     MetricResult[]
  aiAnalysisResults AiAnalysisResult[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Requirement {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  requirementCode String
  title       String
  description String?
  priority    String?
  moduleName  String?
  createdAt   DateTime @default(now())
}

model TestCase {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  testCaseCode String
  title       String
  moduleName  String?
  requirementCode String?
  priority    String?
  status      String?
  createdAt   DateTime @default(now())
}

model TestExecution {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  testCaseCode String
  executionDate DateTime?
  result      String
  executedBy  String?
  moduleName  String?
  createdAt   DateTime @default(now())
}

model Bug {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  bugCode     String
  title       String
  moduleName  String?
  severity    String?
  status      String?
  foundPhase  String?
  escapedToProduction Boolean @default(false)
  createdAt   DateTime @default(now())
}

model CodeCoverage {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  moduleName  String
  statementCoverage Float?
  branchCoverage    Float?
  functionCoverage  Float?
  lineCoverage      Float?
  createdAt   DateTime @default(now())
}

model MetricResult {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  testCaseExecutionRate Float?
  testPassRate          Float?
  testFailRate          Float?
  defectDetectionPercentage Float?
  defectLeakageRate     Float?
  requirementCoverage   Float?
  codeCoverage          Float?
  testCaseCoverage      Float?

  createdAt DateTime @default(now())
}

model AiAnalysisResult {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])

  summary     String?
  riskAreas   Json?
  weakTestAreas Json?
  suggestedTestCases Json?

  createdAt DateTime @default(now())
}
```

## 3. Ý nghĩa các bảng

### Project

Lưu thông tin dự án phần mềm cần đánh giá chất lượng kiểm thử.

### Requirement

Lưu danh sách yêu cầu phần mềm.

### TestCase

Lưu danh sách test case.

### TestExecution

Lưu kết quả chạy test case.

### Bug

Lưu danh sách lỗi phát hiện được.

### CodeCoverage

Lưu dữ liệu coverage theo từng module.

### MetricResult

Lưu kết quả tính toán các chỉ số kiểm thử.

### AiAnalysisResult

Lưu kết quả phân tích từ AI.

## 4. Lưu ý cho AI Agent

- Tất cả dữ liệu test phải gắn với projectId.
- Không hard-code project.
- Khi upload dữ liệu mới, nên cho phép xóa dữ liệu cũ hoặc append dữ liệu mới.
- Các chỉ số dạng phần trăm nên lưu bằng Float.
