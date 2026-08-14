import { PRISMA_CLIENT } from '@config/Symbols';
import type { Upload } from '@document-processing/domain/entities/Upload';
import type {
  IUploadRepository,
  ListUploadsFilter,
  ListUploadsResult,
} from '@document-processing/domain/repositories/IUploadRepository';
import { inject, injectable } from 'inversify';
import type { PrismaClient } from '../../../../generated/prisma/client';

/**
 * Implementacion de IUploadRepository sobre Prisma/PostgreSQL.
 *
 * TODO: implementar cada metodo delegando el mapeo a PrismaUploadMapper:
 *   - save: `prisma.upload.create({ data: PrismaUploadMapper.toPersistence(upload) })`.
 *   - update: `prisma.upload.update({ where: { id: upload.id }, data: ... })`.
 *   - findById: `prisma.upload.findUnique({ where: { id } })`, mapear con
 *     toDomain si existe, devolver null si no.
 *   - findMany: usar `skip`/`take` para paginar segun filter.page/limit,
 *     `where: { userId }`, y un `prisma.upload.count()` en paralelo para el
 *     `total` (Promise.all evita dos round-trips secuenciales).
 */
@injectable()
export class PrismaUploadRepository implements IUploadRepository {
  public constructor(@inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  public async save(_upload: Upload): Promise<void> {
    throw new Error('Not implemented: PrismaUploadRepository.save');
  }

  public async update(_upload: Upload): Promise<void> {
    throw new Error('Not implemented: PrismaUploadRepository.update');
  }

  public async findById(_id: string): Promise<Upload | null> {
    throw new Error('Not implemented: PrismaUploadRepository.findById');
  }

  public async findMany(_filter: ListUploadsFilter): Promise<ListUploadsResult> {
    throw new Error('Not implemented: PrismaUploadRepository.findMany');
  }
}
