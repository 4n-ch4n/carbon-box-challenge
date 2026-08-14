import { FileProcessingService } from '@document-processing/application/services/FileProcessingService';
import type { ICommandHandler } from '@shared/application/ICommandHandler';
import type { Either } from '@shared/domain/Either';
import { inject, injectable } from 'inversify';
import type { ProcessFileCommand } from '../objects/ProcessFileCommand';

/**
 * Punto de entrada del worker (pasos 6-9 del flujo del enunciado). Es
 * deliberadamente delgado: toda la orquestacion de
 * "descargar -> parsear -> validar -> guardar -> actualizar estado" vive en
 * FileProcessingService, para que ese proceso se pueda testear sin pasar
 * por el mecanismo de mensajeria.
 *
 * TODO: delegar a `this.fileProcessingService.process(command.uploadId)` y
 * devolver su resultado. Ver services/FileProcessingService.ts.
 */
@injectable()
export class ProcessFileCommandHandler implements ICommandHandler<ProcessFileCommand, void> {
  public constructor(
    @inject(FileProcessingService) private readonly fileProcessingService: FileProcessingService,
  ) {}

  public async execute(_command: ProcessFileCommand): Promise<Either<Error, void>> {
    throw new Error('Not implemented: ProcessFileCommandHandler.execute');
  }
}
