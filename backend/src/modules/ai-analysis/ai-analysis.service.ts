import { Injectable, NotFoundException } from '@nestjs/common';
import { TestExecutionResult } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  AiAnalysisOutput,
  ModuleAnalysisInput,
  RiskArea,
  RiskLevel,
  SuggestedTestCase,
  WeakTestArea,
} from './ai-analysis.types';

@Injectable()
export class AiAnalysisService {
  constructor(private readonly prisma: PrismaService) {}

  async run(projectId: string): Promise<AiAnalysisOutput> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Không tìm thấy dự án');
    }

    const modules = await this.buildModuleInputs(projectId);
    const output = this.analyze(project.name, modules);
    this.validateOutput(output);

    await this.prisma.aiAnalysisResult.create({
      data: {
        projectId,
        summary: output.summary,
        riskAreas: output.riskAreas,
        weakTestAreas: output.weakTestAreas,
        suggestedTestCases: output.suggestedTestCases,
      },
    });

    return output;
  }

  async getLatest(projectId: string): Promise<AiAnalysisOutput> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Không tìm thấy dự án');
    }

    const latest = await this.prisma.aiAnalysisResult.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    if (!latest) {
      return {
        summary: 'Dự án này chưa có kết quả phân tích AI.',
        riskAreas: [],
        weakTestAreas: [],
        suggestedTestCases: [],
        suggestions: [],
      };
    }

    const output = {
      summary: latest.summary ?? '',
      riskAreas: this.asArray<RiskArea>(latest.riskAreas),
      weakTestAreas: this.asArray<WeakTestArea>(latest.weakTestAreas),
      suggestedTestCases: this.asArray<SuggestedTestCase>(
        latest.suggestedTestCases,
      ),
      suggestions: this.asArray<SuggestedTestCase>(latest.suggestedTestCases),
    };
    this.validateOutput(output);

    return output;
  }

  analyze(
    projectName: string,
    modules: ModuleAnalysisInput[],
  ): AiAnalysisOutput {
    const riskAreas = modules
      .map((module) => this.scoreModule(module))
      .filter((riskArea) => riskArea.riskLevel !== 'LOW')
      .sort((left, right) => right.riskScore - left.riskScore);
    const weakTestAreas = modules
      .filter(
        (module) =>
          module.testCases < 3 ||
          module.codeCoverage < 60,
      )
      .map((module) => this.toWeakTestArea(module));
    const suggestedTestCases = modules
      .filter(
        (module) =>
          module.testCases < 3 ||
          module.failedTests > 0 ||
          module.bugs > 0 ||
          module.codeCoverage < 70,
      )
      .sort((left, right) => this.rawRiskScore(right) - this.rawRiskScore(left))
      .slice(0, 8)
      .map((module) => this.toSuggestedTestCase(module));

    const highRiskCount = riskAreas.filter(
      (area) => area.riskLevel === 'HIGH',
    ).length;
    const summary = modules.length
      ? `${projectName}: phát hiện ${riskAreas.length} module có rủi ro, trong đó có ${highRiskCount} module rủi ro cao. Điểm rủi ro được tính theo tỷ lệ lỗi kiểm thử, số lỗi, mức độ nghiêm trọng, độ phủ thấp và tình trạng thiếu ca kiểm thử.`
      : `${projectName}: chưa có dữ liệu module. Hãy tải dữ liệu CSV trước khi chạy phân tích AI.`;

    return {
      summary,
      riskAreas,
      weakTestAreas,
      suggestedTestCases,
      suggestions: suggestedTestCases,
    };
  }

  private async buildModuleInputs(
    projectId: string,
  ): Promise<ModuleAnalysisInput[]> {
    const modules = await this.prisma.module.findMany({
      where: { projectId },
      include: {
        testCases: true,
        testExecutionReports: true,
        bugs: true,
        codeCoverages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { name: 'asc' },
    });

    return modules.map((module) => {
      const latestExecutionByTestCase = new Map<string, TestExecutionResult>();
      for (const execution of module.testExecutionReports.sort(
        (left, right) =>
          (right.executionDate?.getTime() ?? right.createdAt.getTime()) -
          (left.executionDate?.getTime() ?? left.createdAt.getTime()),
      )) {
        if (!latestExecutionByTestCase.has(execution.testCaseCode)) {
          latestExecutionByTestCase.set(
            execution.testCaseCode,
            execution.result,
          );
        }
      }

      const latestResults = Array.from(latestExecutionByTestCase.values());
      const passedTests = latestResults.filter(
        (result) => result === TestExecutionResult.PASSED,
      ).length;
      const failedTests = latestResults.filter(
        (result) => result === TestExecutionResult.FAILED,
      ).length;
      const highSeverityBugs = module.bugs.filter(
        (bug) => bug.severity?.toUpperCase() === 'HIGH',
      ).length;
      const coverage = module.codeCoverages[0];
      const coverageValues = [
        coverage?.lineCoverage,
        coverage?.branchCoverage,
        coverage?.functionCoverage,
        coverage?.statementCoverage,
      ].filter((value): value is number => typeof value === 'number');
      const codeCoverage = coverageValues.length
        ? Number(
            (
              coverageValues.reduce((sum, value) => sum + value, 0) /
              coverageValues.length
            ).toFixed(2),
          )
        : 0;

      return {
        moduleName: module.name,
        testCases: module.testCases.length,
        passedTests,
        failedTests,
        bugs: module.bugs.length,
        highSeverityBugs,
        codeCoverage,
        requirementCoverage: 100,
      };
    });
  }

  private scoreModule(module: ModuleAnalysisInput): RiskArea {
    const score = this.rawRiskScore(module);
    const riskLevel = this.toRiskLevel(score);
    const failRate = this.failRate(module);
    const lowCoverage = Math.max(0, 100 - module.codeCoverage);
    const reasons = [
      module.codeCoverage < 60
        ? `độ phủ mã là ${module.codeCoverage}%`
        : '',
      failRate > 30 ? `tỷ lệ kiểm thử lỗi là ${failRate}%` : '',
      module.highSeverityBugs > 0
        ? `${module.highSeverityBugs} lỗi nghiêm trọng cao`
        : '',
      module.testCases < 3 ? `chỉ có ${module.testCases} ca kiểm thử` : '',
    ].filter(Boolean);

    return {
      moduleName: module.moduleName,
      riskLevel,
      riskScore: score,
      reason: reasons.length ? reasons.join(', ') : 'Chưa có tín hiệu rủi ro lớn',
      explanation: `Điểm rủi ro = tỷ lệ lỗi kiểm thử(${failRate}) * 0.5 + số lỗi(${module.bugs}) * 0.3 + phần thiếu độ phủ(${lowCoverage}) * 0.2, cộng thêm điểm cho lỗi nghiêm trọng cao và số ca kiểm thử quá thấp.`,
    };
  }

  private rawRiskScore(module: ModuleAnalysisInput): number {
    const failRate = this.failRate(module);
    const lowCoverage = Math.max(0, 100 - module.codeCoverage);
    const bugSignal = Math.min(100, module.bugs * 10);
    const highSeverityBoost = module.highSeverityBugs * 12;
    const lowTestBoost = module.testCases < 3 ? 15 : 0;
    const ruleBoost =
      module.codeCoverage < 60 || failRate > 30 || module.highSeverityBugs > 0
        ? 10
        : 0;

    return Math.min(
      100,
      Number(
        (
          failRate * 0.5 +
          bugSignal * 0.3 +
          lowCoverage * 0.2 +
          highSeverityBoost +
          lowTestBoost +
          ruleBoost
        ).toFixed(2),
      ),
    );
  }

  private toWeakTestArea(module: ModuleAnalysisInput): WeakTestArea {
    const reasons = [
      module.testCases < 3 ? `chỉ có ${module.testCases} ca kiểm thử` : '',
      module.codeCoverage < 60
        ? `độ phủ mã là ${module.codeCoverage}%`
        : '',
    ].filter(Boolean);

    return {
      moduleName: module.moduleName,
      reason: reasons.join(', '),
      explanation:
        'Luật đánh dấu khu vực yếu: module được cảnh báo khi số ca kiểm thử < 3 hoặc độ phủ mã < 60%.',
    };
  }

  private toSuggestedTestCase(module: ModuleAnalysisInput): SuggestedTestCase {
    const priority = this.toRiskLevel(this.rawRiskScore(module));
    const target =
      module.bugs > 0
        ? 'hồi quy lỗi'
        : module.failedTests > 0
          ? 'khắc phục ca kiểm thử lỗi'
          : 'mở rộng độ phủ';

    return {
      title: `Bổ sung kiểm thử ${target} cho ${module.moduleName}`,
      moduleName: module.moduleName,
      priority,
      reason: `Đề xuất vì ${module.moduleName} có điểm rủi ro ${this.rawRiskScore(module)}, ${module.testCases} ca kiểm thử, ${module.failedTests} ca kiểm thử lỗi, ${module.bugs} lỗi và độ phủ mã ${module.codeCoverage}%.`,
    };
  }

  private failRate(module: ModuleAnalysisInput): number {
    return this.percentage(
      module.failedTests,
      module.passedTests + module.failedTests,
    );
  }

  private percentage(value: number, total: number): number {
    if (!total) {
      return 0;
    }

    return Number(((value / total) * 100).toFixed(2));
  }

  private toRiskLevel(score: number): RiskLevel {
    if (score >= 60) {
      return 'HIGH';
    }
    if (score >= 30) {
      return 'MEDIUM';
    }

    return 'LOW';
  }

  private validateOutput(output: AiAnalysisOutput) {
    if (
      !output.summary ||
      !Array.isArray(output.riskAreas) ||
      !Array.isArray(output.weakTestAreas) ||
      !Array.isArray(output.suggestedTestCases)
    ) {
      throw new Error('Kết quả phân tích AI không hợp lệ');
    }
  }

  private asArray<T>(value: unknown): T[] {
    return Array.isArray(value) ? (value as T[]) : [];
  }
}
