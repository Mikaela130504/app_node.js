import { CalendarDays, LayoutDashboard, LogOut, Menu, Stethoscope, UserRound, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pacientes', label: 'Pacientes', icon: UsersRound },
  { to: '/medicos', label: 'Medicos', icon: Stethoscope },
  { to: '/citas', label: 'Citas', icon: CalendarDays },
];

const titles = {
  '/': 'Dashboard administrativo',
  '/pacientes': 'Gestion de pacientes',
  '/medicos': 'Gestion de medicos',
  '/citas': 'Gestion de citas',
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-medical-600 text-white">
          <Stethoscope className="h-5 w-5" />
        </div>
        <div>
          <p className="text-base font-bold text-slate-950">MediCitas</p>
          <p className="text-xs text-slate-500">Panel clinico</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive ? 'bg-medical-50 text-medical-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-white text-medical-700">
            <UserRound className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.fullName || 'Usuario'}</p>
            <p className="truncate text-xs text-slate-500">{user?.role || 'sin rol'}</p>
          </div>
        </div>
        <button className="btn-secondary w-full" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Cerrar sesion
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="hidden fixed inset-y-0 left-0 z-30 lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-slate-900/30" aria-label="Cerrar menu" onClick={() => setOpen(false)} />
          <div className="relative h-full">{sidebar}</div>
        </div>
      )}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button className="btn-secondary !px-3 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Abrir menu">
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-950 sm:text-xl">{titles[location.pathname] || 'MediCitas'}</h1>
              <p className="hidden text-sm text-slate-500 sm:block">Conectado a la API desplegada mediante VITE_API_URL</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{user?.email}</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
