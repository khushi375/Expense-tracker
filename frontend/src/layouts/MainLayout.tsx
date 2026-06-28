import React, { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import { Sidebar } from './Sidebar.js';
import { Navbar } from './Navbar.js';

export const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  // Route auth guard: Redirect to landing page/login if user session is absent
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const getPageTitle = (pathname: string): string => {
    const page = pathname.split('/')[1];
    if (!page) return 'Dashboard';
    if (page === 'income') return 'Income Manager';
    if (page === 'expenses') return 'Expense Tracker';
    if (page === 'transactions') return 'Transaction History';
    if (page === 'budgets') return 'Monthly Budgets';
    if (page === 'goals') return 'Savings Goals';
    if (page === 'reports') return 'Financial Reports';
    if (page === 'profile') return 'Profile & Settings';
    return page;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex transition-colors duration-200">
      {/* Sidebar component */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main viewport */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <Navbar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title={getPageTitle(location.pathname)}
        />
        
        {/* Child Router Outlet */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
