import { apiClient } from '@/shared/lib/api-client';

import type { ActivityData } from '../types/upload.types';

export const getUploadResultsAction = async (id: string): Promise<{ data: ActivityData[] }> => {
  const response = await apiClient.get<{ data: ActivityData[] }>(`/uploads/${id}/results`);

  return response.data;
}
