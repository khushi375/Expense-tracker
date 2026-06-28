import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaArrowUp, FaPlusCircle, FaTrashAlt, FaImage, FaUpload, FaEye, FaTimes } from 'react-icons/fa';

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

export const ExpensePage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // Fetch expenses
  const { data: expenses, isLoading: expLoading } = useQuery({
    queryKey: ['expenseList'],
    queryFn: async () => {
      const res = await api.get('/expenses');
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

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/expenses', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenseList'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      setAmount('');
      setNotes('');
      setReceiptBase64(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenseList'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
    },
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    createMutation.mutate({
      amount: parseFloat(amount),
      currency: user?.currency || 'INR',
      category,
      paymentMethod,
      date: new Date().toISOString(),
      notes,
      receipt: receiptBase64 || undefined,
    });
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  const loading = expLoading || catLoading;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Log Expense Form */}
      <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm h-fit">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaPlusCircle className="text-rose-500" /> Log Expense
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
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-155 focus:outline-none focus:border-indigo-500"
            >
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="CASH">Cash</option>
              <option value="NET_BANKING">Net Banking</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Scan Receipt Attachment */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">Scan Receipt Attachment</label>
            <div className="relative border border-dashed border-slate-200 dark:border-zinc-850 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-zinc-900/40 text-slate-400 hover:border-indigo-500/50 transition-colors">
              <FaUpload className="text-lg mb-2 text-zinc-400" />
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
            <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-550 uppercase tracking-wide mb-2">Notes</label>
            <input
              type="text"
              placeholder="Groceries, Weekly commute..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold gradient-brand text-white text-xs shadow-md hover:opacity-90 transition-opacity cursor-pointer mt-4"
          >
            Log Expense Payout
          </button>
        </form>
      </div>

      {/* Expenses Log Table */}
      <div className="lg:col-span-2 glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaArrowUp className="text-rose-500" /> Expense History Ledger
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-500 dark:text-zinc-400">
            <thead className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-brand-border-dark">
              <tr>
                <th className="pb-3">Date</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Notes</th>
                <th className="pb-3">Method</th>
                <th className="pb-3 text-right">Amount</th>
                <th className="pb-3 text-center">Attachment</th>
                <th className="pb-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-brand-border-dark">
              {loading ? (
                <tr><td colSpan={7} className="py-6 text-center">Syncing ledger records...</td></tr>
              ) : expenses && expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 dark:text-zinc-500">
                    No expense transactions logged.
                  </td>
                </tr>
              ) : (
                expenses?.map((exp: any) => (
                  <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                    <td className="py-3">{new Date(exp.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="py-3 font-semibold text-slate-800 dark:text-zinc-200">{exp.category}</td>
                    <td className="py-3 max-w-[120px] truncate">{exp.notes || '-'}</td>
                    <td className="py-3 font-semibold text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 border border-slate-200/40 dark:border-zinc-700/30">
                        {exp.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-rose-500">{formatCurrency(exp.amount)}</td>
                    <td className="py-3 text-center">
                      {exp.receipt ? (
                        <button
                          onClick={() => setPreviewImageUrl(exp.receipt)}
                          className="text-indigo-400 hover:text-indigo-500 cursor-pointer text-sm"
                          title="View Scan"
                        >
                          <FaEye className="inline" />
                        </button>
                      ) : (
                        <span className="text-slate-300 dark:text-zinc-800">-</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => deleteMutation.mutate(exp.id)}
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

      {/* Preview modal overlay */}
      {previewImageUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
          <div className="relative glass-dark border border-zinc-800 max-w-2xl w-full p-6 rounded-3xl flex flex-col items-center animate-scale-in">
            <button
              onClick={() => setPreviewImageUrl(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white text-base cursor-pointer"
            >
              <FaTimes />
            </button>
            <h3 className="text-sm font-bold text-zinc-350 mb-4 flex items-center gap-2 self-start">
              <FaImage className="text-indigo-400" /> Receipt Scan Attachment
            </h3>
            <img src={previewImageUrl} alt="Receipt Preview" className="max-h-[70vh] rounded-2xl object-contain border border-zinc-850" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensePage;
