export type UploadStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

/** Forma que devuelve GET /api/v1/uploads/:id y cada fila de GET /api/v1/uploads. */
export interface Upload {
  id: string;
  status: UploadStatus;
  fileName: string;
  totalRows: number | null;
  processedRows: number | null;
  failedRows: number | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Respuesta de POST /api/v1/uploads. */
export interface CreateUploadResponse {
  id: string;
  status: UploadStatus;
  fileName: string;
  createdAt: string;
}

/** Una fila de GET /api/v1/uploads/:id/results. */
export interface ActivityData {
  category: string;
  amount: number;
  unit: string;
  date: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
