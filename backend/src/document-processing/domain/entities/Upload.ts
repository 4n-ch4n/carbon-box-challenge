import { AggregateRoot } from '@shared/domain/AggregateRoot';
import type { Either } from '@shared/domain/Either';
import type { ValidationError } from '@shared/domain/errors/DomainError';
import type { FileName } from '../value-objects/FileName';
import type { UploadStatus, UploadStatusValue } from '../value-objects/UploadStatus';

export interface UploadProps {
  fileName: FileName;
  fileUrl: string;
  status: UploadStatus;
  userId: string;
  totalRows: number | null;
  processedRows: number | null;
  failedRows: number | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Aggregate root del bounded context. Representa un archivo subido y todo
 * su ciclo de vida de procesamiento (PENDING -> PROCESSING -> COMPLETED |
 * FAILED). Es el unico punto de entrada para mutar ese estado: nadie fuera
 * de esta clase deberia hacer `upload.status = ...` directamente (por eso
 * los props no se exponen mutables, solo a traves de getters + los metodos
 * de abajo).
 *
 * TODO: implementar siguiendo el patron "factory estatico + Either" que ya
 * usan FileName y UploadStatus:
 *   - static create(props): Either<ValidationError, Upload>  — para un
 *     Upload nuevo (genera id con uuid, status = UploadStatus.pending()).
 *   - static fromPersistence(props & { id }): Upload  — reconstruye desde
 *     la base de datos sin volver a validar (los datos ya son validos si
 *     vinieron de la DB). Lo usa PrismaUploadMapper.toDomain().
 *   - markProcessing() / markCompleted(totalRows, processedRows, failedRows)
 *     / markFailed(errorMessage): Either<ValidationError, void>  — cada uno
 *     debe usar `this.status.canTransitionTo(...)` (ver UploadStatus) antes
 *     de mutar, y devolver Left si la transicion no es valida.
 */
export class Upload extends AggregateRoot<string> {
  private props: UploadProps;

  private constructor(id: string, props: UploadProps) {
    super(id);
    this.props = props;
  }

  public get fileName(): FileName {
    return this.props.fileName;
  }

  public get fileUrl(): string {
    return this.props.fileUrl;
  }

  public get status(): UploadStatus {
    return this.props.status;
  }

  public get userId(): string {
    return this.props.userId;
  }

  public get totalRows(): number | null {
    return this.props.totalRows;
  }

  public get processedRows(): number | null {
    return this.props.processedRows;
  }

  public get failedRows(): number | null {
    return this.props.failedRows;
  }

  public get errorMessage(): string | null {
    return this.props.errorMessage;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public static create(_props: {
    fileName: FileName;
    fileUrl: string;
    userId: string;
  }): Either<ValidationError, Upload> {
    throw new Error('Not implemented: Upload.create');
  }

  public static fromPersistence(_id: string, _props: UploadProps): Upload {
    throw new Error('Not implemented: Upload.fromPersistence');
  }

  public markProcessing(): Either<ValidationError, void> {
    throw new Error('Not implemented: Upload.markProcessing');
  }

  public markCompleted(_result: {
    totalRows: number;
    processedRows: number;
    failedRows: number;
  }): Either<ValidationError, void> {
    throw new Error('Not implemented: Upload.markCompleted');
  }

  public markFailed(_errorMessage: string): Either<ValidationError, void> {
    throw new Error('Not implemented: Upload.markFailed');
  }

  /** Util para pre-validar transiciones antes de intentarlas. */
  public canTransitionTo(next: UploadStatusValue): boolean {
    return this.status.canTransitionTo(next);
  }
}
