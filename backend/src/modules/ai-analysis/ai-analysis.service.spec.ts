import { AiAnalysisService } from './ai-analysis.service';

describe('AiAnalysisService', () => {
  it('produces explainable deterministic risk areas and suggestions', () => {
    const service = new AiAnalysisService({} as never);

    const output = service.analyze('Demo Project', [
      {
        moduleName: 'Payment',
        testCases: 2,
        passedTests: 2,
        failedTests: 4,
        bugs: 5,
        highSeverityBugs: 2,
        codeCoverage: 55,
        requirementCoverage: 60,
      },
      {
        moduleName: 'Catalog',
        testCases: 8,
        passedTests: 10,
        failedTests: 0,
        bugs: 0,
        highSeverityBugs: 0,
        codeCoverage: 90,
        requirementCoverage: 100,
      },
    ]);

    expect(output.summary).toContain('Demo Project');
    expect(output.riskAreas).toHaveLength(1);
    expect(output.riskAreas[0]).toMatchObject({
      moduleName: 'Payment',
      riskLevel: 'HIGH',
    });
    expect(output.riskAreas[0].explanation).toContain('riskScore');
    expect(output.weakTestAreas[0].moduleName).toBe('Payment');
    expect(output.suggestedTestCases[0]).toMatchObject({
      moduleName: 'Payment',
      priority: 'HIGH',
    });
    expect(output.suggestions).toEqual(output.suggestedTestCases);
  });
});
