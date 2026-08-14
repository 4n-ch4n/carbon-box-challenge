'use client';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';

/**
 * Formulario de subida en /uploads/new. Selector de archivo (o drag & drop)
 * restringido a .csv, con indicador de progreso mientras sube y redireccion
 * automatica a /uploads/:id cuando el backend confirma la creacion.
 *
 * TODO:
 *   1. `const [file, setFile] = useState<File | null>(null)` + un
 *      `<input type="file" accept=".csv" onChange={...} />`. Validar
 *      `file.name.endsWith('.csv')` antes de aceptarlo (el backend tambien
 *      valida, pero un error temprano en el cliente es mejor UX).
 *   2. Para drag & drop: `onDragOver` (preventDefault) + `onDrop` leyendo
 *      `event.dataTransfer.files[0]`.
 *   3. `const { mutate, isPending } = useCreateUpload()` (desde
 *      '../api/uploadsApi'). En el submit,
 *      `mutate(file, { onSuccess: (result) => router.push(`/uploads/${result.id}`) })`
 *      usando `useRouter` de 'next/navigation'.
 *   4. Mientras `isPending`, deshabilitar el boton y mostrar un indicador de
 *      progreso (puede ser tan simple como el LoadingSpinner compartido).
 */
export function UploadForm(): React.JSX.Element {
  return (
    <TodoPlaceholder
      componentName="UploadForm"
      hint="Selector .csv + drag&drop, useCreateUpload() y redireccion a /uploads/:id. Ver TODO en el archivo."
    />
  );
}
