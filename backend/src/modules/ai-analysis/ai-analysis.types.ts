export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type ModuleAnalysisInput = {
  moduleName: string;
  testCases: number;
  passedTests: number;
  failedTests: number;
  bugs: number;
  highSeverityBugs: number;
  codeCoverage: number;
  requirementCoverage: number;
};

export type RiskArea = {
  moduleName: string;
  riskLevel: RiskLevel;
  riskScore: number;
  reason: string;
  explanation: string;
};

export type WeakTestArea = {
  moduleName: string;
  reason: string;
  explanation: string;
};

export type SuggestedTestCase = {
  title: string;
  moduleName: string;
  priority: RiskLevel;
  reason: string;
};

export type AiAnalysisOutput = {
  summary: string;
  riskAreas: RiskArea[];
  weakTestAreas: WeakTestArea[];
  suggestedTestCases: SuggestedTestCase[];
  suggestions: SuggestedTestCase[];
};
