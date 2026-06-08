import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import { patientsApi } from '../services/api.js';

const emptyForm = { fullName: '', email: '', password: '' };

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadPatients() {
    setLoading(true);
    setError('');
    try {
      setPatients(await patientsApi.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((patient) =>
      [patient.fullName, patient.email, String(patient.id)].some((value) => value?.toLowerCase().includes(term))
    );
  }, [patients, query]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setSuccess('');
  }

  function openEdit(patient) {
    setEditing(patient);
    setForm({ fullName: patient.fullName || '', email: patient.email || '', password: '' });
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = { fullName: form.fullName, email: form.email };
      if (form.password) payload.password = form.password;
      if (editing) {
        await patientsApi.update(editing.id, payload);
        setSuccess('Paciente actualizado correctamente.');
      } else {
        await patientsApi.create({ ...payload, password: form.password });
        setSuccess('Paciente creado correctamente.');
      }
      setForm(emptyForm);
      setEditing(null);
      await loadPatients();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removePatient(patient) {
    if (!window.confirm(`Eliminar a ${patient.fullName}?`)) return;
    setError('');
    setSuccess('');
    try {
      await patientsApi.remove(patient.id);
      setSuccess('Paciente eliminado correctamente.');
      await loadPatients();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}
        <div className="card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className="form-input pl-9"
                placeholder="Buscar por nombre, correo o ID"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <button className="btn-primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Nuevo paciente
            </button>
          </div>
        </div>
        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState title="No hay pacientes" description="Crea o ajusta la busqueda para ver resultados." />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Correo</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((patient) => (
                    <tr key={patient.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-700">{patient.id}</td>
                      <td className="px-4 py-3 font-semibold text-slate-950">{patient.fullName}</td>
                      <td className="px-4 py-3 text-slate-600">{patient.email}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-medical-50 px-2.5 py-1 text-xs font-semibold text-medical-700">{patient.role}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button className="btn-secondary !px-3" onClick={() => setSelected(patient)} title="Ver detalle">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="btn-secondary !px-3" onClick={() => openEdit(patient)} title="Editar">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button className="btn-danger !px-3" onClick={() => removePatient(patient)} title="Eliminar">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
      <aside className="space-y-4">
        <form className="card p-5" onSubmit={handleSubmit}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-950">{editing ? 'Editar paciente' : 'Nuevo paciente'}</h2>
            {editing && (
              <button type="button" className="btn-secondary !px-3" onClick={openCreate} title="Cancelar edicion">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Nombre completo</span>
            <input className="form-input" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required />
          </label>
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Correo</span>
            <input className="form-input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label className="mb-5 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Contrasena</span>
            <input
              className="form-input"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required={!editing}
              placeholder={editing ? 'Opcional al editar' : ''}
            />
          </label>
          <button className="btn-primary w-full" disabled={saving}>
            {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear paciente'}
          </button>
        </form>
        {selected && (
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-slate-950">Detalle</h2>
              <button className="btn-secondary !px-3" onClick={() => setSelected(null)} title="Cerrar">
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="space-y-3 text-sm">
              <div><dt className="font-semibold text-slate-500">ID</dt><dd className="text-slate-900">{selected.id}</dd></div>
              <div><dt className="font-semibold text-slate-500">Nombre</dt><dd className="text-slate-900">{selected.fullName}</dd></div>
              <div><dt className="font-semibold text-slate-500">Correo</dt><dd className="text-slate-900">{selected.email}</dd></div>
              <div><dt className="font-semibold text-slate-500">Rol</dt><dd className="text-slate-900">{selected.role}</dd></div>
            </dl>
          </div>
        )}
      </aside>
    </div>
  );
}
