'use client';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { StatCard } from '@/shared/components/StatCard';

import { useUploads } from '../hooks/use-uploads';

const SUMMARY_LIMIT = 1000;

export const UploadsSummary = (): React.JSX.Element => {
  const { data, isLoading, isError } = useUploads(1, SUMMARY_LIMIT);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        No se pudo cargar el resumen de uploads.
      </p>
    );
  }

  const completed = data.data.filter((upload) => upload.status === 'COMPLETED').length;
  const inProgress = data.data.filter((upload) => upload.status === 'PENDING' || upload.status === 'PROCESSING').length;
  const failed = data.data.filter((upload) => upload.status === 'FAILED').length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Total" value={data.total} accent="slate" />
      <StatCard label="Completados" value={completed} accent="green" />
      <StatCard label="En proceso" value={inProgress} accent="blue" />
      <StatCard label="Fallidos" value={failed} accent="red" />
    </div>
  );
};
