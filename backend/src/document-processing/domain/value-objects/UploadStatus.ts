import { type Either, left, right } from '@shared/domain/Either';
import { ValidationError } from '@shared/domain/errors/DomainError';
import { ValueObject } from '@shared/domain/ValueObject';

export enum UploadStatusValue {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

interface UploadStatusProps {
  value: UploadStatusValue;
}

export class UploadStatus extends ValueObject<UploadStatusProps> {
  private constructor(props: UploadStatusProps) {
    super(props);
  }

  public get value(): UploadStatusValue {
    return this.props['value'];
  }

  public static create(rawStatus: string): Either<ValidationError, UploadStatus> {
    if (!Object.values(UploadStatusValue).includes(rawStatus as UploadStatusValue)) {
      return left(new ValidationError(`Invalid upload status: "${rawStatus}".`));
    }

    return right(new UploadStatus({ value: rawStatus as UploadStatusValue }));
  }

  public static pending(): UploadStatus {
    return new UploadStatus({ value: UploadStatusValue.PENDING });
  }

  public static processing(): UploadStatus {
    return new UploadStatus({ value: UploadStatusValue.PROCESSING });
  }

  public static completed(): UploadStatus {
    return new UploadStatus({ value: UploadStatusValue.COMPLETED });
  }

  public static failed(): UploadStatus {
    return new UploadStatus({ value: UploadStatusValue.FAILED });
  }

  /**
   * Reglas de transicion validas. TODO (para quien implemente Upload):
   * usar este metodo dentro de Upload.markProcessing/markCompleted/markFailed
   * antes de mutar el estado, devolviendo un Either<ValidationError, void>
   * si la transicion no es valida.
   */
  public canTransitionTo(next: UploadStatusValue): boolean {
    const allowedTransitions: Record<UploadStatusValue, UploadStatusValue[]> = {
      [UploadStatusValue.PENDING]: [UploadStatusValue.PROCESSING, UploadStatusValue.FAILED],
      [UploadStatusValue.PROCESSING]: [UploadStatusValue.COMPLETED, UploadStatusValue.FAILED],
      [UploadStatusValue.COMPLETED]: [],
      [UploadStatusValue.FAILED]: [],
    };

    return allowedTransitions[this.value].includes(next);
  }
}
