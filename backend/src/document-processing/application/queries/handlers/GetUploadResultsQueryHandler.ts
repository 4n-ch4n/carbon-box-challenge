import { ACTIVITY_DATA_REPOSITORY } from '@config/Symbols';
import type { IActivityDataRepository } from '@document-processing/domain/repositories';
import type { IQueryHandler } from '@shared/application';
import { type Either, right } from '@shared/domain';
import { inject, injectable } from 'inversify';
import type { GetUploadResultsQuery } from '../objects';

export interface ActivityDataResult {
  category: string;
  amount: number;
  unit: string;
  date: Date;
}

export interface GetUploadResultsResult {
  data: ActivityDataResult[];
}

@injectable()
export class GetUploadResultsQueryHandler
  implements IQueryHandler<GetUploadResultsQuery, GetUploadResultsResult>
{
  public constructor(
    @inject(ACTIVITY_DATA_REPOSITORY)
    private readonly activityDataRepository: IActivityDataRepository,
  ) {}

  public async execute(
    query: GetUploadResultsQuery,
  ): Promise<Either<Error, GetUploadResultsResult>> {
    const activityDataList = await this.activityDataRepository.findByUploadId(query.uploadId);

    return right({
      data: activityDataList.map((activityData) => ({
        category: activityData.category,
        amount: activityData.amount,
        unit: activityData.unit,
        date: activityData.date,
      })),
    });
  }
}
