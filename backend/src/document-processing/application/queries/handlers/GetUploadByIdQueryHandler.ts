import { UPLOAD_REPOSITORY } from '@config/Symbols';
import type { IUploadRepository } from '@document-processing/domain/repositories';
import type { IQueryHandler } from '@shared/application';
import { type Either, left, right } from '@shared/domain';
import { NotFoundError } from '@shared/domain/errors';
import { inject, injectable } from 'inversify';
import type { GetUploadByIdQuery } from '../objects';
import { toUploadDetailResult, type UploadDetailResult } from '../results';

@injectable()
export class GetUploadByIdQueryHandler
  implements IQueryHandler<GetUploadByIdQuery, UploadDetailResult>
{
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
  ) {}

  public async execute(query: GetUploadByIdQuery): Promise<Either<Error, UploadDetailResult>> {
    const upload = await this.uploadRepository.findById(query.uploadId);

    if (upload === null) {
      return left(new NotFoundError(`Upload not found: ${query.uploadId}`));
    }

    return right(toUploadDetailResult(upload));
  }
}
