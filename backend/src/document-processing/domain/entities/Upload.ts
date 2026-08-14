import { type Either, left, right } from '@shared/domain';
import { ValidationError } from '@shared/domain/errors';
import type { FileName } from '../value-objects';
import { UploadStatus, UploadStatusValue } from '../value-objects';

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

export class Upload {
  private constructor(
    public readonly id: string,
    private props: UploadProps,
  ) {}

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

  public static create(props: {
    fileName: FileName;
    fileUrl: string;
    userId: string;
  }): Either<ValidationError, Upload> {
    if (props.fileUrl.trim().length === 0) {
      return left(new ValidationError('File URL cannot be empty.'));
    }

    if (props.userId.trim().length === 0) {
      return left(new ValidationError('User id cannot be empty.'));
    }

    const now = new Date();

    return right(
      new Upload(crypto.randomUUID(), {
        fileName: props.fileName,
        fileUrl: props.fileUrl,
        status: UploadStatus.pending(),
        userId: props.userId,
        totalRows: null,
        processedRows: null,
        failedRows: null,
        errorMessage: null,
        createdAt: now,
        updatedAt: now,
      }),
    );
  }

  public static fromPersistence(id: string, props: UploadProps): Upload {
    return new Upload(id, props);
  }

  public markProcessing(): Either<ValidationError, void> {
    if (!this.canTransitionTo(UploadStatusValue.PROCESSING)) {
      return left(
        new ValidationError(`Cannot transition from ${this.status.value} to PROCESSING.`),
      );
    }

    this.props.status = UploadStatus.processing();
    this.props.updatedAt = new Date();

    return right(undefined);
  }

  public markCompleted(result: {
    totalRows: number;
    processedRows: number;
    failedRows: number;
  }): Either<ValidationError, void> {
    if (!this.canTransitionTo(UploadStatusValue.COMPLETED)) {
      return left(new ValidationError(`Cannot transition from ${this.status.value} to COMPLETED.`));
    }

    this.props.status = UploadStatus.completed();
    this.props.totalRows = result.totalRows;
    this.props.processedRows = result.processedRows;
    this.props.failedRows = result.failedRows;
    this.props.updatedAt = new Date();

    return right(undefined);
  }

  public markFailed(errorMessage: string): Either<ValidationError, void> {
    if (!this.canTransitionTo(UploadStatusValue.FAILED)) {
      return left(new ValidationError(`Cannot transition from ${this.status.value} to FAILED.`));
    }

    this.props.status = UploadStatus.failed();
    this.props.errorMessage = errorMessage;
    this.props.updatedAt = new Date();

    return right(undefined);
  }

  public canTransitionTo(next: UploadStatusValue): boolean {
    return this.status.canTransitionTo(next);
  }
}
