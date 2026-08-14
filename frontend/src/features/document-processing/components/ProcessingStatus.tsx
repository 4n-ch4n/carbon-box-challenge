'use client';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';
import type { Upload } from '../types/upload.types';

/**
 * Barra de progreso mostrada dentro de UploadDetail mientras
 * `upload.status === 'PROCESSING'`. No hace su propio fetch: recibe el
 * Upload ya cargado por UploadDetail (que es quien hace polling via
 * useUpload).
 *
 * TODO: calcular el porcentaje con
 * `upload.processedRows && upload.totalRows ? (processedRows / totalRows) * 100 : 0`
 * y renderizar una barra (`<div style={{ width: `${percent}%` }} />` sobre
 * un contenedor con `overflow-hidden`). `totalRows`/`processedRows` pueden
 * ser `null` mientras el worker todavia no reporta progreso parcial — en
 * ese caso mostrar un estado indeterminado en vez de 0%.
 */
export function ProcessingStatus({ upload: _upload }: { upload: Upload }): React.JSX.Element {
  return (
    <TodoPlaceholder
      componentName="ProcessingStatus"
      hint="Barra de progreso a partir de upload.processedRows / upload.totalRows. Ver TODO en el archivo."
    />
  );
}
