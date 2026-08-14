import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { getUploadResultsAction } from '../actions/get-upload-results.action';
import type { ActivityData } from '../types/upload.types';

export const useUploadResults = (id: string): UseQueryResult<{ data: ActivityData[] }> => {
  return useQuery({
    queryKey: ['uploads', id, 'results'],
    queryFn: () => getUploadResultsAction(id),
  });
}
