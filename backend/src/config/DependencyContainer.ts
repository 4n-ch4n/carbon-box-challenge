import { CreateUploadCommandHandler } from '@document-processing/application/commands/handlers/CreateUploadCommandHandler';
import { ProcessFileCommandHandler } from '@document-processing/application/commands/handlers/ProcessFileCommandHandler';
import { GetUploadByIdQueryHandler } from '@document-processing/application/queries/handlers/GetUploadByIdQueryHandler';
import { GetUploadResultsQueryHandler } from '@document-processing/application/queries/handlers/GetUploadResultsQueryHandler';
import { ListUploadsQueryHandler } from '@document-processing/application/queries/handlers/ListUploadsQueryHandler';
import { CsvParserService } from '@document-processing/application/services/CsvParserService';
import { FileProcessingService } from '@document-processing/application/services/FileProcessingService';
import { SqsMessageConsumer } from '@document-processing/infrastructure/messaging/SqsMessageConsumer';
import { SqsMessagePublisher } from '@document-processing/infrastructure/messaging/SqsMessagePublisher';
import { getPrismaClient } from '@document-processing/infrastructure/persistence/PrismaClientFactory';
import { PrismaActivityDataRepository } from '@document-processing/infrastructure/persistence/repositories/PrismaActivityDataRepository';
import { PrismaUploadRepository } from '@document-processing/infrastructure/persistence/repositories/PrismaUploadRepository';
import { S3FileStorage } from '@document-processing/infrastructure/storage/S3FileStorage';
import { CreateUploadController } from '@document-processing/presentation/controllers/CreateUploadController';
import { GetUploadByIdController } from '@document-processing/presentation/controllers/GetUploadByIdController';
import { GetUploadResultsController } from '@document-processing/presentation/controllers/GetUploadResultsController';
import { ListUploadsController } from '@document-processing/presentation/controllers/ListUploadsController';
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
