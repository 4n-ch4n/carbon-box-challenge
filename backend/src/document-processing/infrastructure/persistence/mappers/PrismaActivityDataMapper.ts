import { ActivityData } from '@document-processing/domain/entities';
import type { ActivityDataModel as PrismaActivityDataModel } from '../../../../generated/prisma/models';

export const PrismaActivityDataMapper = {
  toDomain(model: PrismaActivityDataModel): ActivityData {
    return ActivityData.fromPersistence(model.id, {
      uploadId: model.uploadId,
      category: model.category,
      amount: model.amount,
      unit: model.unit,
      date: model.date,
      createdAt: model.createdAt,
    });
  },

  toPersistence(activityData: ActivityData): Omit<PrismaActivityDataModel, 'createdAt'> {
    return {
      id: activityData.id,
      uploadId: activityData.uploadId,
      category: activityData.category,
      amount: activityData.amount,
      unit: activityData.unit,
      date: activityData.date,
    };
  },
};
