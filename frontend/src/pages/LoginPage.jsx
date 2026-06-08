import { LockKeyhole, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_520px]">
      <section className="hidden bg-medical-700 px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-white/15">
            <Stethoscope className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xl font-bold">MediCitas</p>
            <p className="text-sm text-sky-100">Gestion clinica profesional</p>
          </div>
        </div>
        <div className="max-w-xl">
          <h1 className="text-5xl font-bold leading-tight">Administracion medica clara, rapida y segura.</h1>
          <p className="mt-5 text-lg text-sky-100">
            Panel operativo para pacientes, agenda de citas y seguimiento medico usando la API existente.
          </p>
        </div>
        <p className="text-sm text-sky-100">Autenticacion JWT con rutas privadas protegidas.</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-medical-600 text-white">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-950">MediCitas</p>
              <p className="text-sm text-slate-500">Panel clinico</p>
            </div>
          </div>
          <form className="card p-6 sm:p-8" onSubmit={handleSubmit}>
            <div className="mb-6">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-medical-50 text-medical-700">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-950">Iniciar sesion</h2>
              <p className="mt-1 text-sm text-slate-500">Usa las credenciales registradas en el backend.</p>
            </div>
            {error && (
              <div className="mb-4">
                <Alert type="error">{error}</Alert>
              </div>
            )}
            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Correo</span>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>
            <label className="mb-6 block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Contrasena</span>
              <input
                className="form-input"
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required
              />
            </label>
            <button className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Validando...' : 'Entrar al sistema'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
