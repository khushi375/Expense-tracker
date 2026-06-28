import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ResponsiveContainer, AreaChart, XAxis, YAxis, Tooltip, Area } from 'recharts';
import {
  FaWallet,
  FaArrowDown,
  FaArrowUp,
  FaPercentage,
  FaPlusCircle,
  FaBullseye,
  FaClock,
  FaListUl,
  FaUpload,
  FaTrashAlt,
} from 'react-icons/fa';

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

const DEFAULT_INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gifts & Awards',
  'Refunds & Others',
];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // state for simple modals
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  
  // form state
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);

  // Fetch summaries
  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['analyticsSummary'],
    queryFn: async () => {
      const res = await api.get('/analytics/summary');
      return res.data.data;
    },
  });

  // Fetch smart insights
  const { data: insightsData, isLoading: insightsLoading } = useQuery({
    queryKey: ['analyticsInsights'],
    queryFn: async () => {
      const res = await api.get('/analytics/insights');
      return res.data.data;
    },
  });

  // Fetch charts data
  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['analyticsTrends'],
    queryFn: async () => {
      const res = await api.get('/analytics/trends/monthly');
      return res.data.data;
    },
  });

  // Fetch recent transactions
  const { data: recentExpenses, isLoading: recentLoading } = useQuery({
    queryKey: ['recentExpenses'],
    queryFn: async () => {
      const res = await api.get('/expenses?limit=5');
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

  const getExpenseCategories = () => {
    const custom = categories?.filter((c: any) => c.type === 'EXPENSE').map((c: any) => c.name) || [];
    return Array.from(new Set([...DEFAULT_EXPENSE_CATEGORIES, ...custom]));
  };

  const getIncomeCategories = () => {
    const custom = categories?.filter((c: any) => c.type === 'INCOME').map((c: any) => c.name) || [];
    return Array.from(new Set([...DEFAULT_INCOME_CATEGORIES, ...custom]));
  };

  const expenseMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/expenses', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsInsights'] });
      queryClient.invalidateQueries({ queryKey: ['recentExpenses'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsTrends'] });
      setShowExpenseModal(false);
      resetForm();
    },
  });

  const incomeMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/income', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsInsights'] });
      queryClient.invalidateQueries({ queryKey: ['recentExpenses'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsTrends'] });
      setShowIncomeModal(false);
      resetForm();
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsInsights'] });
      queryClient.invalidateQueries({ queryKey: ['recentExpenses'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsTrends'] });
    },
  });

  const resetForm = () => {
    setAmount('');
    setCategory('');
    setNotes('');
    setPaymentMethod('UPI');
    setReceiptBase64(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    const finalCat = category || getExpenseCategories()[0];
    expenseMutation.mutate({
      amount: parseFloat(amount),
      currency: user?.currency || 'INR',
      category: finalCat,
      date: new Date().toISOString(),
      paymentMethod,
      notes,
      receipt: receiptBase64 || undefined,
    });
  };

  const handleAddIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    const finalCat = category || getIncomeCategories()[0];
    incomeMutation.mutate({
      amount: parseFloat(amount),
      currency: user?.currency || 'INR',
      category: finalCat,
      date: new Date().toISOString(),
      notes,
    });
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString([], { minimumFractionDigits: 0 })}`;
  };

  const loading = sumLoading || insightsLoading || trendsLoading || recentLoading || catLoading;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Balance Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Total Balance</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-zinc-50">{formatCurrency(summary?.totalBalance || 0)}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 rounded-2xl">
            <FaWallet className="text-xl" />
          </div>
        </div>

        {/* Income Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Monthly Income</span>
            <h3 className="text-2xl font-black text-emerald-500">{formatCurrency(summary?.monthlyIncome || 0)}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-2xl">
            <FaArrowDown className="text-xl" />
          </div>
        </div>

        {/* Expense Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Monthly Expense</span>
            <h3 className="text-2xl font-black text-rose-500">{formatCurrency(summary?.monthlyExpense || 0)}</h3>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-2xl">
            <FaArrowUp className="text-xl" />
          </div>
        </div>

        {/* Savings Rate Card */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider">Savings Rate</span>
            <h3 className="text-2xl font-black text-sky-500">{summary?.savingsRate || 0}%</h3>
          </div>
          <div className="p-3 bg-sky-500/10 text-sky-500 border border-sky-500/20 rounded-2xl">
            <FaPercentage className="text-xl" />
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="lg:col-span-2 glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <FaClock className="text-indigo-500" /> Cash Flow Trends (Last 6 Months)
            </h4>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends || []}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#71717a" fontSize={10} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#121214', border: '1px solid #27272a', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights Section */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaBullseye className="text-sky-500" /> Smart Financial Insights
          </h4>
          <div className="space-y-4">
            {insightsData?.insights.map((insight: string, idx: number) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50/70 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/80 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                💡 {insight}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer actions & ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions Panel */}
        <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm h-fit">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6">Quick Actions</h4>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => { resetForm(); setCategory(getExpenseCategories()[0]); setShowExpenseModal(true); }}
              className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/25 transition-all font-bold text-xs flex flex-col items-center gap-2 cursor-pointer"
            >
              <FaPlusCircle className="text-lg" />
              Add Expense
            </button>
            <button
              onClick={() => { resetForm(); setCategory(getIncomeCategories()[0]); setShowIncomeModal(true); }}
              className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/25 transition-all font-bold text-xs flex flex-col items-center gap-2 cursor-pointer"
            >
              <FaPlusCircle className="text-lg" />
              Add Income
            </button>
          </div>
        </div>

        {/* Recent Transactions list */}
        <div className="lg:col-span-2 glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm overflow-hidden">
          <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <FaListUl className="text-indigo-500" /> Recent Expense Logs
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 dark:text-zinc-400">
              <thead className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-brand-border-dark">
                <tr>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3 text-right">Amount</th>
                  <th className="pb-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-brand-border-dark">
                {recentExpenses && recentExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400 dark:text-zinc-500">
                      No expense transactions logged.
                    </td>
                  </tr>
                ) : (
                  recentExpenses?.map((exp: any) => (
                    <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/20">
                      <td className="py-3 font-semibold text-slate-800 dark:text-zinc-200">{exp.category}</td>
                      <td className="py-3">{new Date(exp.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</td>
                      <td className="py-3 text-[10px] font-bold"><span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 border border-slate-200/40 dark:border-zinc-700/30">{exp.paymentMethod}</span></td>
                      <td className="py-3 text-right font-bold text-rose-500">{formatCurrency(exp.amount)}</td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => deleteExpenseMutation.mutate(exp.id)}
                          className="text-red-400 hover:text-red-500 cursor-pointer"
                          title="Remove Transaction"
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

      {/* Simple overlay modals for quick actions */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="glass-dark border border-zinc-800 max-w-md w-full p-8 rounded-3xl shadow-2xl animate-scale-in">
            <h3 className="text-lg font-bold text-zinc-50 mb-6">Log New Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Amount</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {getExpenseCategories().map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="CASH">Cash</option>
                  <option value="NET_BANKING">Net Banking</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Scan Receipt Attachment</label>
                <div className="relative border border-dashed border-zinc-850 rounded-xl p-4 flex flex-col items-center justify-center bg-zinc-900/40 text-slate-400 hover:border-indigo-500/50 transition-colors">
                  <FaUpload className="text-base mb-2 text-zinc-500" />
                  <span className="text-[10px] text-zinc-400 font-semibold">{receiptBase64 ? 'File Captured' : 'Select receipt scan image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Notes</label>
                <input
                  type="text"
                  placeholder="Rent, Groceries, Dinner..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowExpenseModal(false); resetForm(); }}
                  className="flex-1 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl gradient-brand text-xs font-bold text-white shadow-lg"
                >
                  Log Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showIncomeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="glass-dark border border-zinc-800 max-w-md w-full p-8 rounded-3xl shadow-2xl animate-scale-in">
            <h3 className="text-lg font-bold text-zinc-50 mb-6">Log New Income</h3>
            <form onSubmit={handleAddIncome} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Amount</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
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
                  placeholder="Salary, Contract payout..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowIncomeModal(false); resetForm(); }}
                  className="flex-1 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl gradient-brand text-xs font-bold text-white shadow-lg"
                >
                  Log Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
