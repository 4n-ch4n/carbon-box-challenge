import Link from 'next/link';

import { UploadDetail } from '@/features/document-processing/components/UploadDetail';

export default async function UploadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <Link href="/uploads" className="text-sm text-slate-500 hover:text-slate-700">
        &larr; Volver a la lista
      </Link>
      <UploadDetail id={id} />
    </div>
  );
}
