import { UploadForm } from '@/features/document-processing/components/UploadForm';

export default function NewUploadPage(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Subir archivo CSV</h1>
      <UploadForm />
    </div>
  );
}
