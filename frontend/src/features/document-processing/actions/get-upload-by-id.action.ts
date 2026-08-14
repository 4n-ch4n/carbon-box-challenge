import { apiClient } from '@/shared/lib/api-client';

import type { Upload } from '../types/upload.types';

export const getUploadByIdAction = async (id: string): Promise<Upload> => {
  const response = await apiClient.get<Upload>(`/uploads/${id}`);

  return response.data;
}
