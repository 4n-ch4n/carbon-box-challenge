import type { Upload } from '@document-processing/domain/entities/Upload';
import type { UploadModel as PrismaUploadModel } from '../../../../generated/prisma/models.js';

/**
 * TODO:
 *   - toDomain: usar `Upload.fromPersistence(model.id, { fileName: FileName
 *     ya validado (o reconstruido sin re-validar), status: UploadStatus.create(model.status)
 *     reconstruido desde el enum de Prisma (values coinciden 1:1 con
 *     UploadStatusValue), ... })`.
 *   - toPersistence: aplanar el aggregate a la forma que espera
 *     `prisma.upload.create/update` (fileName.value, status.value, etc).
 */
export const PrismaUploadMapper = {
  toDomain(_model: PrismaUploadModel): Upload {
    throw new Error('Not implemented: PrismaUploadMapper.toDomain');
  },

  toPersistence(_upload: Upload): Omit<PrismaUploadModel, 'createdAt' | 'updatedAt'> {
    throw new Error('Not implemented: PrismaUploadMapper.toPersistence');
  },
};
