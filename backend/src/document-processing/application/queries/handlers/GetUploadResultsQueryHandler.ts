import { ACTIVITY_DATA_REPOSITORY } from '@config/Symbols';
import type { IActivityDataRepository } from '@document-processing/domain/repositories/IActivityDataRepository';
import type { IQueryHandler } from '@shared/application/IQueryHandler';
import type { Either } from '@shared/domain/Either';
import { inject, injectable } from 'inversify';
import type { GetUploadResultsQuery } from '../objects/GetUploadResultsQuery';

export interface ActivityDataResult {
  category: string;
  amount: number;
  unit: string;
  date: Date;
}

export interface GetUploadResultsResult {
  data: ActivityDataResult[];
}

/**
 * Responde GET /api/v1/uploads/:id/results.
 *
 * TODO: llamar a `activityDataRepository.findByUploadId(query.uploadId)` y
 * mapear cada ActivityData al DTO { category, amount, unit, date } que pide
 * el enunciado. No valida que el Upload exista (ese chequeo ya lo hace el
 * frontend al llegar aqui solo cuando status === COMPLETED); si se quiere
 * mas estricto, se puede inyectar tambien IUploadRepository y devolver
 * NotFoundError cuando no exista.
 */
@injectable()
export class GetUploadResultsQueryHandler
  implements IQueryHandler<GetUploadResultsQuery, GetUploadResultsResult>
{
  public constructor(
    @inject(ACTIVITY_DATA_REPOSITORY)
    private readonly activityDataRepository: IActivityDataRepository,
  ) {}

  public async execute(
    _query: GetUploadResultsQuery,
  ): Promise<Either<Error, GetUploadResultsResult>> {
    throw new Error('Not implemented: GetUploadResultsQueryHandler.execute');
  }
}
