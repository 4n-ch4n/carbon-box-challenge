'use client';

import type { Upload } from '../types/upload.types';

export const ProcessingStatus = ({ upload }: { upload: Upload }) => {
  const { totalRows, processedRows } = upload;
  const percent =
    totalRows !== null && totalRows > 0
      ? Math.min(100, Math.round(((processedRows ?? 0) / totalRows) * 100))
      : null;

  return (
    <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-4">
      <div className="flex items-center justify-between text-sm text-blue-800">
        <span className="font-medium">Procesando el archivo...</span>
        <span>
          {percent !== null ? `${processedRows ?? 0} / ${totalRows} filas (${percent}%)` : 'Esto puede tardar unos segundos'}
        </span>
      </div>
      <div
        className="relative h-2 overflow-hidden rounded-full bg-blue-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
      >
        {percent !== null ? (
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        ) : (
          <div className="absolute inset-y-0 w-1/3 animate-indeterminate-bar rounded-full bg-blue-600" />
        )}
      </div>
    </div>
  );
};
