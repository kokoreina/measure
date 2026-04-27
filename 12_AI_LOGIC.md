## Rule-based logic

IF:
- codeCoverage < 60
- failedTests > 30%

THEN:
→ mark module as HIGH RISK

## Prediction logic (simple)
riskScore = (failRate * 0.5) + (bugCount * 0.3) + (lowCoverage * 0.2)

## Suggestion logic
IF testCases < threshold
→ suggest adding more test cases