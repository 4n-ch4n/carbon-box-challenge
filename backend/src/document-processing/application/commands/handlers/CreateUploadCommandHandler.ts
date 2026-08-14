import { FILE_STORAGE, MESSAGE_PUBLISHER, UPLOAD_REPOSITORY } from '@config/Symbols';
import { Upload } from '@document-processing/domain/entities';
import type { IFileStorage, IUploadRepository } from '@document-processing/domain/repositories';
import { FileName } from '@document-processing/domain/value-objects';
import type { ICommandHandler } from '@shared/application';
import { type Either, left, right } from '@shared/domain';
import type { IMessagePublisher } from '@shared/infrastructure/messaging';
import { inject, injectable } from 'inversify';
import type { CreateUploadCommand, ProcessFileCommand } from '../objects';

export interface CreateUploadResult {
  id: string;
  status: string;
  fileName: string;
  createdAt: Date;
}

@injectable()
export class CreateUploadCommandHandler
  implements ICommandHandler<CreateUploadCommand, CreateUploadResult>
{
  public constructor(
    @inject(UPLOAD_REPOSITORY) private readonly uploadRepository: IUploadRepository,
    @inject(FILE_STORAGE) private readonly fileStorage: IFileStorage,
    @inject(MESSAGE_PUBLISHER)
    private readonly messagePublisher: IMessagePublisher<ProcessFileCommand>,
  ) {}

  public async execute(command: CreateUploadCommand): Promise<Either<Error, CreateUploadResult>> {
    const fileName = FileName.create(command.fileName);

    if (fileName.isLeft()) {
      return left(fileName.value);
    }

    const key = `${crypto.randomUUID()}-${fileName.value.value}`;

    const fileUrl = await this.fileStorage.upload({
      key: key,
      body: command.fileContent,
      contentType: 'text/csv',
    });

    const upload = Upload.create({
      fileName: fileName.value,
      fileUrl: fileUrl,
      userId: command.userId,
    });

    if (upload.isLeft()) {
      return left(upload.value);
    }

    await this.uploadRepository.save(upload.value);
    await this.messagePublisher.publish({ uploadId: upload.value.id });

    return right({
      id: upload.value.id,
      status: upload.value.status.value,
      fileName: upload.value.fileName.value,
      createdAt: upload.value.createdAt,
    });
  }
}
