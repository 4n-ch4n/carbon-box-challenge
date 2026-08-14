import { PRISMA_CLIENT } from '@config/Symbols';
import type { ActivityData } from '@document-processing/domain/entities/ActivityData';
import type { IActivityDataRepository } from '@document-processing/domain/repositories/IActivityDataRepository';
import { inject, injectable } from 'inversify';
import type { PrismaClient } from '../../../../generated/prisma/client';

/**
 * Implementacion de IActivityDataRepository sobre Prisma/PostgreSQL.
 *
 * TODO:
 *   - saveMany: `prisma.activityData.createMany({ data: activityDataList.map(PrismaActivityDataMapper.toPersistence) })`.
 *     createMany en vez de un loop de create() individuales: son decenas o
 *     cientos de filas por archivo, un insert por fila seria lento.
 *   - findByUploadId: `prisma.activityData.findMany({ where: { uploadId } })`,
 *     mapear cada resultado con PrismaActivityDataMapper.toDomain.
 */
@injectable()
export class PrismaActivityDataRepository implements IActivityDataRepository {
  public constructor(@inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  public async saveMany(_activityDataList: ActivityData[]): Promise<void> {
    throw new Error('Not implemented: PrismaActivityDataRepository.saveMany');
  }

  public async findByUploadId(_uploadId: string): Promise<ActivityData[]> {
    throw new Error('Not implemented: PrismaActivityDataRepository.findByUploadId');
  }
}
