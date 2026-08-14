import { FILE_STORAGE, MESSAGE_PUBLISHER, UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IFileStorage } from '@document-processing/domain/repositories/IFileStorage';
import type { IUploadRepository } from '@document-processing/domain/repositories/IUploadRepository';
import type { ICommandHandler } from '@shared/application/ICommandHandler';
import type { Either } from '@shared/domain/Either';
import type { IMessagePublisher } from '@shared/infrastructure/messaging/IMessagePublisher';
import { inject, injectable } from 'inversify';
import type { CreateUploadCommand } from '../objects/CreateUploadCommand';

export interface CreateUploadResult {
  id: string;
  status: string;
  fileName: string;
  createdAt: Date;
}

/**
 * Orquesta el paso 2-5 del flujo descrito en el enunciado:
 *   1. Validar el nombre de archivo (FileName.create).
 *   2. Subir el archivo a S3/LocalStack (IFileStorage.upload).
 *   3. Crear el agregado Upload en estado PENDING (Upload.create) y
 *      persistirlo (IUploadRepository.save).
 *   4. Publicar un ProcessFileCommand en la cola SQS (IMessagePublisher)
 *      para que el worker lo recoja de forma asincrona.
 *   5. Devolver { id, status, fileName, createdAt } — es exactamente el
 *      response del endpoint POST /api/v1/uploads.
 *
 * TODO: implementar el cuerpo. Cada dependencia inyectada ya esta
 * disponible via constructor; usar Either en cada paso que pueda fallar
 * (FileName.create ya devuelve uno) y agregar `return left(...)` en el
 * primer paso que falle, sin usar try/catch.
 */
@injectable()
export class CreateUploadCommandHandler
  implements ICommandHandler<CreateUploadCommand, CreateUploadResult>
{
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
    @inject(FILE_STORAGE) private readonly fileStorage: IFileStorage,
    @inject(MESSAGE_PUBLISHER) private readonly messagePublisher: IMessagePublisher,
  ) {}

  public async execute(_command: CreateUploadCommand): Promise<Either<Error, CreateUploadResult>> {
    throw new Error('Not implemented: CreateUploadCommandHandler.execute');
  }
}
