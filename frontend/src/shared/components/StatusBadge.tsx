import clsx from 'clsx';

import type { UploadStatus } from '@/features/document-processing/types/upload.types';

/** Colores segun el enunciado: PENDING amarillo, PROCESSING azul, COMPLETED verde, FAILED rojo. */
const STATUS_STYLES: Record<UploadStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }: { status: UploadStatus }): React.JSX.Element {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        STATUS_STYLES[status],
      )}
    >
      {status}
    </span>
  );
}
