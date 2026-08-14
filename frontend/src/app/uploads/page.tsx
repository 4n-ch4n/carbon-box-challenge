import { UploadList } from '@/features/document-processing/components/UploadList';

export default function UploadsPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Uploads</h1>
      <UploadList />
    </div>
  );
}
