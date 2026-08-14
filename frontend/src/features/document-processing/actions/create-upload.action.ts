import { apiClient } from '@/shared/lib/api-client';

import type { CreateUploadResponse } from '../types/upload.types';

export const createUploadAction = async (file: File): Promise<CreateUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<CreateUploadResponse>('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}
