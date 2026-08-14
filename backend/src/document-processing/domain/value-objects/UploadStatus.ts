import { type Either, left, right } from '@shared/domain';
import { ValidationError } from '@shared/domain/errors';

export enum UploadStatusValue {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

interface UploadStatusProps {
  value: UploadStatusValue;
}

export class UploadStatus {
  private readonly props: UploadStatusProps;

  private constructor(props: UploadStatusProps) {
    this.props = Object.freeze(props);
  }

  public get value(): UploadStatusValue {
    return this.props['value'];
  }

  public equals(other: UploadStatus | null | undefined): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    return this.value === other.value;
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
