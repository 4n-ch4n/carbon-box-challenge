'use client';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';

/**
 * Tabla de uploads en /uploads. Columnas: nombre de archivo, estado
 * (StatusBadge), fecha de subida, filas procesadas, link a detalle.
 * Paginacion de 10 items por pagina.
 *
 * TODO:
 *   1. `const [page, setPage] = useState(1)`.
 *   2. `const { data, isLoading } = useUploads(page, 10)` (desde
 *      '../api/uploadsApi').
 *   3. Mientras `isLoading`, renderizar el LoadingSpinner compartido.
 *   4. Tabla con una fila por `data.data`, usando el StatusBadge compartido
 *      para la columna de estado y `<Link href={`/uploads/${upload.id}`}>`
 *      para navegar al detalle.
 *   5. Controles de paginacion simples (Anterior/Siguiente) usando
 *      `data.total` y `data.limit` para calcular el total de paginas.
 */
export function UploadList(): React.JSX.Element {
  return (
    <TodoPlaceholder
      componentName="UploadList"
      hint="Tabla paginada con useUploads(page, 10), StatusBadge por fila y link a /uploads/:id. Ver TODO en el archivo."
    />
  );
}
