import type { Upload } from '../entities/Upload';

export interface ListUploadsFilter {
  userId: string;
  page: number;
  limit: number;
}

export interface ListUploadsResult {
  data: Upload[];
  total: number;
}

export interface IUploadRepository {
  save(upload: Upload): Promise<void>;
  update(upload: Upload): Promise<void>;
  findById(id: string): Promise<Upload | null>;
  findMany(filter: ListUploadsFilter): Promise<ListUploadsResult>;
}
