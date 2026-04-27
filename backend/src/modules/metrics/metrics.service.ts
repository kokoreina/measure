import { Injectable, NotFoundException } from '@nestjs/common';
import { MetricResult, TestExecutionResult } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { average, percentage } from './metrics.utils';

type MetricsResponse = {
  executionRate: number;
  passRate: number;
  failRate: number;
  testCaseExecutionRate: number;
  testPassRate: number;
  testFailRate: number;
  defectDetectionPercentage: number;
  defectLeakageRate: number;
  requirementCoverage: number;
  codeCoverage: number;
  testCaseCoverage: number;
  calculatedAt: Date | null;
};

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async calculate(projectId: string): Promise<MetricsResponse> {
    await this.ensureProjectExists(projectId);

    const metrics = await this.calculateValues(projectId);
    const saved = await this.prisma.metricResult.create({
      data: {
        projectId,
        testCaseExecutionRate: metrics.testCaseExecutionRate,
        testPassRate: metrics.testPassRate,
        testFailRate: metrics.testFailRate,
        defectDetectionPercentage: metrics.defectDetectionPercentage,
        defectLeakageRate: metrics.defectLeakageRate,
        requirementCoverage: metrics.requirementCoverage,
        codeCoverage: metrics.codeCoverage,
        testCaseCoverage: metrics.testCaseCoverage,
      },
    });

    return this.toResponse(saved);
  }

  async getLatest(projectId: string): Promise<MetricsResponse> {
    await this.ensureProjectExists(projectId);

    const latest = await this.prisma.metricResult.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    if (!latest) {
      return this.emptyResponse();
    }

    return this.toResponse(latest);
  }

  private async calculateValues(projectId: string) {
    const [
      totalTestCases,
      testExecutions,
      totalDefects,
      escapedDefects,
      totalRequirements,
      coveredRequirements,
      totalModules,
      coveredModules,
      linkedTestCases,
      codeCoverages,
    ] = await Promise.all([
      this.prisma.testCase.count({ where: { projectId } }),
      this.prisma.testExecutionReport.findMany({
        where: { projectId },
        orderBy: [{ executionDate: 'desc' }, { createdAt: 'desc' }],
      }),
      this.prisma.bug.count({ where: { projectId } }),
      this.prisma.bug.count({
        where: {
          projectId,
          OR: [
            { escapedToProduction: true },
            { foundPhase: { equals: 'PRODUCTION', mode: 'insensitive' } },
            { foundPhase: { equals: 'RELEASE', mode: 'insensitive' } },
            { foundPhase: { equals: 'POST_RELEASE', mode: 'insensitive' } },
          ],
        },
      }),
      this.prisma.requirement.count({ where: { projectId } }),
      this.prisma.requirement.count({
        where: {
          projectId,
          testCases: { some: {} },
        },
      }),
      this.prisma.module.count({ where: { projectId } }),
      this.prisma.module.count({
        where: {
          projectId,
          testCases: { some: {} },
        },
      }),
      this.prisma.testCase.count({
        where: {
          projectId,
          requirementId: { not: null },
        },
      }),
      this.prisma.codeCoverage.findMany({ where: { projectId } }),
    ]);

    const latestExecutions = new Map<string, TestExecutionResult>();
    for (const execution of testExecutions) {
      if (!latestExecutions.has(execution.testCaseCode)) {
        latestExecutions.set(execution.testCaseCode, execution.result);
      }
    }

    const executedTestCases = latestExecutions.size;
    const passedTestCases = Array.from(latestExecutions.values()).filter(
      (result) => result === TestExecutionResult.PASSED,
    ).length;
    const failedTestCases = Array.from(latestExecutions.values()).filter(
      (result) => result === TestExecutionResult.FAILED,
    ).length;

    const codeCoverage = average(
      codeCoverages.map((coverage) =>
        average([
          coverage.lineCoverage,
          coverage.branchCoverage,
          coverage.functionCoverage,
          coverage.statementCoverage,
        ]),
      ),
    );

    return {
      testCaseExecutionRate: percentage(executedTestCases, totalTestCases),
      testPassRate: percentage(passedTestCases, executedTestCases),
      testFailRate: percentage(failedTestCases, executedTestCases),
      defectDetectionPercentage: percentage(
        totalDefects - escapedDefects,
        totalDefects,
      ),
      defectLeakageRate: percentage(escapedDefects, totalDefects),
      requirementCoverage: percentage(coveredRequirements, totalRequirements),
      codeCoverage,
      testCaseCoverage: totalModules
        ? percentage(coveredModules, totalModules)
        : percentage(linkedTestCases, totalTestCases),
    };
  }

  private async ensureProjectExists(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Không tìm thấy dự án');
    }
  }

  private toResponse(metric: MetricResult): MetricsResponse {
    const testCaseExecutionRate = metric.testCaseExecutionRate ?? 0;
    const testPassRate = metric.testPassRate ?? 0;
    const testFailRate = metric.testFailRate ?? 0;

    return {
      executionRate: testCaseExecutionRate,
      passRate: testPassRate,
      failRate: testFailRate,
      testCaseExecutionRate,
      testPassRate,
      testFailRate,
      defectDetectionPercentage: metric.defectDetectionPercentage ?? 0,
      defectLeakageRate: metric.defectLeakageRate ?? 0,
      requirementCoverage: metric.requirementCoverage ?? 0,
      codeCoverage: metric.codeCoverage ?? 0,
      testCaseCoverage: metric.testCaseCoverage ?? 0,
      calculatedAt: metric.createdAt,
    };
  }

  private emptyResponse(): MetricsResponse {
    return {
      executionRate: 0,
      passRate: 0,
      failRate: 0,
      testCaseExecutionRate: 0,
      testPassRate: 0,
      testFailRate: 0,
      defectDetectionPercentage: 0,
      defectLeakageRate: 0,
      requirementCoverage: 0,
      codeCoverage: 0,
      testCaseCoverage: 0,
      calculatedAt: null,
    };
  }
}
