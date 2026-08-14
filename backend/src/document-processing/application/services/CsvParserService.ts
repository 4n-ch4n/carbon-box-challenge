import { ActivityData } from '@document-processing/domain/entities';
import { type Either, left, right } from '@shared/domain';
import { ValidationError } from '@shared/domain/errors';
import { parse } from 'csv-parse/sync';
import { injectable } from 'inversify';

export interface CsvParseResult {
  validRows: ActivityData[];
  invalidRowsCount: number;
  totalRows: number;
}

@injectable()
export class CsvParserService {
  public parse(fileBuffer: Buffer, uploadId: string): Either<ValidationError, CsvParseResult> {
    let rows: Record<string, string>[];

    try {
      rows = parse(fileBuffer, { columns: true, skip_empty_lines: true, trim: true });
    } catch (error) {
      return left(new ValidationError('Could not parse CSV file'));
    }

    const validRows: ActivityData[] = [];
    let invalidRowsCount = 0;

    for (const row of rows) {
      const activityData = ActivityData.create({
        uploadId,
        category: row['category'] ?? '',
        amount: +row['amount'],
        unit: row['unit'] ?? '',
        date: new Date(row['date'] ?? ''),
      });

      if (activityData.isLeft()) {
        invalidRowsCount += 1;
        continue;
      }

      validRows.push(activityData.value);
    }

    return right({ validRows, invalidRowsCount, totalRows: rows.length });
  }
}
