import { CalendarClock, CalendarDays, Stethoscope, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import MetricCard from '../components/MetricCard.jsx';
import { appointmentsApi, patientsApi } from '../services/api.js';

export default function DashboardPage() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patientsNotice, setPatientsNotice] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [appointmentsData, patientsResult] = await Promise.allSettled([
          appointmentsApi.list(),
          patientsApi.list(),
        ]);
        if (appointmentsData.status === 'fulfilled') {
          setAppointments(appointmentsData.value);
        } else {
          setError(appointmentsData.reason.message);
        }
        if (patientsResult.status === 'fulfilled') {
          setPatients(patientsResult.value);
        } else {
          setPatientsNotice(patientsResult.reason.message);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const doctors = useMemo(() => {
    const names = appointments.map((item) => item.doctorName).filter(Boolean);
    return Array.from(new Set(names));
  }, [appointments]);

  const upcoming = useMemo(() => {
    const now = new Date();
    return appointments
      .filter((item) => item.appointmentDate && new Date(item.appointmentDate) >= now)
      .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));
  }, [appointments]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {error && <Alert type="error">{error}</Alert>}
      {patientsNotice && <Alert>{patientsNotice}. Las metricas de pacientes requieren usuario admin.</Alert>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={UsersRound} label="Total de pacientes" value={patients.length} hint="Endpoint /api/patients" />
        <MetricCard icon={Stethoscope} label="Medicos registrados" value={doctors.length} hint="Derivado de doctorName en citas" />
        <MetricCard icon={CalendarDays} label="Total de citas" value={appointments.length} hint="Endpoint /api/appointments" />
        <MetricCard icon={CalendarClock} label="Proximas citas" value={upcoming.length} hint="Ordenadas por fecha" />
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="card overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-slate-950">Proximas citas</h2>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-5">
              <EmptyState title="No hay proximas citas" description="Cuando existan citas futuras apareceran aqui." />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcoming.slice(0, 6).map((item) => (
                <div key={item.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{item.doctorName}</p>
                    <p className="text-sm text-slate-500">{item.specialty || item.speciality || 'Especialidad no especificada'}</p>
                  </div>
                  <div className="text-sm font-medium text-slate-600">{new Date(item.appointmentDate).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card p-5">
          <h2 className="font-bold text-slate-950">API detectada</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <p>Auth: POST login/register y GET profile con Bearer JWT.</p>
            <p>Pacientes: CRUD completo, protegido para rol admin.</p>
            <p>Citas: GET y POST funcionales segun rutas. PUT/DELETE existen sin parametro de id en el router.</p>
            <p>Medicos: no hay recurso propio; se muestran por nombres registrados en citas.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
