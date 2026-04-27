import { TestExecutionResult } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { MetricsService } from './metrics.service';

describe('MetricsService', () => {
  it('calculates metrics from project data', async () => {
    const prisma = {
      project: {
        findUnique: jest.fn().mockResolvedValue({ id: 'project-1' }),
      },
      metricResult: {
        create: jest.fn(({ data }) =>
          Promise.resolve({
            id: 'metric-1',
            ...data,
            createdAt: new Date('2026-04-26T00:00:00.000Z'),
            updatedAt: new Date('2026-04-26T00:00:00.000Z'),
          }),
        ),
      },
      testCase: {
        count: jest.fn().mockResolvedValueOnce(4).mockResolvedValueOnce(3),
      },
      testExecutionReport: {
        findMany: jest.fn().mockResolvedValue([
          { testCaseCode: 'TC-001', result: TestExecutionResult.PASSED },
          { testCaseCode: 'TC-002', result: TestExecutionResult.FAILED },
          { testCaseCode: 'TC-003', result: TestExecutionResult.PASSED },
        ]),
      },
      bug: {
        count: jest.fn().mockResolvedValueOnce(5).mockResolvedValueOnce(1),
      },
      requirement: {
        count: jest.fn().mockResolvedValueOnce(5).mockResolvedValueOnce(4),
      },
      module: {
        count: jest.fn().mockResolvedValueOnce(4).mockResolvedValueOnce(3),
      },
      codeCoverage: {
        findMany: jest.fn().mockResolvedValue([
          {
            lineCoverage: 80,
            branchCoverage: 60,
            functionCoverage: 70,
            statementCoverage: 90,
          },
          {
            lineCoverage: 60,
            branchCoverage: 40,
            functionCoverage: 50,
            statementCoverage: 70,
          },
        ]),
      },
    } as unknown as PrismaService;
    const service = new MetricsService(prisma);

    const result = await service.calculate('project-1');

    expect(result.testCaseExecutionRate).toBe(75);
    expect(result.testPassRate).toBe(66.67);
    expect(result.testFailRate).toBe(33.33);
    expect(result.defectDetectionPercentage).toBe(80);
    expect(result.defectLeakageRate).toBe(20);
    expect(result.requirementCoverage).toBe(80);
    expect(result.codeCoverage).toBe(65);
    expect(result.testCaseCoverage).toBe(75);
    expect(result.executionRate).toBe(result.testCaseExecutionRate);
    expect(result.passRate).toBe(result.testPassRate);
    expect(result.failRate).toBe(result.testFailRate);
  });
});
