import { Upload } from '@document-processing/domain/entities';
import { FileName, UploadStatus } from '@document-processing/domain/value-objects';
import type { UploadModel as PrismaUploadModel } from '../../../../generated/prisma/models';

export const PrismaUploadMapper = {
  toDomain(model: PrismaUploadModel): Upload {
    return Upload.fromPersistence(model.id, {
      fileName: FileName.create(model.fileName).value as FileName,
      fileUrl: model.fileUrl,
      status: UploadStatus.create(model.status).value as UploadStatus,
      userId: model.userId,
      totalRows: model.totalRows,
      processedRows: model.processedRows,
      failedRows: model.failedRows,
      errorMessage: model.errorMessage,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });
  },

  toPersistence(upload: Upload): Omit<PrismaUploadModel, 'createdAt' | 'updatedAt'> {
    return {
      id: upload.id,
      fileName: upload.fileName.value,
      fileUrl: upload.fileUrl,
      status: upload.status.value,
      userId: upload.userId,
      totalRows: upload.totalRows,
      processedRows: upload.processedRows,
      failedRows: upload.failedRows,
      errorMessage: upload.errorMessage,
    };
  },
};
