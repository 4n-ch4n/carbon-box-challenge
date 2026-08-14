import type { ActivityData } from '../entities/ActivityData';

export interface IActivityDataRepository {
  saveMany(activityDataList: ActivityData[]): Promise<void>;
  findByUploadId(uploadId: string): Promise<ActivityData[]>;
}
