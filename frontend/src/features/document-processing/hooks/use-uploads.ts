import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { getUploadsAction } from '../actions/get-uploads.action';
import type { PaginatedResponse, Upload } from '../types/upload.types';

export const useUploads = (page: number, limit: number): UseQueryResult<PaginatedResponse<Upload>> => {
  return useQuery({
    queryKey: ['uploads', page, limit],
    queryFn: () => getUploadsAction(page, limit),
  });
}
