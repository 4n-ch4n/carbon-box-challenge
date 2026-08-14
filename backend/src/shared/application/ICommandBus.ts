import type { Either } from '@shared/domain';

export interface ICommandBus {
  execute<TCommand, TResult>(command: TCommand): Promise<Either<Error, TResult>>;
}
