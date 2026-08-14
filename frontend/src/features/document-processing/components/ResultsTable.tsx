'use client';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';

import { useUploadResults } from '../hooks/use-upload-results';

const formatAmount = (amount: number): string =>
  new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(amount);

const formatDate = (isoDate: string): string =>
  new Date(isoDate).toLocaleDateString('es-CO', { timeZone: 'UTC' });

export const ResultsTable = ({ uploadId }: { uploadId: string }): React.JSX.Element => {
  const { data, isLoading, isError } = useUploadResults(uploadId);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        No se pudieron cargar los resultados. Intenta de nuevo.
      </p>
    );
  }

  if (data.data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">No hay filas validas para mostrar.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Categoria
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-500">
              Cantidad
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Unidad
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Fecha
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {data.data.map((row, index) => (
            <tr key={index} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-sm font-medium text-slate-900">{row.category}</td>
              <td className="px-4 py-3 text-right text-sm text-slate-500">{formatAmount(row.amount)}</td>
              <td className="px-4 py-3 text-sm text-slate-500">{row.unit}</td>
              <td className="px-4 py-3 text-sm text-slate-500">{formatDate(row.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
