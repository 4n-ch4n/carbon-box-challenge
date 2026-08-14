import { PRISMA_CLIENT } from '@config/Symbols';
import type { ActivityData } from '@document-processing/domain/entities';
import type { IActivityDataRepository } from '@document-processing/domain/repositories';
import { inject, injectable } from 'inversify';
import type { PrismaClient } from '../../../../generated/prisma/client';
import { PrismaActivityDataMapper } from '../mappers/PrismaActivityDataMapper';

@injectable()
export class PrismaActivityDataRepository implements IActivityDataRepository {
  public constructor(@inject(PRISMA_CLIENT) private readonly prisma: PrismaClient) {}

  public async saveMany(activityDataList: ActivityData[]): Promise<void> {
    await this.prisma.activityData.createMany({
      data: activityDataList.map((activityData) =>
        PrismaActivityDataMapper.toPersistence(activityData),
      ),
    });
  }

  public async findByUploadId(uploadId: string): Promise<ActivityData[]> {
    const models = await this.prisma.activityData.findMany({ where: { uploadId } });

    return models.map((model) => PrismaActivityDataMapper.toDomain(model));
  }
}
