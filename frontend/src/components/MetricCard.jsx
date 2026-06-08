export default function MetricCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
        </div>
        <div className="rounded-lg bg-medical-50 p-3 text-medical-700">
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {hint && <p className="mt-4 text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
