import { type Either, left, right } from '@shared/domain';
import { ValidationError } from '@shared/domain/errors';

interface FileNameProps {
  value: string;
}

const CSV_EXTENSION = '.csv';

export class FileName {
  private readonly props: FileNameProps;

  private constructor(props: FileNameProps) {
    this.props = Object.freeze(props);
  }

  public get value(): string {
    return this.props['value'];
  }

  public equals(other: FileName | null | undefined): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    return this.value === other.value;
  }

  public static create(rawFileName: string): Either<ValidationError, FileName> {
    const trimmed = rawFileName.trim();

    if (trimmed.length === 0) {
      return left(new ValidationError('File name cannot be empty.'));
    }

    if (!trimmed.toLowerCase().endsWith(CSV_EXTENSION)) {
      return left(new ValidationError('File name must have a .csv extension.'));
    }

    return right(new FileName({ value: trimmed }));
  }
}
