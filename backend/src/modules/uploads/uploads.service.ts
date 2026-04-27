import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TestExecutionResult, UploadDataType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { MetricsService } from '../metrics/metrics.service';
import { CsvParserService, CsvRow } from './csv-parser.service';
import { UploadedCsvFile } from './types/uploaded-file.type';

type UploadStats = {
  total: number;
  passed: number;
  failed: number;
  passRate: number;
  failRate: number;
  averageExecutionTime: number;
};

type ImportResult = {
  dataType: UploadDataType;
  totalRows: number;
  importedRows: number;
  warnings: string[];
  uploadStats?: UploadStats;
};

type FieldSpec = {
  field: string;
  aliases: string[];
};

const FIELD_SPECS: Partial<Record<UploadDataType, FieldSpec[]>> = {
  [UploadDataType.TEST_CASES]: [
    {
      field: 'testCaseCode',
      aliases: [
        'testCaseCode',
        'testCaseId',
        'test_case_id',
        'test_case_code',
        'caseCode',
        'id',
        'maCaKiemThu',
      ],
    },
    {
      field: 'title',
      aliases: ['title', 'name', 'testCaseName', 'ten', 'tenCaKiemThu', 'moTa'],
    },
    {
      field: 'moduleName',
      aliases: ['moduleName', 'module', 'component', 'feature', 'chucNang', 'phanHe'],
    },
    {
      field: 'status',
      aliases: ['status', 'result', 'ketQua', 'trangThai'],
    },
    {
      field: 'executionTime',
      aliases: ['executionTime', 'duration', 'time', 'thoiGian', 'thoiGianThucHien'],
    },
  ],
  [UploadDataType.TEST_EXECUTIONS]: [
    {
      field: 'testCaseCode',
      aliases: ['testCaseCode', 'testCaseId', 'test_case_id', 'caseCode', 'id'],
    },
    {
      field: 'result',
      aliases: ['result', 'status', 'ketQua', 'trangThai'],
    },
    {
      field: 'moduleName',
      aliases: ['moduleName', 'module', 'component', 'feature'],
    },
  ],
  [UploadDataType.BUGS]: [
    { field: 'bugCode', aliases: ['bugCode', 'bugId', 'defectId', 'id'] },
    { field: 'title', aliases: ['title', 'summary', 'name'] },
    { field: 'moduleName', aliases: ['moduleName', 'module', 'component'] },
    { field: 'severity', aliases: ['severity', 'priority'] },
    { field: 'status', aliases: ['status'] },
    { field: 'foundPhase', aliases: ['foundPhase', 'phase'] },
    { field: 'escapedToProduction', aliases: ['escapedToProduction', 'leaked'] },
  ],
  [UploadDataType.CODE_COVERAGE]: [
    { field: 'moduleName', aliases: ['moduleName', 'module', 'component'] },
    { field: 'statementCoverage', aliases: ['statementCoverage', 'statement'] },
    { field: 'branchCoverage', aliases: ['branchCoverage', 'branch'] },
    { field: 'functionCoverage', aliases: ['functionCoverage', 'function'] },
    { field: 'lineCoverage', aliases: ['lineCoverage', 'line', 'coverage'] },
  ],
};

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly csvParser: CsvParserService,
    private readonly metricsService: MetricsService,
  ) {}

  async uploadTestCases(
    projectId: string,
    file: UploadedCsvFile | undefined,
    user: AuthenticatedUser,
  ) {
    return this.importCsv(projectId, file, user, UploadDataType.TEST_CASES);
  }

  async uploadTestExecutions(
    projectId: string,
    file: UploadedCsvFile | undefined,
    user: AuthenticatedUser,
  ) {
    return this.importCsv(projectId, file, user, UploadDataType.TEST_EXECUTIONS);
  }

  async uploadBugs(
    projectId: string,
    file: UploadedCsvFile | undefined,
    user: AuthenticatedUser,
  ) {
    return this.importCsv(projectId, file, user, UploadDataType.BUGS);
  }

  async uploadCodeCoverage(
    projectId: string,
    file: UploadedCsvFile | undefined,
    user: AuthenticatedUser,
  ) {
    return this.importCsv(projectId, file, user, UploadDataType.CODE_COVERAGE);
  }

  private async importCsv(
    projectId: string,
    file: UploadedCsvFile | undefined,
    user: AuthenticatedUser,
    dataType: UploadDataType,
  ) {
    await this.ensureProjectExists(projectId);
    this.validateFile(file);

    const parsed = this.csvParser.parse(file.buffer.toString('utf8'));
    const rows = this.mapRows(parsed.headers, parsed.rows, dataType);
    const result = await this.importRows(projectId, rows, dataType);

    const metadata = await this.prisma.uploadMetadata.create({
      data: {
        projectId,
        dataType,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        totalRows: result.totalRows,
        importedRows: result.importedRows,
        warningCount: result.warnings.length,
        uploadedById: user.id,
      },
    });
    const metrics = await this.metricsService.calculate(projectId);

    return {
      success: true,
      message: 'Đã nhận tệp CSV',
      data: {
        dataType: result.dataType,
        totalRows: result.totalRows,
        importedRows: result.importedRows,
        warnings: result.warnings,
        uploadStats: result.uploadStats,
        upload: {
          id: metadata.id,
          fileName: metadata.fileName,
          uploadedAt: metadata.createdAt,
        },
        metrics,
      },
    };
  }

  private async importRows(
    projectId: string,
    rows: CsvRow[],
    dataType: UploadDataType,
  ): Promise<ImportResult> {
    switch (dataType) {
      case UploadDataType.TEST_CASES:
        return this.importTestCases(projectId, rows);
      case UploadDataType.TEST_EXECUTIONS:
        return this.importTestExecutions(projectId, rows);
      case UploadDataType.BUGS:
        return this.importBugs(projectId, rows);
      case UploadDataType.CODE_COVERAGE:
        return this.importCodeCoverage(projectId, rows);
      default:
        throw new BadRequestException('Loại dữ liệu upload không được hỗ trợ');
    }
  }

  private async importTestCases(
    projectId: string,
    rows: CsvRow[],
  ): Promise<ImportResult> {
    let importedRows = 0;
    let passed = 0;
    let failed = 0;
    const warnings: string[] = [];
    const executionTimes: number[] = [];

    await this.prisma.testExecutionReport.deleteMany({ where: { projectId } });
    await this.prisma.testCase.deleteMany({ where: { projectId } });

    for (const [index, row] of rows.entries()) {
      const rowNumber = index + 2;
      if (!row.testCaseCode?.trim()) {
        warnings.push(`Dòng ${rowNumber}: thiếu TestCaseID`);
        continue;
      }

      const result = this.parseExecutionResult(row.status);
      if (!result) {
        warnings.push(`Dòng ${rowNumber}: Status phải là Pass hoặc Fail`);
        continue;
      }

      const module = await this.findOrCreateModule(projectId, row.moduleName);
      const testCase = await this.prisma.testCase.create({
        data: {
          projectId,
          testCaseCode: row.testCaseCode,
          title: row.title || row.testCaseCode,
          status: row.status || null,
          moduleId: module?.id,
        },
      });

      await this.prisma.testExecutionReport.create({
        data: {
          projectId,
          moduleId: module?.id,
          testCaseId: testCase.id,
          testCaseCode: row.testCaseCode,
          executionDate: null,
          result,
        },
      });

      if (result === TestExecutionResult.PASSED) {
        passed += 1;
      } else {
        failed += 1;
      }

      const executionTime = this.parseNumber(row.executionTime);
      if (typeof executionTime === 'number') {
        executionTimes.push(executionTime);
      }

      importedRows += 1;
    }

    return {
      dataType: UploadDataType.TEST_CASES,
      totalRows: rows.length,
      importedRows,
      warnings,
      uploadStats: this.buildUploadStats(importedRows, passed, failed, executionTimes),
    };
  }

  private async importTestExecutions(
    projectId: string,
    rows: CsvRow[],
  ): Promise<ImportResult> {
    return this.importTestCases(projectId, rows);
  }

  private async importBugs(
    projectId: string,
    rows: CsvRow[],
  ): Promise<ImportResult> {
    return {
      dataType: UploadDataType.BUGS,
      totalRows: rows.length,
      importedRows: 0,
      warnings: ['Chưa dùng dữ liệu bug cho màn hình tổng quan hiện tại'],
    };
  }

  private async importCodeCoverage(
    projectId: string,
    rows: CsvRow[],
  ): Promise<ImportResult> {
    return {
      dataType: UploadDataType.CODE_COVERAGE,
      totalRows: rows.length,
      importedRows: 0,
      warnings: ['Chưa dùng dữ liệu coverage cho màn hình tổng quan hiện tại'],
    };
  }

  private mapRows(
    headers: string[],
    rows: CsvRow[],
    dataType: UploadDataType,
  ): CsvRow[] {
    const specs = FIELD_SPECS[dataType] ?? [];
    const normalizedHeaderIndex = new Map(
      headers.map((header, index) => [this.normalizeKey(header), index]),
    );

    return rows.map((row) => {
      const values = headers.map((header) => row[header] ?? '');
      return specs.reduce<CsvRow>((mappedRow, spec, fallbackIndex) => {
        const aliasIndex = spec.aliases
          .map((alias) => normalizedHeaderIndex.get(this.normalizeKey(alias)))
          .find((index): index is number => typeof index === 'number');
        mappedRow[spec.field] =
          values[aliasIndex ?? fallbackIndex]?.trim() ?? '';
        return mappedRow;
      }, {});
    });
  }

  private buildUploadStats(
    total: number,
    passed: number,
    failed: number,
    executionTimes: number[],
  ): UploadStats {
    return {
      total,
      passed,
      failed,
      passRate: this.percentage(passed, total),
      failRate: this.percentage(failed, total),
      averageExecutionTime: executionTimes.length
        ? Number(
            (
              executionTimes.reduce((sum, value) => sum + value, 0) /
              executionTimes.length
            ).toFixed(2),
          )
        : 0,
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

  private validateFile(
    file: UploadedCsvFile | undefined,
  ): asserts file is UploadedCsvFile {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn tệp CSV');
    }
    if (!file.originalname.toLowerCase().endsWith('.csv')) {
      throw new BadRequestException('Hệ thống chỉ hỗ trợ tệp CSV');
    }
    if (!file.buffer?.length) {
      throw new BadRequestException('Tệp CSV đang trống');
    }
  }

  private async findOrCreateModule(projectId: string, moduleName?: string) {
    if (!moduleName?.trim()) {
      return null;
    }

    return this.prisma.module.upsert({
      where: {
        projectId_name: {
          projectId,
          name: moduleName.trim(),
        },
      },
      update: {},
      create: {
        projectId,
        name: moduleName.trim(),
      },
    });
  }

  private parseExecutionResult(value: string): TestExecutionResult | null {
    const normalized = this.normalizeKey(value);
    if (['passed', 'pass', 'dat', 'success', 'ok'].includes(normalized)) {
      return TestExecutionResult.PASSED;
    }
    if (['failed', 'fail', 'loi', 'khongdat', 'ng', 'error'].includes(normalized)) {
      return TestExecutionResult.FAILED;
    }

    return null;
  }

  private parseNumber(value: string): number | null {
    if (!value) {
      return null;
    }

    const parsed = Number(value.replace(',', '.').replace('%', '').trim());
    return Number.isNaN(parsed) ? null : parsed;
  }

  private normalizeKey(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  private percentage(value: number, total: number): number {
    if (!total) {
      return 0;
    }

    return Number(((value / total) * 100).toFixed(2));
  }
}
