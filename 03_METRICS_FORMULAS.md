# Test Metrics Formulas

## 1. Test Case Execution Rate

Ý nghĩa: Tỷ lệ test case đã được chạy so với tổng số test case.

```text
Test Case Execution Rate = Executed Test Cases / Total Test Cases * 100
```

Dữ liệu cần:

- Total Test Cases
- Executed Test Cases

## 2. Test Pass Ratio

Ý nghĩa: Tỷ lệ test case pass trong số test case đã chạy.

```text
Test Pass Ratio = Passed Test Cases / Executed Test Cases * 100
```

## 3. Test Fail Ratio

Ý nghĩa: Tỷ lệ test case fail trong số test case đã chạy.

```text
Test Fail Ratio = Failed Test Cases / Executed Test Cases * 100
```

## 4. Defect Detection Percentage

Ý nghĩa: Tỷ lệ lỗi được phát hiện trong quá trình testing so với tổng lỗi được phát hiện.

```text
DDP = Defects Found During Testing / Total Defects * 100
```

Trong đó:

```text
Total Defects = Defects Found During Testing + Defects Found After Release
```

## 5. Defect Leakage Rate

Ý nghĩa: Tỷ lệ lỗi bị lọt sang production hoặc giai đoạn sau release.

```text
Defect Leakage Rate = Escaped Defects / Total Defects * 100
```

## 6. Requirement Coverage

Ý nghĩa: Tỷ lệ requirement có ít nhất một test case cover.

```text
Requirement Coverage = Covered Requirements / Total Requirements * 100
```

## 7. Code Coverage

Ý nghĩa: Trung bình coverage của source code.

Có thể lấy trung bình:

```text
Code Coverage = Average(lineCoverage, branchCoverage, functionCoverage, statementCoverage)
```

Hoặc dùng line coverage nếu dữ liệu đơn giản:

```text
Code Coverage = Total Covered Lines / Total Lines * 100
```

## 8. Test Case Coverage

Ý nghĩa: Tỷ lệ module hoặc requirement có test case.

```text
Test Case Coverage = Covered Modules / Total Modules * 100
```

Hoặc:

```text
Test Case Coverage = Test Cases Linked To Requirements / Total Test Cases * 100
```

## 9. Quy tắc xử lý chia cho 0

Nếu mẫu số bằng 0 thì trả về 0 thay vì lỗi.

Ví dụ:

```ts
function percentage(value: number, total: number): number {
  if (!total || total === 0) return 0;
  return Number(((value / total) * 100).toFixed(2));
}
```

## 10. Output mong muốn từ Metrics Service

```json
{
  "testCaseExecutionRate": 85.5,
  "testPassRate": 72.1,
  "testFailRate": 27.9,
  "defectDetectionPercentage": 80,
  "defectLeakageRate": 20,
  "requirementCoverage": 90,
  "codeCoverage": 76.5,
  "testCaseCoverage": 88
}
```
