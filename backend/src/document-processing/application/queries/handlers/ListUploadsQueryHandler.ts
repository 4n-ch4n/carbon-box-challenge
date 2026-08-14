import { UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IUploadRepository } from '@document-processing/domain/repositories';
import type { IQueryHandler } from '@shared/application';
import { type Either, right } from '@shared/domain';
import { inject, injectable } from 'inversify';
import type { ListUploadsQuery } from '../objects';
import { toUploadDetailResult, type UploadDetailResult } from '../results';

export interface ListUploadsResult {
  data: UploadDetailResult[];
  total: number;
  page: number;
  limit: number;
}

@injectable()
export class ListUploadsQueryHandler implements IQueryHandler<ListUploadsQuery, ListUploadsResult> {
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
  ) {}

  public async execute(query: ListUploadsQuery): Promise<Either<Error, ListUploadsResult>> {
    const { data, total } = await this.uploadRepository.findMany({
      userId: query.userId,
      page: query.page,
      limit: query.limit,
    });

    return right({
      data: data.map((upload) => toUploadDetailResult(upload)),
      total: total,
      page: query.page,
      limit: query.limit,
    });
  }
}
