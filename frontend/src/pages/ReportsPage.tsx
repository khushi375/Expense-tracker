import React from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery } from '@tanstack/react-query';
import { FaPrint } from 'react-icons/fa';

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();

  // Fetch summaries
  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['analyticsSummary'],
    queryFn: async () => {
      const res = await api.get('/analytics/summary');
      return res.data.data;
    },
  });

  // Fetch categories spend
  const { data: categoryData, isLoading: catLoading } = useQuery({
    queryKey: ['trendsCategories'],
    queryFn: async () => {
      const res = await api.get('/analytics/trends/categories');
      return res.data.data;
    },
  });

  const loading = sumLoading || catLoading;

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto printable-section">
      {/* Export triggers */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 dark:border-brand-border-dark pb-6">
        <div>
          <h3 className="font-bold text-base text-slate-800 dark:text-zinc-100">Financial Performance Reports</h3>
          <p className="text-xs text-slate-400 dark:text-zinc-500">Generate high fidelity balance sheets for audit tracking</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center gap-2 font-semibold text-xs cursor-pointer shadow-md"
          >
            <FaPrint /> Export PDF / Print
          </button>
        </div>
      </div>

      {/* Sheet Metadata */}
      <div className="p-8 rounded-3xl bg-white dark:bg-brand-card-dark border border-slate-200 dark:border-brand-border-dark shadow-sm space-y-8">
        <div className="flex justify-between items-start border-b border-slate-100 dark:border-brand-border-dark/60 pb-6">
          <div>
            <h2 className="font-extrabold text-lg text-slate-800 dark:text-zinc-50">STATEMENT OF LEDGER</h2>
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block uppercase tracking-wider font-bold mt-1">Generated: {new Date().toLocaleDateString()}</span>
          </div>
          <div className="text-right">
            <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100">{user?.name}</h4>
            <span className="text-xs text-slate-400 dark:text-zinc-500">{user?.email}</span>
          </div>
        </div>

        {/* Totals table summary */}
        <div className="grid grid-cols-3 gap-6 text-center">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-150/40 dark:border-zinc-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block mb-1">Income Received</span>
            <span className="text-base font-black text-emerald-500">{formatCurrency(summary?.monthlyIncome || 0)}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-150/40 dark:border-zinc-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block mb-1">Expenses Logged</span>
            <span className="text-base font-black text-rose-500">{formatCurrency(summary?.monthlyExpense || 0)}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-150/40 dark:border-zinc-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block mb-1">Net Savings</span>
            <span className="text-base font-black text-indigo-500">{formatCurrency(summary?.savings || 0)}</span>
          </div>
        </div>

        {/* Ledger Category breakdown */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Distribution Balances</h4>
          <div className="border border-slate-150/60 dark:border-brand-border-dark rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-500 dark:text-zinc-400">
              <thead className="bg-slate-50 dark:bg-zinc-900 text-[10px] uppercase font-bold text-slate-450 dark:text-zinc-500 border-b border-slate-150/50 dark:border-brand-border-dark">
                <tr>
                  <th className="p-4">Category Section</th>
                  <th className="p-4 text-center">Percentage Contribution</th>
                  <th className="p-4 text-right">Sum Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-brand-border-dark">
                {categoryData && categoryData.length === 0 ? (
                  <tr><td colSpan={3} className="p-4 text-center">No categories recorded.</td></tr>
                ) : (
                  categoryData?.map((item: any) => {
                    const pct = summary?.monthlyExpense > 0 ? (item.value / summary.monthlyExpense) * 100 : 0;
                    return (
                      <tr key={item.name}>
                        <td className="p-4 font-semibold text-slate-800 dark:text-zinc-200">{item.name}</td>
                        <td className="p-4 text-center font-bold text-indigo-500">{Math.round(pct)}%</td>
                        <td className="p-4 text-right font-bold text-slate-800 dark:text-zinc-50">{formatCurrency(item.value)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Notes */}
        <div className="pt-6 border-t border-slate-100 dark:border-brand-border-dark/60 text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed">
          * This statement summarizes transaction allocations compiled inside your active profile. All calculations are executed stateless directly against your account database indexes.
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
