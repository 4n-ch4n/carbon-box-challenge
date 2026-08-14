'use client';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';

/**
 * Tabla de resultados dentro de UploadDetail cuando
 * `upload.status === 'COMPLETED'`. Columnas: category, amount, unit, date.
 *
 * TODO: `const { data, isLoading } = useUploadResults(uploadId)` (desde
 * '../api/uploadsApi'), y renderizar `data.data` en una tabla simple.
 * `date` llega como string ISO desde el backend — formatear con
 * `new Date(row.date).toLocaleDateString()` o similar.
 */
export function ResultsTable({ uploadId: _uploadId }: { uploadId: string }): React.JSX.Element {
  return (
    <TodoPlaceholder
      componentName="ResultsTable"
      hint="Tabla de ActivityData con useUploadResults(uploadId). Ver TODO en el archivo."
    />
  );
}
