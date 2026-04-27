export type UserRole = 'ADMIN' | 'USER';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

export type MetricSnapshot = {
  executionRate: number;
  passRate: number;
  failRate: number;
  defectDetectionPercentage: number;
  defectLeakageRate: number;
  requirementCoverage: number;
  codeCoverage: number;
  testCaseCoverage: number;
};

export type AiAnalysisResponse = {
  riskAreas: AiRiskArea[];
  weakTestAreas?: AiWeakTestArea[];
  suggestedTestCases?: SuggestedTestCase[];
  suggestions: SuggestedTestCase[] | string[];
  summary: string;
};

export type PassFailDatum = {
  name: 'Pass' | 'Fail' | string;
  value: number;
};

export type DefectTrendDatum = {
  label: string;
  defectDetectionPercentage: number;
  defectLeakageRate: number;
};

export type CoverageByModuleDatum = {
  module: string;
  coverage: number;
  bugs: number;
  testCases: number;
};

export type CoverageMetricDatum = {
  name: string;
  value: number;
};

export type RiskArea = {
  module: string;
  riskScore: number;
  reason: string;
};

export type AiRiskArea = {
  moduleName: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  riskScore: number;
  reason: string;
  explanation?: string;
};

export type AiWeakTestArea = {
  moduleName: string;
  reason: string;
  explanation?: string;
};

export type SuggestedTestCase = {
  title: string;
  moduleName: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  reason: string;
};

export type DashboardResponse = {
  project: {
    id: string;
    name: string;
    description?: string | null;
  };
  metrics: MetricSnapshot & {
    testCaseExecutionRate: number;
    testPassRate: number;
    testFailRate: number;
    calculatedAt: string | null;
  };
  charts: {
    passFailRatio: PassFailDatum[];
    executionRate: PassFailDatum[];
    defectTrend: DefectTrendDatum[];
    coverageByModule: CoverageByModuleDatum[];
    coverageMetrics: CoverageMetricDatum[];
    riskAreas: RiskArea[];
  };
  aiAnalysis: AiAnalysisResponse;
};
