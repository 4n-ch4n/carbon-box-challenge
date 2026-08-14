import type { ActivityData } from '@document-processing/domain/entities';
import type { ActivityDataModel as PrismaActivityDataModel } from '../../../../generated/prisma/models';

export const PrismaActivityDataMapper = {
  toDomain(_model: PrismaActivityDataModel): ActivityData {
    throw new Error('Not implemented: PrismaActivityDataMapper.toDomain');
  },

  toPersistence(_activityData: ActivityData): Omit<PrismaActivityDataModel, 'createdAt'> {
    throw new Error('Not implemented: PrismaActivityDataMapper.toPersistence');
  },
};
