import React from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { FaChartBar, FaChartPie } from 'react-icons/fa';

export const AnalyticsPage: React.FC = () => {
  const { user } = useAuth();

  // Fetch category distribution sums
  const { data: categoryData, isLoading: catLoading } = useQuery({
    queryKey: ['trendsCategories'],
    queryFn: async () => {
      const res = await api.get('/analytics/trends/categories');
      return res.data.data;
    },
  });

  // Fetch monthly trends
  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['analyticsTrends'],
    queryFn: async () => {
      const res = await api.get('/analytics/trends/monthly');
      return res.data.data;
    },
  });

  const loading = catLoading || trendsLoading;

  const COLORS = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#a855f7', '#14b8a6', '#06b6d4', '#6b7280'];

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category distribution Pie Chart */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaChartPie className="text-rose-500" /> Spending Category Distribution
          </h4>
          <div className="h-72 w-full flex items-center justify-center">
            {categoryData && categoryData.length === 0 ? (
              <div className="text-xs text-slate-400 dark:text-zinc-500">No expense records logged this month.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(categoryData || []).map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {/* Custom Legends */}
          <div className="mt-4 flex flex-wrap gap-4 justify-center text-[10px] font-bold text-slate-500">
            {(categoryData || []).map((entry: any, index: number) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span>{entry.name}: {formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Flow Bar Chart */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaChartBar className="text-emerald-500" /> Income vs Expenses (Monthly Flow)
          </h4>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends || []}>
                <XAxis dataKey="month" stroke="#71717a" fontSize={10} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#121214', border: '1px solid #27272a', borderRadius: '12px' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
