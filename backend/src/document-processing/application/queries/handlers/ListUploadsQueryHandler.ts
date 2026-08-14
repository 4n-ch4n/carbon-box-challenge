import { UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IUploadRepository } from '@document-processing/domain/repositories/IUploadRepository';
import type { IQueryHandler } from '@shared/application/IQueryHandler';
import type { Either } from '@shared/domain/Either';
import { inject, injectable } from 'inversify';
import type { ListUploadsQuery } from '../objects/ListUploadsQuery';
import type { UploadDetailResult } from './GetUploadByIdQueryHandler';

export interface ListUploadsResult {
  data: UploadDetailResult[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Responde GET /api/v1/uploads?page=&limit=.
 *
 * TODO: llamar a `uploadRepository.findMany({ userId, page, limit })`,
 * mapear cada Upload al mismo DTO que usa GetUploadByIdQueryHandler (evita
 * duplicar el mapeo — considera extraer un mapper compartido si el mapeo
 * crece), y devolver `right({ data, total, page, limit })`.
 */
@injectable()
export class ListUploadsQueryHandler implements IQueryHandler<ListUploadsQuery, ListUploadsResult> {
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
  ) {}

  public async execute(_query: ListUploadsQuery): Promise<Either<Error, ListUploadsResult>> {
    throw new Error('Not implemented: ListUploadsQueryHandler.execute');
  }
}
