import { type Either, left, right } from '@shared/domain';
import { ValidationError } from '@shared/domain/errors';

export interface ActivityDataProps {
  uploadId: string;
  category: string;
  amount: number;
  unit: string;
  date: Date;
  createdAt: Date;
}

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

  public static create(props: {
    uploadId: string;
    category: string;
    amount: number;
    unit: string;
    date: Date;
  }): Either<ValidationError, ActivityData> {
    if (props.category.trim().length === 0) {
      return left(new ValidationError('Category cannot be empty.'));
    }

    if (props.unit.trim().length === 0) {
      return left(new ValidationError('Unit cannot be empty.'));
    }

    if (!Number.isFinite(props.amount) || props.amount <= 0) {
      return left(new ValidationError('Amount must be a positive number.'));
    }

    if (Number.isNaN(props.date.getTime())) {
      return left(new ValidationError('Date is not a valid date.'));
    }

    return right(
      new ActivityData(crypto.randomUUID(), {
        uploadId: props.uploadId,
        category: props.category,
        amount: props.amount,
        unit: props.unit,
        date: props.date,
        createdAt: new Date(),
      }),
    );
  }

  public static fromPersistence(id: string, props: ActivityDataProps): ActivityData {
    return new ActivityData(id, props);
  }
}
