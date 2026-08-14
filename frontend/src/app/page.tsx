import Link from 'next/link';

import { UploadsSummary } from '@/features/document-processing/components/UploadsSummary';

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

      <UploadsSummary />
    </div>
  );
}
