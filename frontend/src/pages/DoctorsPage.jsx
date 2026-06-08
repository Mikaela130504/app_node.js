import { Search, Stethoscope } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import { appointmentsApi } from '../services/api.js';

export default function DoctorsPage() {
  const [appointments, setAppointments] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        setAppointments(await appointmentsApi.list());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const doctors = useMemo(() => {
    const grouped = new Map();
    appointments.forEach((appointment) => {
      if (!appointment.doctorName) return;
      const current = grouped.get(appointment.doctorName) || {
        name: appointment.doctorName,
        specialties: new Set(),
        appointments: 0,
        nextDate: null,
      };
      current.appointments += 1;
      if (appointment.specialty || appointment.speciality) current.specialties.add(appointment.specialty || appointment.speciality);
      if (appointment.appointmentDate) {
        const date = new Date(appointment.appointmentDate);
        if (!current.nextDate || date < current.nextDate) current.nextDate = date;
      }
      grouped.set(appointment.doctorName, current);
    });
    return Array.from(grouped.values()).map((doctor) => ({
      ...doctor,
      specialties: Array.from(doctor.specialties),
    }));
  }, [appointments]);

  const filtered = doctors.filter((doctor) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return [doctor.name, doctor.specialties.join(' ')].some((value) => value.toLowerCase().includes(term));
  });

  return (
    <div className="space-y-5">
      <Alert>
        La API analizada no expone endpoints CRUD de medicos. Esta vista usa exclusivamente los valores doctorName y specialty/speciality encontrados en /api/appointments.
      </Alert>
      {error && <Alert type="error">{error}</Alert>}
      <div className="card p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="form-input pl-9" placeholder="Buscar medico o especialidad" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No hay medicos para mostrar" description="Crea citas con nombre de medico para poblar esta vista." />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((doctor) => (
            <article key={doctor.name} className="card p-5">
              <div className="mb-4 flex items-start gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-medical-50 text-medical-700">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-950">{doctor.name}</h2>
                  <p className="text-sm text-slate-500">{doctor.appointments} citas asociadas</p>
                </div>
              </div>
              <div className="mb-4 flex flex-wrap gap-2">
                {doctor.specialties.length ? (
                  doctor.specialties.map((specialty) => (
                    <span key={specialty} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {specialty}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Sin especialidad registrada</span>
                )}
              </div>
              <p className="text-sm text-slate-600">
                Proxima fecha registrada: {doctor.nextDate ? doctor.nextDate.toLocaleString() : 'No disponible'}
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
