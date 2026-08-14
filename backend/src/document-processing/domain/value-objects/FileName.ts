import { type Either, left, right } from '@shared/domain/Either';
import { ValidationError } from '@shared/domain/errors/DomainError';
import { ValueObject } from '@shared/domain/ValueObject';

interface FileNameProps {
  value: string;
}

const CSV_EXTENSION = '.csv';

export class FileName extends ValueObject<FileNameProps> {
  private constructor(props: FileNameProps) {
    super(props);
  }

  public get value(): string {
    return this.props['value'];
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
