import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Alert({ type = 'info', children }) {
  const isError = type === 'error';
  const isSuccess = type === 'success';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;
  const styles = isError
    ? 'border-rose-200 bg-rose-50 text-rose-700'
    : isSuccess
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-sky-200 bg-sky-50 text-sky-800';

  return (
    <div className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${styles}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
