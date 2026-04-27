import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const emptyMetrics = {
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
  calculatedAt: null as Date | null,
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Không tìm thấy dự án');
    }

    const [latestMetric, metricHistory, modules] = await Promise.all([
      this.prisma.metricResult.findFirst({
        where: { projectId },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.metricResult.findMany({
        where: { projectId },
        orderBy: { createdAt: 'asc' },
        take: 12,
      }),
      this.prisma.module.findMany({
        where: { projectId },
        include: {
          codeCoverages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          testCases: true,
          bugs: true,
        },
        orderBy: { name: 'asc' },
      }),
    ]);

    const metrics = latestMetric
      ? {
          executionRate: latestMetric.testCaseExecutionRate ?? 0,
          passRate: latestMetric.testPassRate ?? 0,
          failRate: latestMetric.testFailRate ?? 0,
          testCaseExecutionRate: latestMetric.testCaseExecutionRate ?? 0,
          testPassRate: latestMetric.testPassRate ?? 0,
          testFailRate: latestMetric.testFailRate ?? 0,
          defectDetectionPercentage:
            latestMetric.defectDetectionPercentage ?? 0,
          defectLeakageRate: latestMetric.defectLeakageRate ?? 0,
          requirementCoverage: latestMetric.requirementCoverage ?? 0,
          codeCoverage: latestMetric.codeCoverage ?? 0,
          testCaseCoverage: latestMetric.testCaseCoverage ?? 0,
          calculatedAt: latestMetric.createdAt,
        }
      : emptyMetrics;

    const coverageByModule = modules.map((module) => {
      const coverage = module.codeCoverages[0];
      const coverageValues = [
        coverage?.lineCoverage,
        coverage?.branchCoverage,
        coverage?.functionCoverage,
        coverage?.statementCoverage,
      ].filter((value): value is number => typeof value === 'number');
      const averageCoverage = coverageValues.length
        ? Number(
            (
              coverageValues.reduce((sum, value) => sum + value, 0) /
              coverageValues.length
            ).toFixed(2),
          )
        : 0;

      return {
        module: module.name,
        coverage: averageCoverage,
        bugs: module.bugs.length,
        testCases: module.testCases.length,
      };
    });

    const riskAreas = coverageByModule
      .filter(
        (item) => item.coverage < 70 || item.bugs > 0 || item.testCases === 0,
      )
      .sort(
        (left, right) =>
          right.bugs - left.bugs || left.coverage - right.coverage,
      )
      .slice(0, 5)
      .map((item) => ({
        module: item.module,
        riskScore: this.calculateRiskScore(
          item.coverage,
          item.bugs,
          item.testCases,
        ),
        reason:
          item.testCases === 0
            ? 'Chưa có ca kiểm thử liên kết'
            : item.coverage < 70
              ? 'Độ phủ dưới 70%'
              : 'Có lỗi cần rà soát',
      }));

    return {
      project,
      metrics,
      charts: {
        passFailRatio: [
          { name: 'Đạt', value: metrics.passRate },
          { name: 'Lỗi', value: metrics.failRate },
        ],
        executionRate: [
          { name: 'Đã thực thi', value: metrics.executionRate },
          {
            name: 'Chưa thực thi',
            value: Math.max(0, 100 - metrics.executionRate),
          },
        ],
        defectTrend: metricHistory.map((metric, index) => ({
          label: `Lần ${index + 1}`,
          defectDetectionPercentage: metric.defectDetectionPercentage ?? 0,
          defectLeakageRate: metric.defectLeakageRate ?? 0,
        })),
        coverageByModule,
        coverageMetrics: [
          { name: 'Mã nguồn', value: metrics.codeCoverage },
          { name: 'Ca kiểm thử', value: metrics.testCaseCoverage },
        ],
        riskAreas,
      },
      aiAnalysis: {
        summary: riskAreas.length
          ? 'Cần rà soát các module có độ phủ thấp, lỗi chưa xử lý hoặc thiếu ca kiểm thử.'
          : 'Chưa phát hiện module rủi ro cao từ dữ liệu dashboard hiện tại.',
        riskAreas,
        suggestions: riskAreas.map(
          (area) => `Bổ sung ca kiểm thử hồi quy tập trung cho ${area.module}.`,
        ),
      },
    };
  }

  private calculateRiskScore(
    coverage: number,
    bugs: number,
    testCases: number,
  ) {
    const coverageRisk = Math.max(0, 100 - coverage);
    const bugRisk = Math.min(40, bugs * 10);
    const testCaseRisk = testCases === 0 ? 30 : 0;

    return Math.min(
      100,
      Number((coverageRisk + bugRisk + testCaseRisk).toFixed(2)),
    );
  }
}
