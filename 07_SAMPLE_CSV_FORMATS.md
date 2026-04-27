# Sample CSV Formats

## 1. requirements.csv

```csv
requirementCode,title,description,priority,moduleName
REQ-001,User login,User can login with email and password,HIGH,Authentication
REQ-002,Product search,User can search products,MEDIUM,Product
REQ-003,Checkout,User can checkout cart,HIGH,Checkout
```

## 2. test_cases.csv

```csv
testCaseCode,title,moduleName,requirementCode,priority,status
TC-001,Login with valid account,Authentication,REQ-001,HIGH,ACTIVE
TC-002,Login with wrong password,Authentication,REQ-001,HIGH,ACTIVE
TC-003,Search product by keyword,Product,REQ-002,MEDIUM,ACTIVE
TC-004,Checkout with valid payment,Checkout,REQ-003,HIGH,ACTIVE
```

## 3. test_executions.csv

```csv
testCaseCode,executionDate,result,executedBy,moduleName
TC-001,2026-04-01,PASSED,Tester A,Authentication
TC-002,2026-04-01,FAILED,Tester A,Authentication
TC-003,2026-04-02,PASSED,Tester B,Product
TC-004,2026-04-02,FAILED,Tester C,Checkout
```

## 4. bugs.csv

```csv
bugCode,title,moduleName,severity,status,foundPhase,escapedToProduction
BUG-001,Login fails with valid account,Authentication,HIGH,OPEN,TESTING,false
BUG-002,Payment timeout,Checkout,HIGH,OPEN,PRODUCTION,true
BUG-003,Search result incorrect,Product,MEDIUM,CLOSED,TESTING,false
```

## 5. code_coverage.csv

```csv
moduleName,statementCoverage,branchCoverage,functionCoverage,lineCoverage
Authentication,75,65,70,72
Product,80,70,78,79
Checkout,55,45,50,52
Payment,50,40,45,48
```

## 6. Lưu ý cho AI Agent

- Agent cần tạo sẵn các file CSV mẫu trong thư mục sample-data.
- Upload parser phải đọc đúng header.
- Nếu thiếu header, backend trả lỗi rõ ràng.
- Boolean escapedToProduction nhận giá trị true hoặc false.
- result chỉ nên nhận PASSED hoặc FAILED.
