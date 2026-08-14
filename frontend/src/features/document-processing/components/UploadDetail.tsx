'use client';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';

/**
 * Pagina de detalle /uploads/:id. Orquesta el resto de componentes del
 * feature segun el estado del upload:
 *   - Header con nombre de archivo, fecha, StatusBadge.
 *   - Si PROCESSING: <ProcessingStatus upload={upload} />.
 *   - Si COMPLETED: <ResultsTable uploadId={id} />.
 *   - Si FAILED: mostrar `upload.errorMessage` en un mensaje de error claro.
 *   - Boton "Volver a la lista" -> Link a /uploads.
 *
 * TODO: `const { data: upload, isLoading } = useUpload(id)` (desde
 * '../api/uploadsApi'). El polling automatico cada 3s mientras
 * PROCESSING ya lo resuelve el propio hook (`refetchInterval`), este
 * componente solo necesita leer `upload.status` y decidir que renderizar.
 */
export function UploadDetail({ id: _id }: { id: string }): React.JSX.Element {
  return (
    <TodoPlaceholder
      componentName="UploadDetail"
      hint="Orquesta ProcessingStatus / ResultsTable segun upload.status, usando useUpload(id). Ver TODO en el archivo."
    />
  );
}
