import type { Either } from '@shared/domain/Either';
import type { ValidationError } from '@shared/domain/errors/DomainError';

export interface ActivityDataProps {
  uploadId: string;
  category: string;
  amount: number;
  unit: string;
  date: Date;
  createdAt: Date;
}

/**
 * TODO: implementar validaciones de negocio ya en el constructor/factory,
 * replicando las reglas del enunciado:
 *   - amount debe ser un numero positivo.
 *   - category y unit no pueden estar vacios.
 *   - date debe ser una fecha valida.
 * CsvParserService es quien llama a ActivityData.create() por cada fila del
 * CSV; si create() devuelve Left, esa fila cuenta como "failedRow" en el
 * Upload, no detiene el procesamiento del resto del archivo.
 */
export class ActivityData {
  private constructor(
    public readonly id: string,
    private readonly props: ActivityDataProps,
  ) {}

  public get uploadId(): string {
    return this.props.uploadId;
  }

  public get category(): string {
    return this.props.category;
  }

  public get amount(): number {
    return this.props.amount;
  }

  public get unit(): string {
    return this.props.unit;
  }

  public get date(): Date {
    return this.props.date;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public static create(_props: {
    uploadId: string;
    category: string;
    amount: number;
    unit: string;
    date: Date;
  }): Either<ValidationError, ActivityData> {
    throw new Error('Not implemented: ActivityData.create');
  }

  public static fromPersistence(_id: string, _props: ActivityDataProps): ActivityData {
    throw new Error('Not implemented: ActivityData.fromPersistence');
  }
}
