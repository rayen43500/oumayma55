import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Truck,
  AlertTriangle,
  FileText,
  Users,
  Ship,
  MapPin,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navGroups = [
  {
    label: "Vue d'ensemble",
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Tableau de bord', end: true },
      { to: '/tracking', icon: MapPin, label: 'Suivi temps réel' },
    ],
  },
  {
    label: 'Opérations',
    items: [
      { to: '/shipments', icon: Package, label: 'Expéditions' },
      { to: '/trailers', icon: Truck, label: 'Remorques', roles: ['admin', 'agent'] },
      { to: '/incidents', icon: AlertTriangle, label: 'Incidents' },
      { to: '/documents', icon: FileText, label: 'Documents' },
    ],
  },
  {
    label: 'Administration',
    items: [{ to: '/users', icon: Users, label: 'Utilisateurs', roles: ['admin'] }],
  },
  {
    label: 'Compte',
    items: [{ to: '/profile', icon: User, label: 'Mon profil' }],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const role = user?.role;

  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-marine-950/60 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[17.5rem] flex-col border-r border-marine-900/50 bg-marine-950 text-white transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-marine-800 ring-1 ring-marine-700">
            <Ship className="h-5 w-5 text-marine-200" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold tracking-tight">Expéditions</p>
            <p className="truncate text-[11px] text-marine-400">Import · Export</p>
          </div>
          <button type="button" className="rounded-lg p-1.5 text-marine-300 hover:bg-marine-800 lg:hidden" onClick={onClose} aria-label="Fermer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {visibleGroups.map((group) => (
            <div key={group.label}>
              <p className="nav-group-label">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map(({ to, icon: Icon, label, end }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                            : 'text-marine-200 hover:bg-marine-900 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`h-[1.125rem] w-[1.125rem] shrink-0 ${isActive ? 'text-amber-400' : 'text-marine-400'}`} />
                          {label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-marine-800/80 bg-marine-900/40 px-5 py-4">
          <p className="truncate text-sm font-semibold text-white">
            {user?.prenom} {user?.nom}
          </p>
          <p className="mt-0.5 truncate text-xs capitalize text-marine-400">{user?.role}</p>
        </div>
      </aside>
    </>
  );
}
