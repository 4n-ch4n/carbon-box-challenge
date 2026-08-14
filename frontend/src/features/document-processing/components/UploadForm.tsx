'use client';

import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { useCreateUpload } from '../hooks/use-create-upload';

const EXPECTED_COLUMNS = 'category,amount,unit,date';

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const UploadForm = () => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const { mutate, isPending, error } = useCreateUpload();

  const selectFile = (candidate: File | undefined): void => {
    if (!candidate || isPending) return;

    if (!candidate.name.toLowerCase().endsWith('.csv')) {
      setValidationError('Solo se aceptan archivos .csv');
      setFile(null);
      return;
    }

    setValidationError(null);
    setFile(candidate);
  }

  const handleRemove = (): void => {
    setFile(null);
    setValidationError(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault();
    if (!file || isPending) return;

    mutate(file, {
      onSuccess: (result) => router.push(`/uploads/${result.id}`),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label
        htmlFor="csv-file"
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragActive(false);
          selectFile(event.dataTransfer.files[0]);
        }}
        className={clsx(
          'flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors',
          isPending && 'pointer-events-none opacity-60',
          isDragActive && 'border-blue-500 bg-blue-50',
          !isDragActive && file && 'border-slate-900 bg-white',
          !isDragActive && !file && 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-white',
        )}
      >
        <input
          ref={inputRef}
          id="csv-file"
          type="file"
          accept=".csv"
          disabled={isPending}
          onChange={(event) => selectFile(event.target.files?.[0])}
          className="sr-only"
        />

        {file ? (
          <div className="flex w-full max-w-sm items-center gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 text-left shadow-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-slate-900 font-mono text-[10px] font-bold text-white">
              CSV
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
            </div>
            <button
              type="button"
              disabled={isPending}
              aria-label="Quitar archivo"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                handleRemove();
              }}
              className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className={clsx('h-8 w-8', isDragActive ? 'text-blue-600' : 'text-slate-400')}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 8.25 12 3.75m0 0L7.5 8.25M12 3.75v12"
              />
            </svg>
            <div>
              <p className="text-sm font-medium text-slate-700">
                Arrastra tu archivo aca o <span className="text-slate-900 underline">elegilo</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Formato esperado:{' '}
                <code className="rounded bg-slate-200 px-1 py-0.5 font-mono">{EXPECTED_COLUMNS}</code>
              </p>
            </div>
          </>
        )}
      </label>

      {validationError && (
        <p role="alert" className="text-sm text-red-600">
          {validationError}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error.message || 'No se pudo subir el archivo. Intenta de nuevo.'}
        </p>
      )}

      <button
        type="submit"
        disabled={!file || isPending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isPending && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        )}
        {isPending ? 'Subiendo...' : 'Subir archivo'}
      </button>
    </form>
  );
}
