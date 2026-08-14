export class Left<L, R> {
  public readonly value: L;

  constructor(value: L) {
    this.value = value;
  }

  public isLeft(): this is Left<L, R> {
    return true;
  }

  public isRight(): this is Right<L, R> {
    return false;
  }

  public map<T>(_fn: (value: R) => T): Either<L, T> {
    return new Left<L, T>(this.value);
  }

  public fold<T>(onLeft: (value: L) => T, _onRight: (value: R) => T): T {
    return onLeft(this.value);
  }
}

export class Right<L, R> {
  public readonly value: R;

  constructor(value: R) {
    this.value = value;
  }

  public isLeft(): this is Left<L, R> {
    return false;
  }

  public isRight(): this is Right<L, R> {
    return true;
  }

  public map<T>(fn: (value: R) => T): Either<L, T> {
    return new Right<L, T>(fn(this.value));
  }

  public fold<T>(_onLeft: (value: L) => T, onRight: (value: R) => T): T {
    return onRight(this.value);
  }
}

export type Either<L, R> = Left<L, R> | Right<L, R>;

export const left = <L, R = never>(value: L): Either<L, R> => new Left<L, R>(value);

export const right = <R, L = never>(value: R): Either<L, R> => new Right<L, R>(value);
