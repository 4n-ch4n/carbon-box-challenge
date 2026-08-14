import { UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IUploadRepository } from '@document-processing/domain/repositories/IUploadRepository';
import type { IQueryHandler } from '@shared/application/IQueryHandler';
import type { Either } from '@shared/domain/Either';
import { inject, injectable } from 'inversify';
import type { GetUploadByIdQuery } from '../objects/GetUploadByIdQuery';

export interface UploadDetailResult {
  id: string;
  status: string;
  fileName: string;
  totalRows: number | null;
  processedRows: number | null;
  failedRows: number | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Responde GET /api/v1/uploads/:id.
 *
 * TODO: buscar el Upload con `uploadRepository.findById(query.uploadId)`.
 * Si es null, devolver `left(new NotFoundError(...))` — BaseController lo
 * traduce automaticamente a un 404. Si existe, mapear la entidad de dominio
 * al DTO de arriba y devolver `right(dto)`.
 */
@injectable()
export class GetUploadByIdQueryHandler
  implements IQueryHandler<GetUploadByIdQuery, UploadDetailResult>
{
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
  ) {}

  public async execute(_query: GetUploadByIdQuery): Promise<Either<Error, UploadDetailResult>> {
    throw new Error('Not implemented: GetUploadByIdQueryHandler.execute');
  }
}
