import {
  CreateUploadCommandHandler,
  ProcessFileCommandHandler,
} from '@document-processing/application/commands/handlers';
import {
  GetUploadByIdQueryHandler,
  GetUploadResultsQueryHandler,
  ListUploadsQueryHandler,
} from '@document-processing/application/queries/handlers';
import { CsvParserService, FileProcessingService } from '@document-processing/application/services';
import {
  SqsMessageConsumer,
  SqsMessagePublisher,
} from '@document-processing/infrastructure/messaging';
import { getPrismaClient } from '@document-processing/infrastructure/persistence';
import {
  PrismaActivityDataRepository,
  PrismaUploadRepository,
} from '@document-processing/infrastructure/persistence/repositories';
import { S3FileStorage } from '@document-processing/infrastructure/storage';
import {
  CreateUploadController,
  GetUploadByIdController,
  GetUploadResultsController,
  ListUploadsController,
} from '@document-processing/presentation/controllers';
import { Container } from 'inversify';
import {
  ACTIVITY_DATA_REPOSITORY,
  FILE_STORAGE,
  MESSAGE_CONSUMER,
  MESSAGE_PUBLISHER,
  PRISMA_CLIENT,
  UPLOAD_REPOSITORY,
} from './Symbols';

const container = new Container();

container.bind(PRISMA_CLIENT).toDynamicValue(getPrismaClient);
container.bind(FILE_STORAGE).to(S3FileStorage).inSingletonScope();
container.bind(MESSAGE_PUBLISHER).to(SqsMessagePublisher).inSingletonScope();
container.bind(MESSAGE_CONSUMER).to(SqsMessageConsumer).inSingletonScope();

container.bind(UPLOAD_REPOSITORY).to(PrismaUploadRepository).inSingletonScope();
container.bind(ACTIVITY_DATA_REPOSITORY).to(PrismaActivityDataRepository).inSingletonScope();

container.bind(CreateUploadController).toSelf().inSingletonScope();
container.bind(GetUploadByIdController).toSelf().inSingletonScope();
container.bind(ListUploadsController).toSelf().inSingletonScope();
container.bind(GetUploadResultsController).toSelf().inSingletonScope();

container.bind(CsvParserService).toSelf().inSingletonScope();
container.bind(FileProcessingService).toSelf().inSingletonScope();

container.bind(CreateUploadCommandHandler).toSelf().inSingletonScope();
container.bind(ProcessFileCommandHandler).toSelf().inSingletonScope();

container.bind(GetUploadByIdQueryHandler).toSelf().inSingletonScope();
container.bind(ListUploadsQueryHandler).toSelf().inSingletonScope();
container.bind(GetUploadResultsQueryHandler).toSelf().inSingletonScope();

export { container };
