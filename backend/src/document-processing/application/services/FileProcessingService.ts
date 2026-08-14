import { ACTIVITY_DATA_REPOSITORY, FILE_STORAGE, UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IActivityDataRepository } from '@document-processing/domain/repositories/IActivityDataRepository';
import type { IFileStorage } from '@document-processing/domain/repositories/IFileStorage';
import type { IUploadRepository } from '@document-processing/domain/repositories/IUploadRepository';
import type { Either } from '@shared/domain/Either';
import { inject, injectable } from 'inversify';
import { CsvParserService } from './CsvParserService';

/**
 * Orquestacion completa del procesamiento de un archivo (pasos 6-9 del
 * flujo del enunciado), invocada por ProcessFileCommandHandler desde el
 * worker:
 *   1. Buscar el Upload por id (IUploadRepository.findById). Si no existe,
 *      Left(NotFoundError).
 *   2. upload.markProcessing() y persistir ese cambio de estado
 *      (IUploadRepository.update) — asi el frontend, que hace polling, ve
 *      el estado PROCESSING mientras esto corre.
 *   3. Descargar el archivo (IFileStorage.download) usando upload.fileUrl.
 *   4. Parsear con CsvParserService.parse().
 *   5. Guardar las filas validas (IActivityDataRepository.saveMany).
 *   6. upload.markCompleted({ totalRows, processedRows, failedRows }) y
 *      persistir. Si el parseo devolvio Left (archivo no parseable en
 *      absoluto), en cambio upload.markFailed(errorMessage).
 *
 * Separar esto en su propio servicio (en vez de hacerlo directo en el
 * command handler) es lo que permite testear la orquestacion completa con
 * mocks de los tres repositorios, sin levantar SQS ni Fastify.
 */
@injectable()
export class FileProcessingService {
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
    @inject(ACTIVITY_DATA_REPOSITORY)
    private readonly activityDataRepository: IActivityDataRepository,
    @inject(FILE_STORAGE) private readonly fileStorage: IFileStorage,
    @inject(CsvParserService) private readonly csvParserService: CsvParserService,
  ) {}

  public async process(_uploadId: string): Promise<Either<Error, void>> {
    throw new Error('Not implemented: FileProcessingService.process');
  }
}
