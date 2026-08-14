import type { Upload } from '@document-processing/domain/entities';

export interface UploadDetailResult {
  id: string;
  status: string;
  fileName: string;
  totalRows: number | null;
  processedRows: number | null;
  failedRows: number | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function toUploadDetailResult(upload: Upload): UploadDetailResult {
  return {
    id: upload.id,
    status: upload.status.value,
    fileName: upload.fileName.value,
    totalRows: upload.totalRows,
    processedRows: upload.processedRows,
    failedRows: upload.failedRows,
    errorMessage: upload.errorMessage,
    createdAt: upload.createdAt,
    updatedAt: upload.updatedAt,
  };
}
