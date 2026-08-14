import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { getUploadByIdAction } from '../actions/get-upload-by-id.action';
import type { Upload } from '../types/upload.types';

export const useUpload = (id: string): UseQueryResult<Upload> => {
  return useQuery({
    queryKey: ['uploads', id],
    queryFn: () => getUploadByIdAction(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'PENDING' || status === 'PROCESSING' ? 3000 : false;
    },
  });
}
