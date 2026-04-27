# AI Integration Requirements

## 1. Mục tiêu AI Component

AI component phân tích dữ liệu kiểm thử lịch sử để:

- Phát hiện khu vực test chưa đủ
- Dự đoán module có khả năng fail cao
- Gợi ý thêm test case
- Tóm tắt chất lượng kiểm thử của project

## 2. Input cho AI

AI service nhận dữ liệu đã tổng hợp từ backend:

```json
{
  "projectName": "E-commerce Testing Project",
  "metrics": {
    "testCaseExecutionRate": 85,
    "testPassRate": 70,
    "testFailRate": 30,
    "defectDetectionPercentage": 80,
    "defectLeakageRate": 20,
    "requirementCoverage": 75,
    "codeCoverage": 68,
    "testCaseCoverage": 80
  },
  "modules": [
    {
      "moduleName": "Payment",
      "testCases": 12,
      "failedTests": 5,
      "bugs": 8,
      "codeCoverage": 55
    }
  ]
}
```

## 3. Output từ AI

```json
{
  "summary": "The Payment module has high risk due to low code coverage and many failed tests.",
  "riskAreas": [
    {
      "moduleName": "Payment",
      "riskLevel": "HIGH",
      "reason": "Low code coverage and high number of failed test cases"
    }
  ],
  "weakTestAreas": [
    {
      "moduleName": "Checkout",
      "reason": "Requirement coverage is below expected threshold"
    }
  ],
  "suggestedTestCases": [
    {
      "title": "Verify payment failure when card is expired",
      "moduleName": "Payment",
      "priority": "HIGH",
      "reason": "Payment module has high defect density"
    }
  ]
}
```

## 4. Mock AI mode

Trong giai đoạn đầu, AI agent cần tạo mock AI service.

Logic mock:

- Nếu codeCoverage < 60 thì riskLevel = HIGH.
- Nếu failedTests nhiều hơn passedTests thì riskLevel = HIGH.
- Nếu module có nhiều bug severity HIGH thì riskLevel = HIGH.
- Nếu requirementCoverage < 70 thì thêm vào weakTestAreas.
- Gợi ý test case dựa trên moduleName và bug title.

## 5. Real AI mode

Sau khi mock chạy ổn, có thể dùng OpenAI API.

Biến môi trường:

```env
OPENAI_API_KEY=""
AI_MODE="mock"
```

Nếu AI_MODE=mock thì chạy logic nội bộ.

Nếu AI_MODE=openai thì gọi OpenAI API.

## 6. Prompt cho AI

```text
You are an AI software testing analyst.

Analyze the following software testing data and return JSON only.

Your tasks:
1. Detect areas with insufficient testing.
2. Predict modules likely to fail tests.
3. Suggest additional test cases.
4. Summarize the testing quality of the project.

Return this JSON format:
{
  "summary": "...",
  "riskAreas": [
    {
      "moduleName": "...",
      "riskLevel": "LOW | MEDIUM | HIGH",
      "reason": "..."
    }
  ],
  "weakTestAreas": [
    {
      "moduleName": "...",
      "reason": "..."
    }
  ],
  "suggestedTestCases": [
    {
      "title": "...",
      "moduleName": "...",
      "priority": "LOW | MEDIUM | HIGH",
      "reason": "..."
    }
  ]
}

Testing data:
{{DATA}}
```

## 7. AI coding rules for Agent

- AI service phải tách riêng khỏi metrics service.
- Không gọi AI trực tiếp từ controller.
- Controller gọi AiAnalysisService.
- AI output phải được validate trước khi lưu DB.
- Nếu AI lỗi, backend vẫn không crash.
- Nếu chưa có API key thì dùng mock AI.
