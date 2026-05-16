import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenuClick }) {
  const { user, logout, nonLues, notifications, markAllRead } = useAuth();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md lg:px-10">
      <div className="flex items-center gap-4">
        <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={onMenuClick} aria-label="Menu">
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden min-w-0 flex-1 lg:block">
          <p className="truncate text-sm font-medium text-slate-900">
            Bonjour, {user?.prenom}
          </p>
          <p className="truncate text-caption text-slate-500 capitalize">{user?.role}</p>
        </div>

        <div className="flex-1 lg:flex-none" />

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {nonLues > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-900">
                  {nonLues > 9 ? '9+' : nonLues}
                </span>
              )}
            </button>
            {showNotifs && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} aria-hidden />
                <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated">
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                    <span className="font-semibold text-slate-900">Notifications</span>
                    <button type="button" onClick={() => { markAllRead(); setShowNotifs(false); }} className="text-xs font-medium text-marine-600 hover:underline">
                      Tout marquer lu
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-slate-500">Aucune notification</p>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div key={n._id} className={`border-b border-slate-50 px-4 py-3 last:border-0 ${!n.lue ? 'bg-marine-50/50' : ''}`}>
                          <p className="text-sm font-medium text-slate-900">{n.titre}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <button type="button" onClick={handleLogout} className="btn-secondary !py-2">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  );
}
