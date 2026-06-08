export default function Loading({ label = 'Cargando datos...' }) {
  return (
    <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
      {label}
    </div>
  );
}
