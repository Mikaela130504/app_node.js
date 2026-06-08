import { ClipboardList } from 'lucide-react';

export default function EmptyState({ title, description }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      <ClipboardList className="mb-3 h-10 w-10 text-slate-400" />
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
    </div>
  );
}
