import type { Either } from '@shared/domain/Either';

export interface ICommandHandler<TCommand, TResult> {
  execute(command: TCommand): Promise<Either<Error, TResult>>;
}
