import { BadRequestException, Injectable } from '@nestjs/common';

export type CsvRow = Record<string, string>;

export type ParsedCsv = {
  headers: string[];
  rows: CsvRow[];
};

@Injectable()
export class CsvParserService {
  parse(fileContent: string): ParsedCsv {
    const rows = this.parseRows(fileContent.replace(/^\uFEFF/, ''));
    const nonEmptyRows = rows.filter((row) =>
      row.some((cell) => cell.trim().length > 0),
    );

    if (!nonEmptyRows.length) {
      throw new BadRequestException('Tệp CSV đang trống');
    }

    const headers = nonEmptyRows[0].map((header) => header.trim());
    if (!headers.length || headers.some((header) => !header)) {
      throw new BadRequestException('Tiêu đề CSV không hợp lệ');
    }

    const dataRows = nonEmptyRows.slice(1);
    if (!dataRows.length) {
      throw new BadRequestException('Tệp CSV không có dòng dữ liệu');
    }

    return {
      headers,
      rows: dataRows.map((row) => this.toObject(headers, row)),
    };
  }

  validateHeaders(actualHeaders: string[], expectedHeaders: string[]) {
    const missingHeaders = expectedHeaders.filter(
      (header) => !actualHeaders.includes(header),
    );
    const unexpectedHeaders = actualHeaders.filter(
      (header) => !expectedHeaders.includes(header),
    );

    if (missingHeaders.length || unexpectedHeaders.length) {
      throw new BadRequestException({
        message: 'Tiêu đề CSV không hợp lệ',
        expectedHeaders,
        actualHeaders,
        missingHeaders,
        unexpectedHeaders,
      });
    }
  }

  private toObject(headers: string[], values: string[]): CsvRow {
    return headers.reduce<CsvRow>((row, header, index) => {
      row[header] = values[index]?.trim() ?? '';
      return row;
    }, {});
  }

  private parseRows(content: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let inQuotes = false;

    for (let index = 0; index < content.length; index += 1) {
      const char = content[index];
      const nextChar = content[index + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          cell += '"';
          index += 1;
        } else {
          inQuotes = !inQuotes;
        }
        continue;
      }

      if (char === ',' && !inQuotes) {
        row.push(cell);
        cell = '';
        continue;
      }

      if ((char === '\n' || char === '\r') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          index += 1;
        }
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        continue;
      }

      cell += char;
    }

    if (inQuotes) {
      throw new BadRequestException('CSV có giá trị trong dấu ngoặc kép chưa được đóng');
    }

    row.push(cell);
    rows.push(row);

    return rows;
  }
}
