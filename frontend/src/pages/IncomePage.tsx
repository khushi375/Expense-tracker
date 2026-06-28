import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaArrowDown, FaPlusCircle, FaTrashAlt } from 'react-icons/fa';

const DEFAULT_INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gifts & Awards',
  'Refunds & Others',
];

export const IncomePage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Salary');
  const [notes, setNotes] = useState('');

  // Fetch incomes
  const { data: incomes, isLoading: incLoading } = useQuery({
    queryKey: ['incomeList'],
    queryFn: async () => {
      const res = await api.get('/income');
      return res.data.data;
    },
  });

  // Fetch custom categories
  const { data: categories, isLoading: catLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data;
    },
  });

  const getIncomeCategories = () => {
    const custom = categories?.filter((c: any) => c.type === 'INCOME').map((c: any) => c.name) || [];
    return Array.from(new Set([...DEFAULT_INCOME_CATEGORIES, ...custom]));
  };

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/income', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incomeList'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      setAmount('');
      setNotes('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/income/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incomeList'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    createMutation.mutate({
      amount: parseFloat(amount),
      currency: user?.currency || 'INR',
      category,
      date: new Date().toISOString(),
      notes,
    });
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  const loading = incLoading || catLoading;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Log Income Form */}
      <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm h-fit">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaPlusCircle className="text-emerald-500" /> Log Income
        </h4>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Amount</label>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-150 focus:outline-none focus:border-indigo-500"
            >
              {getIncomeCategories().map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Notes</label>
            <input
              type="text"
              placeholder="Salary month of June, Project bonus..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold gradient-brand text-white text-xs shadow-md hover:opacity-90 transition-opacity cursor-pointer mt-4"
          >
            Log Income Payout
          </button>
        </form>
      </div>

      {/* Incomes Log Table */}
      <div className="lg:col-span-2 glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaArrowDown className="text-emerald-500" /> Income History Ledger
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-500 dark:text-zinc-400">
            <thead className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-brand-border-dark">
              <tr>
                <th className="pb-3">Date</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Notes</th>
                <th className="pb-3 text-right">Amount</th>
                <th className="pb-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-brand-border-dark">
              {loading ? (
                <tr><td colSpan={5} className="py-6 text-center">Syncing ledger records...</td></tr>
              ) : incomes && incomes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 dark:text-zinc-500">
                    No income transactions logged.
                  </td>
                </tr>
              ) : (
                incomes?.map((inc: any) => (
                  <tr key={inc.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10">
                    <td className="py-3">{new Date(inc.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="py-3 font-semibold text-slate-800 dark:text-zinc-200">{inc.category}</td>
                    <td className="py-3 max-w-[150px] truncate">{inc.notes || '-'}</td>
                    <td className="py-3 text-right font-bold text-emerald-500">{formatCurrency(inc.amount)}</td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => deleteMutation.mutate(inc.id)}
                        className="text-red-400 hover:text-red-500 cursor-pointer"
                        title="Remove Record"
                      >
                        <FaTrashAlt />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default IncomePage;
