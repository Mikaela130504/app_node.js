import { CalendarPlus, Filter, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import { appointmentsApi } from '../services/api.js';

const emptyForm = {
  specialty: '',
  doctorName: '',
  appointmentDate: '',
  reason: '',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ query: '', date: '', doctor: '', patient: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadAppointments() {
    setLoading(true);
    setError('');
    try {
      setAppointments(await appointmentsApi.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  const doctors = useMemo(() => Array.from(new Set(appointments.map((item) => item.doctorName).filter(Boolean))), [appointments]);
  const patients = useMemo(() => {
    const names = appointments.map((item) => item.User?.fullName || item.user?.fullName || item.User?.email || item.user?.email).filter(Boolean);
    return Array.from(new Set(names));
  }, [appointments]);

  const filtered = useMemo(() => {
    return appointments.filter((item) => {
      const dateMatches = !filters.date || item.appointmentDate?.slice(0, 10) === filters.date;
      const doctorMatches = !filters.doctor || item.doctorName === filters.doctor;
      const patientName = item.User?.fullName || item.user?.fullName || item.User?.email || item.user?.email || '';
      const patientMatches = !filters.patient || patientName === filters.patient;
      const term = filters.query.trim().toLowerCase();
      const queryMatches =
        !term ||
        [item.doctorName, item.specialty, item.speciality, item.reason, item.status, patientName]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term));
      return dateMatches && doctorMatches && patientMatches && queryMatches;
    });
  }, [appointments, filters]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await appointmentsApi.create(form);
      setSuccess('Cita creada correctamente.');
      setForm(emptyForm);
      await loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function clearFilters() {
    setFilters({ query: '', date: '', doctor: '', patient: '' });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_390px]">
      <section className="space-y-4">
        <Alert>
          Rutas reales detectadas para citas: GET /api/appointments y POST /api/appointments. PUT y DELETE existen en el router sin parametro :id, por eso la interfaz no inventa rutas para reprogramar o cancelar por id.
        </Alert>
        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}
        <div className="card p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_160px_180px_180px_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className="form-input pl-9"
                placeholder="Buscar en historial"
                value={filters.query}
                onChange={(event) => setFilters({ ...filters, query: event.target.value })}
              />
            </div>
            <input className="form-input" type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
            <select className="form-input" value={filters.doctor} onChange={(event) => setFilters({ ...filters, doctor: event.target.value })}>
              <option value="">Todos los medicos</option>
              {doctors.map((doctor) => (
                <option key={doctor} value={doctor}>{doctor}</option>
              ))}
            </select>
            <select className="form-input" value={filters.patient} onChange={(event) => setFilters({ ...filters, patient: event.target.value })}>
              <option value="">Todos los pacientes</option>
              {patients.map((patient) => (
                <option key={patient} value={patient}>{patient}</option>
              ))}
            </select>
            <button className="btn-secondary" onClick={clearFilters}>
              <Filter className="h-4 w-4" />
              Limpiar
            </button>
          </div>
        </div>
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState title="No hay citas" description="Crea una cita o ajusta los filtros." />
        ) : (
          <div className="grid gap-3">
            {filtered.map((appointment) => (
              <article key={appointment.id} className="card p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-slate-950">{appointment.doctorName}</h2>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        {appointment.status || 'pending'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-medical-700">{appointment.specialty || appointment.speciality || 'Especialidad no registrada'}</p>
                    <p className="mt-2 text-sm text-slate-600">{appointment.reason}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                    {appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleString() : 'Sin fecha'}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <aside className="space-y-4">
        <form className="card p-5" onSubmit={handleSubmit}>
          <div className="mb-4 flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-medical-700" />
            <h2 className="font-bold text-slate-950">Crear cita</h2>
          </div>
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Especialidad</span>
            <input className="form-input" value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })} required />
          </label>
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Medico</span>
            <input className="form-input" value={form.doctorName} onChange={(event) => setForm({ ...form, doctorName: event.target.value })} required />
          </label>
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Fecha y hora</span>
            <input className="form-input" type="datetime-local" value={form.appointmentDate} onChange={(event) => setForm({ ...form, appointmentDate: event.target.value })} required />
          </label>
          <label className="mb-5 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Motivo</span>
            <textarea className="form-input min-h-28 resize-y" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} required />
          </label>
          <button className="btn-primary w-full" disabled={saving}>
            {saving ? 'Creando...' : 'Crear cita'}
          </button>
        </form>
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-slate-950">Calendario visual</h2>
            <button className="btn-secondary !px-3" onClick={clearFilters} title="Limpiar filtros">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2">
            {filtered.slice(0, 7).map((appointment) => (
              <button
                key={appointment.id}
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-left transition hover:border-medical-200 hover:bg-medical-50"
                onClick={() => setFilters({ ...filters, date: appointment.appointmentDate?.slice(0, 10) || '' })}
              >
                <p className="text-sm font-semibold text-slate-900">{appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString() : 'Sin fecha'}</p>
                <p className="text-xs text-slate-500">{appointment.doctorName}</p>
              </button>
            ))}
            {filtered.length === 0 && <p className="text-sm text-slate-500">No hay eventos para mostrar.</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}
