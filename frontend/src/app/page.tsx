'use client';

import Link from 'next/link';

import { TodoPlaceholder } from '@/shared/components/TodoPlaceholder';

/**
 * Dashboard (/). Resumen general: total de uploads, completados, en
 * proceso y fallidos, mas un link a /uploads/new.
 *
 * TODO: la API no expone un endpoint de resumen dedicado — hay que
 * derivarlo de `useUploads(1, <limit alto>)` (desde
 * 'features/document-processing/api/uploadsApi') y contar por
 * `upload.status` en el cliente. Con un catalogo pequeno de uploads esto es
 * suficiente; si creciera, el siguiente paso natural es agregar un
 * GetUploadsSummaryQuery en el backend en vez de traer todo el listado.
 */
export default function DashboardPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <Link
          href="/uploads/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Subir nuevo archivo
        </Link>
      </div>

      <TodoPlaceholder
        componentName="Resumen de uploads"
        hint="4 tarjetas (total, completados, en proceso, fallidos) derivadas de useUploads(). Ver TODO en el archivo."
      />
    </div>
  );
}
