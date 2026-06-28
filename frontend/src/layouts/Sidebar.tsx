import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import { useTheme } from '../contexts/ThemeContext.js';
import {
  FaChartPie,
  FaArrowUp,
  FaArrowDown,
  FaHistory,
  FaCoins,
  FaBullseye,
  FaFileAlt,
  FaUser,
  FaSignOutAlt,
  FaSun,
  FaMoon,
  FaPiggyBank,
} from 'react-icons/fa';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FaChartPie /> },
    { name: 'Income', path: '/income', icon: <FaArrowDown className="text-emerald-500" /> },
    { name: 'Expenses', path: '/expenses', icon: <FaArrowUp className="text-rose-500" /> },
    { name: 'Transactions', path: '/transactions', icon: <FaHistory /> },
    { name: 'Budgets', path: '/budgets', icon: <FaCoins className="text-amber-500" /> },
    { name: 'Goals', path: '/goals', icon: <FaBullseye className="text-sky-500" /> },
    { name: 'Reports', path: '/reports', icon: <FaFileAlt /> },
    { name: 'Profile & Settings', path: '/profile', icon: <FaUser /> },
  ];

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r transition-transform duration-300 md:translate-x-0 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        bg-white dark:bg-brand-card-dark border-slate-200 dark:border-brand-border-dark flex flex-col justify-between`}
    >
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-brand-border-dark">
          <div className="gradient-brand p-2 rounded-xl text-white">
            <FaPiggyBank className="text-2xl" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-slate-800 dark:text-zinc-50">
              Expense Tracker
            </h1>
            <span className="text-[10px] uppercase font-bold text-transparent bg-clip-text gradient-brand">
              Pro Dashboard
            </span>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150
                ${
                  isActive
                    ? 'bg-slate-100 text-slate-950 dark:bg-zinc-800/80 dark:text-white border border-slate-200/50 dark:border-zinc-700/30'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-100'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Session Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-brand-border-dark space-y-4">
        {user && (
          <div className="flex items-center gap-3 px-2">
            <div className="h-10 w-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-sm uppercase">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 truncate leading-snug">
                {user.name}
              </h4>
              <p className="text-xs text-slate-400 dark:text-zinc-500 truncate">
                {user.email}
              </p>
            </div>
          </div>
        )}

        {/* Quick preference switch actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-brand-border-dark text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <FaSun className="text-amber-500" />
                Light Mode
              </>
            ) : (
              <>
                <FaMoon className="text-indigo-400" />
                Dark Mode
              </>
            )}
          </button>

          <button
            onClick={logout}
            className="p-2 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors"
            title="Log Out"
          >
            <FaSignOutAlt />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
