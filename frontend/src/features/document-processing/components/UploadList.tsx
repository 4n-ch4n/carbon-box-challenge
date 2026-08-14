'use client';

import Link from 'next/link';
import { useState } from 'react';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { StatusBadge } from '@/shared/components/StatusBadge';

import { useUploads } from '../hooks/use-uploads';

const PAGE_SIZE = 10;

const formatRows = (processedRows: number | null, totalRows: number | null): string => {
  if (totalRows === null) return '-';
  return `${processedRows ?? 0} / ${totalRows}`;
};

export const UploadList = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useUploads(page, PAGE_SIZE);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        No se pudo cargar la lista de uploads. Intenta de nuevo.
      </p>
    );
  }

  if (data.data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">Todavia no subiste ningun archivo</p>
        <Link href="/uploads/new" className="mt-2 inline-block text-sm text-slate-900 underline">
          Subir el primero
        </Link>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                Archivo
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                Estado
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                Subido
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                Filas
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Detalle</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.data.map((upload) => (
              <tr key={upload.id} className="hover:bg-slate-50">
                <td className="max-w-xs truncate px-4 py-3 text-sm font-medium text-slate-900">{upload.fileName}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={upload.status} />
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {new Date(upload.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {formatRows(upload.processedRows, upload.totalRows)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/uploads/${upload.id}`} className="text-sm font-medium text-slate-900 underline">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Pagina {page} de {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
};
