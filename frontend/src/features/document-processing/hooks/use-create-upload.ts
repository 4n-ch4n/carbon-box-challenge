import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { createUploadAction } from '../actions/create-upload.action';
import type { CreateUploadResponse } from '../types/upload.types';

export const useCreateUpload = (): UseMutationResult<CreateUploadResponse, Error, File> => {
  return useMutation({
    mutationFn: createUploadAction,
  });
}
