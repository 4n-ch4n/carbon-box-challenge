import clsx from 'clsx';

type StatCardAccent = 'slate' | 'green' | 'blue' | 'red';

const ACCENT_STYLES: Record<StatCardAccent, string> = {
  slate: 'text-slate-900',
  green: 'text-green-700',
  blue: 'text-blue-700',
  red: 'text-red-700',
};

export function StatCard({
  label,
  value,
  accent = 'slate',
}: {
  label: string;
  value: number;
  accent?: StatCardAccent;
}): React.JSX.Element {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={clsx('mt-1 text-3xl font-semibold', ACCENT_STYLES[accent])}>{value}</p>
    </div>
  );
}
