import type { ActivityData } from '@document-processing/domain/entities/ActivityData';
import type { Either } from '@shared/domain/Either';
import { injectable } from 'inversify';
import type { ValidationError } from 'joi';

export interface CsvParseResult {
  validRows: ActivityData[];
  invalidRowsCount: number;
  totalRows: number;
}

/**
 * Parsea el CSV con el formato `category,amount,unit,date` que describe el
 * enunciado. Fila por fila: si una fila no cumple las validaciones
 * (amount positivo, date valida YYYY-MM-DD, category/unit no vacios), esa
 * fila se cuenta en `invalidRowsCount` y el parseo continua con la
 * siguiente — un CSV con algunas filas mal formadas no debe hacer fallar
 * todo el Upload.
 *
 * TODO:
 *   1. Usar la libreria `csv-parse` (ya esta en package.json) para separar
 *      el buffer en filas: `parse(buffer, { columns: true, skip_empty_lines: true })`.
 *   2. Por cada fila, llamar a `ActivityData.create({ uploadId, category,
 *      amount: Number(row.amount), unit, date: new Date(row.date) })`.
 *   3. Acumular en validRows si es Right, incrementar invalidRowsCount si
 *      es Left.
 *   4. Devolver right({ validRows, invalidRowsCount, totalRows }). Solo
 *      devolver left(...) si el archivo entero no se puede parsear (ej.
 *      encabezados incorrectos), no por filas individuales invalidas.
 */
@injectable()
export class CsvParserService {
  public parse(_fileBuffer: Buffer, _uploadId: string): Either<ValidationError, CsvParseResult> {
    throw new Error('Not implemented: CsvParserService.parse');
  }
}
