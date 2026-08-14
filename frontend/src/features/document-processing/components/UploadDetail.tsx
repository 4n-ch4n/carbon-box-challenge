'use client';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { StatusBadge } from '@/shared/components/StatusBadge';

import { useUpload } from '../hooks/use-upload';
import { ProcessingStatus } from './ProcessingStatus';
import { ResultsTable } from './ResultsTable';

export const UploadDetail = ({ id }: { id: string }): React.JSX.Element => {
  const { data: upload, isLoading, isError } = useUpload(id);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !upload) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        No se pudo cargar este upload. Puede que no exista o haya sido eliminado.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{upload.fileName}</h1>
          <p className="mt-1 text-sm text-slate-500">Subido el {new Date(upload.createdAt).toLocaleString()}</p>
        </div>
        <StatusBadge status={upload.status} />
      </div>

      {upload.status === 'PENDING' && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-500" aria-hidden="true" />
          En cola, esperando a que el worker empiece a procesarlo.
        </div>
      )}

      {upload.status === 'PROCESSING' && <ProcessingStatus upload={upload} />}

      {upload.status === 'COMPLETED' && <ResultsTable uploadId={upload.id} />}

      {upload.status === 'FAILED' && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-medium">El procesamiento fallo.</p>
          <p className="mt-1">{upload.errorMessage ?? 'No se registro un motivo especifico.'}</p>
        </div>
      )}
    </div>
  );
};
