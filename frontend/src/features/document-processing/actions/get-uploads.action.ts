import { apiClient } from '@/shared/lib/api-client';

import type { PaginatedResponse, Upload } from '../types/upload.types';

export const getUploadsAction = async (page: number, limit: number): Promise<PaginatedResponse<Upload>> => {
  const response = await apiClient.get<PaginatedResponse<Upload>>('/uploads', {
    params: { page, limit },
  });

  return response.data;
}
