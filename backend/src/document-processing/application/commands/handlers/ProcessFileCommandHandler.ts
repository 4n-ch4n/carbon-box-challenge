import { FileProcessingService } from '@document-processing/application/services';
import type { ICommandHandler } from '@shared/application';
import type { Either } from '@shared/domain';
import { inject, injectable } from 'inversify';
import type { ProcessFileCommand } from '../objects';

@injectable()
export class ProcessFileCommandHandler implements ICommandHandler<ProcessFileCommand, void> {
  public constructor(
    @inject(FileProcessingService) private readonly fileProcessingService: FileProcessingService,
  ) {}

  public async execute(command: ProcessFileCommand): Promise<Either<Error, void>> {
    return this.fileProcessingService.process(command.uploadId);
  }
}
