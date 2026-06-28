import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { FaBell, FaBars, FaTimes, FaCheckSquare } from 'react-icons/fa';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  title: string;
}

export const Navbar: React.FC<NavbarProps> = ({ sidebarOpen, setSidebarOpen, title }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications/unread');
      if (res.data.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error('Failed to sync alerts:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll alerts every 20 seconds for dashboard notifications
      const interval = setInterval(fetchNotifications, 20000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'WARNING': return 'bg-amber-500/10 border-amber-500/20 text-amber-500';
      case 'SUCCESS': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500';
      case 'ERROR': return 'bg-red-500/10 border-red-500/20 text-red-500';
      default: return 'bg-blue-500/10 border-blue-500/20 text-blue-500';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full flex items-center justify-between border-b px-6 bg-white/70 dark:bg-brand-dark/70 backdrop-blur-md border-slate-200 dark:border-brand-border-dark">
      {/* Mobile Toggle & Screen Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg md:hidden text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900"
        >
          {sidebarOpen ? <FaTimes /> : <FaBars />}
        </button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-50 capitalize">
          {title}
        </h2>
      </div>

      {/* Notifications bell and demo profile status */}
      <div className="flex items-center gap-4">
        {user?.isDemo && (
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Demo Session
          </div>
        )}

        {/* Notifications Icon Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="relative p-2 rounded-lg text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-100"
          >
            <FaBell />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-zinc-950 animate-bounce"></span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border shadow-xl bg-white dark:bg-brand-card-dark border-slate-200 dark:border-brand-border-dark overflow-hidden animate-fade-in">
              <div className="p-4 border-b border-slate-100 dark:border-brand-border-dark flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">
                  Unread Alerts ({notifications.length})
                </span>
                {notifications.length > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-indigo-500 hover:text-indigo-400 flex items-center gap-1 font-semibold"
                  >
                    <FaCheckSquare /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-50 dark:divide-brand-border-dark">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 dark:text-zinc-500">
                    No new alerts or warnings.
                  </div>
                ) : (
                  notifications.map((alert) => (
                    <div key={alert.id} className="p-4 hover:bg-slate-50/50 dark:hover:bg-zinc-900/40">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                          {alert.title}
                        </h4>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border uppercase font-semibold ${getAlertBadgeColor(alert.type)}`}>
                          {alert.type}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                        {alert.message}
                      </p>
                      <span className="text-[9px] text-slate-400 dark:text-zinc-500 mt-2 block">
                        {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
