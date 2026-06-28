import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaCoins, FaPlusCircle, FaTrashAlt, FaExclamationTriangle, FaTag, FaPalette } from 'react-icons/fa';

const DEFAULT_EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Rent & Housing',
  'Utilities',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Medical & Health',
  'Travel & Vacation',
  'Miscellaneous',
];

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#06b6d4', // Cyan
];

export const BudgetPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Budget states
  const [amount, setAmount] = useState('');
  const [budgetCategory, setBudgetCategory] = useState('Overall');
  const [alertThreshold, setAlertThreshold] = useState('0.8');

  // Category states
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [catColor, setCatColor] = useState('#6366f1');

  // Fetch budgets
  const { data: budgets, isLoading: budgetsLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: async () => {
      const res = await api.get('/budgets');
      return res.data.data;
    },
  });

  // Fetch summary
  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['analyticsSummary'],
    queryFn: async () => {
      const res = await api.get('/analytics/summary');
      return res.data.data;
    },
  });

  // Fetch categories
  const { data: categories, isLoading: catLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data;
    },
  });

  // Budget mutations
  const budgetMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/budgets', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      setAmount('');
    },
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/budgets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
    },
  });

  // Category mutations
  const createCategoryMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/categories', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setCatName('');
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    budgetMutation.mutate({
      amount: parseFloat(amount),
      currency: user?.currency || 'INR',
      category: budgetCategory === 'Overall' ? null : budgetCategory,
      period: 'MONTHLY',
      alertThreshold: parseFloat(alertThreshold),
    });
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;
    createCategoryMutation.mutate({
      name: catName,
      type: catType,
      color: catColor,
      icon: 'FaTag',
    });
  };

  const getExpenseCategories = () => {
    const custom = categories?.filter((c: any) => c.type === 'EXPENSE').map((c: any) => c.name) || [];
    return Array.from(new Set([...DEFAULT_EXPENSE_CATEGORIES, ...custom]));
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  const loading = budgetsLoading || sumLoading || catLoading;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  const overallLimit = summary?.overallLimit || 0;
  const currentExpense = summary?.monthlyExpense || 0;
  const overallProgress = overallLimit > 0 ? (currentExpense / overallLimit) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Forms column (left) */}
      <div className="space-y-6">
        {/* Set Budget Form */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaPlusCircle className="text-indigo-500" /> Set Monthly Limit
          </h4>
          <form onSubmit={handleCreateBudget} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Category</label>
              <select
                value={budgetCategory}
                onChange={(e) => setBudgetCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-150 focus:outline-none focus:border-indigo-500"
              >
                <option value="Overall">Overall Account Limit</option>
                {getExpenseCategories().map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Limit Amount</label>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Alert Threshold ({Math.round(parseFloat(alertThreshold) * 100)}%)</label>
              <select
                value={alertThreshold}
                onChange={(e) => setAlertThreshold(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-150 focus:outline-none focus:border-indigo-500"
              >
                <option value="0.7">70% Consumption Warn</option>
                <option value="0.8">80% Consumption Warn</option>
                <option value="0.9">90% Consumption Warn</option>
                <option value="1.0">100% Overflow Warn</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold gradient-brand text-white text-xs shadow-md hover:opacity-90 transition-opacity cursor-pointer mt-4"
            >
              Apply Budget Limit
            </button>
          </form>
        </div>

        {/* Custom Category Creation Form */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaTag className="text-emerald-500" /> Create Custom Tag
          </h4>
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Tag Name</label>
              <input
                type="text"
                placeholder="e.g. Subscriptions, Side-gig"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Tag Scope</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setCatType('EXPENSE')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer
                    ${catType === 'EXPENSE' ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-850 text-slate-500'}`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setCatType('INCOME')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer
                    ${catType === 'INCOME' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-850 text-slate-500'}`}
                >
                  Income
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                <FaPalette /> Theme Color
              </label>
              <div className="flex gap-3 justify-between">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setCatColor(color)}
                    className={`h-7 w-7 rounded-full border transition-all transform hover:scale-110 cursor-pointer
                      ${catColor === color ? 'border-white ring-2 ring-indigo-500' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                  ></button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold gradient-accent text-white text-xs shadow-md hover:opacity-90 transition-opacity cursor-pointer mt-4"
            >
              Register Category Tag
            </button>
          </form>
        </div>
      </div>

      {/* Overview/Lists column (right) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Overall Limit Overview Card */}
        {overallLimit > 0 && (
          <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-bold text-base text-slate-800 dark:text-zinc-100">Overall Account Budget</h4>
                <span className="text-xs text-slate-400 dark:text-zinc-500">Monthly cumulative spent vs limit</span>
              </div>
              <h3 className="font-black text-lg text-slate-800 dark:text-zinc-50">
                {formatCurrency(currentExpense)} / <span className="text-slate-400 dark:text-zinc-500">{formatCurrency(overallLimit)}</span>
              </h3>
            </div>

            <div className="w-full bg-slate-100 dark:bg-zinc-900 rounded-full h-3 overflow-hidden border border-slate-200/50 dark:border-zinc-800/80">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  overallProgress >= 85 ? 'bg-rose-500' : overallProgress >= 70 ? 'bg-amber-500' : 'bg-indigo-500'
                }`}
                style={{ width: `${Math.min(100, overallProgress)}%` }}
              ></div>
            </div>

            {overallProgress >= 85 && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl text-[11px] font-bold flex items-center gap-2 animate-pulse">
                <FaExclamationTriangle /> Warning: You have consumed {Math.round(overallProgress)}% of your monthly overall budget.
              </div>
            )}
          </div>
        )}

        {/* Budgets List Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaCoins className="text-amber-500" /> Category Budgets
          </h4>

          <div className="space-y-6">
            {budgets && budgets.filter((b: any) => b.category !== null).length === 0 ? (
              <div className="text-xs text-slate-400 dark:text-zinc-500 text-center py-8">No category budgets defined.</div>
            ) : (
              budgets?.filter((b: any) => b.category !== null).map((bud: any) => (
                <div key={bud.id} className="space-y-2 pb-4 border-b border-slate-100 dark:border-brand-border-dark/60 last:border-b-0 last:pb-0">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-zinc-200">{bud.category}</span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block">Warn at {Math.round(bud.alertThreshold * 100)}%</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-slate-850 dark:text-zinc-50">{formatCurrency(bud.amount)}</span>
                      <button
                        onClick={() => deleteBudgetMutation.mutate(bud.id)}
                        className="text-red-400 hover:text-red-500 cursor-pointer"
                        title="Delete Limit"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Custom Category Tags List Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaTag className="text-emerald-500" /> Custom Category Tags
          </h4>

          <div className="space-y-4">
            {categories && categories.length === 0 ? (
              <div className="text-xs text-slate-400 dark:text-zinc-500 text-center py-8">No custom categories registered. Register one below the budget settings.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories?.map((cat: any) => (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-slate-50/50 dark:bg-zinc-900/30 border border-slate-200/55 dark:border-zinc-800/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: cat.color }}></span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate block">{cat.name}</span>
                        <span className={`text-[9px] uppercase font-bold tracking-wide leading-none ${cat.type === 'INCOME' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {cat.type}
                        </span>
                      </div>
                    </div>

                    {!cat.isSystem && (
                      <button
                        onClick={() => deleteCategoryMutation.mutate(cat.id)}
                        className="text-red-400 hover:text-red-500 cursor-pointer text-xs p-1"
                        title="Delete Tag"
                      >
                        <FaTrashAlt />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetPage;
