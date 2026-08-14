import { ACTIVITY_DATA_REPOSITORY, FILE_STORAGE, UPLOAD_REPOSITORY } from '@config/Symbols';
import type {
  IActivityDataRepository,
  IFileStorage,
  IUploadRepository,
} from '@document-processing/domain/repositories';
import { type Either, left, right } from '@shared/domain';
import { NotFoundError } from '@shared/domain/errors';
import { inject, injectable } from 'inversify';
import { CsvParserService } from './CsvParserService';

@injectable()
export class FileProcessingService {
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
    @inject(ACTIVITY_DATA_REPOSITORY)
    private readonly activityDataRepository: IActivityDataRepository,
    @inject(FILE_STORAGE) private readonly fileStorage: IFileStorage,
    @inject(CsvParserService) private readonly csvParserService: CsvParserService,
  ) {}

  public async process(uploadId: string): Promise<Either<Error, void>> {
    const upload = await this.uploadRepository.findById(uploadId);

    if (upload === null) {
      return left(new NotFoundError(`Upload not found: ${uploadId}`));
    }

    const markProcessingResult = upload.markProcessing();

    if (markProcessingResult.isLeft()) {
      return left(markProcessingResult.value);
    }

    await this.uploadRepository.update(upload);

    const fileBuffer = await this.fileStorage.download(upload.fileUrl);
    const parseResult = this.csvParserService.parse(fileBuffer, upload.id);

    if (parseResult.isLeft()) {
      const markFailedResult = upload.markFailed(parseResult.value.message);

      if (markFailedResult.isLeft()) {
        return left(markFailedResult.value);
      }

      await this.uploadRepository.update(upload);

      return left(parseResult.value);
    }

    const { validRows, invalidRowsCount, totalRows } = parseResult.value;

    await this.activityDataRepository.saveMany(validRows);

    const markCompletedResult = upload.markCompleted({
      totalRows: totalRows,
      processedRows: validRows.length,
      failedRows: invalidRowsCount,
    });

    if (markCompletedResult.isLeft()) {
      return left(markCompletedResult.value);
    }

    await this.uploadRepository.update(upload);

    return right(undefined);
  }
}
