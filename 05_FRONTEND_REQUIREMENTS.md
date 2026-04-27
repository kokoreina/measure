# Frontend Requirements - React

## 1. Mục tiêu frontend

Frontend React dùng để:

- Quản lý project
- Upload CSV data
- Hiển thị dashboard
- Hiển thị biểu đồ metrics
- Hiển thị AI insights
- Hiển thị risk areas và suggested test cases

## 2. Cấu trúc thư mục đề xuất

```text
src/
├── api/
│   ├── axiosClient.ts
│   ├── projectApi.ts
│   ├── uploadApi.ts
│   ├── metricsApi.ts
│   ├── dashboardApi.ts
│   └── aiApi.ts
├── components/
│   ├── MetricCard.tsx
│   ├── UploadBox.tsx
│   ├── PassFailChart.tsx
│   ├── DefectTrendChart.tsx
│   ├── CoverageChart.tsx
│   ├── RiskAreaList.tsx
│   └── SuggestedTestCases.tsx
├── pages/
│   ├── ProjectListPage.tsx
│   ├── ProjectDetailPage.tsx
│   ├── UploadDataPage.tsx
│   └── DashboardPage.tsx
├── layouts/
│   └── MainLayout.tsx
├── types/
│   └── index.ts
├── utils/
└── App.tsx
```

## 3. Các trang cần có

### ProjectListPage

Chức năng:

- Hiển thị danh sách project
- Tạo project mới
- Chọn project để xem dashboard

### ProjectDetailPage

Chức năng:

- Hiển thị thông tin project
- Nút đi tới upload data
- Nút đi tới dashboard

### UploadDataPage

Chức năng:

Upload các file:

- requirements.csv
- test_cases.csv
- test_executions.csv
- bugs.csv
- code_coverage.csv

Sau khi upload, frontend gọi API tính lại metrics.

### DashboardPage

Hiển thị:

- Metric cards
- Pass / fail chart
- Defect trend chart
- Coverage chart
- AI summary
- Risk areas
- Suggested test cases

## 4. UI Components

### MetricCard

Props:

```ts
type MetricCardProps = {
  title: string;
  value: number | string;
  suffix?: string;
  description?: string;
};
```

### UploadBox

Props:

```ts
type UploadBoxProps = {
  title: string;
  uploadType: string;
  onUpload: (file: File) => Promise<void>;
};
```

### RiskAreaList

Hiển thị danh sách module có rủi ro cao.

### SuggestedTestCases

Hiển thị danh sách test case do AI đề xuất.

## 5. Dashboard layout đề xuất

```text
------------------------------------------------
| Project Name                                  |
------------------------------------------------
| Execution Rate | Pass Rate | Fail Rate | DDP  |
------------------------------------------------
| Requirement Coverage | Code Coverage | Leakage |
------------------------------------------------
| Pass/Fail Chart       | Defect Trend Chart       |
------------------------------------------------
| Coverage By Module                            |
------------------------------------------------
| AI Summary                                    |
------------------------------------------------
| Risk Areas           | Suggested Test Cases      |
------------------------------------------------
```

## 6. Frontend coding rules for AI Agent

- Dùng TypeScript.
- Không để API URL hard-code trong component.
- Tất cả API request đặt trong thư mục api.
- Tất cả type đặt trong thư mục types.
- Component nhỏ, dễ tái sử dụng.
- Dashboard nên dùng Recharts.
- Giao diện responsive.
- Có loading state và error state.
