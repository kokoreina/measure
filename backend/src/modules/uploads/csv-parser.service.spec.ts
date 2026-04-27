import { BadRequestException } from '@nestjs/common';
import { CsvParserService } from './csv-parser.service';

describe('CsvParserService', () => {
  const service = new CsvParserService();

  it('parses valid CSV rows', () => {
    const parsed = service.parse(
      'testCaseCode,title,moduleName,requirementCode,priority,status\nTC-001,Login,Auth,REQ-001,HIGH,ACTIVE',
    );

    expect(parsed.headers).toEqual([
      'testCaseCode',
      'title',
      'moduleName',
      'requirementCode',
      'priority',
      'status',
    ]);
    expect(parsed.rows[0].testCaseCode).toBe('TC-001');
  });

  it('throws 400 for empty CSV', () => {
    expect(() => service.parse('')).toThrow(BadRequestException);
  });

  it('throws 400 for invalid headers', () => {
    expect(() => service.validateHeaders(['wrong'], ['testCaseCode'])).toThrow(
      BadRequestException,
    );
  });
});
