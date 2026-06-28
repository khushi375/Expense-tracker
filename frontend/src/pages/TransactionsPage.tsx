import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery } from '@tanstack/react-query';
import { FaSearch, FaArrowDown, FaArrowUp, FaDownload, FaAngleLeft, FaAngleRight } from 'react-icons/fa';

export const TransactionsPage: React.FC = () => {
  const { user } = useAuth();
  
  // Filter States
  const [search, setSearch] = useState('');
  const [type, setType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch expenses
  const { data: expData, isLoading: expLoading } = useQuery({
    queryKey: ['transactionsExpenses', page, search, category, type],
    queryFn: async () => {
      if (type === 'INCOME') return { expenses: [], total: 0 };
      const res = await api.get('/expenses', {
        params: { page, limit, search, category },
      });
      return res.data;
    },
  });

  // Fetch incomes
  const { data: incData, isLoading: incLoading } = useQuery({
    queryKey: ['transactionsIncomes', page, search, category, type],
    queryFn: async () => {
      if (type === 'EXPENSE') return { incomes: [], total: 0 };
      const res = await api.get('/income', {
        params: { page, limit, search, category },
      });
      return res.data;
    },
  });

  const loading = expLoading || incLoading;

  // Combine and sort
  const combineTransactions = () => {
    const list: any[] = [];
    if (type !== 'INCOME' && expData?.data) {
      expData.data.forEach((e: any) => list.push({ ...e, txType: 'EXPENSE' }));
    }
    if (type !== 'EXPENSE' && incData?.data) {
      incData.data.forEach((i: any) => list.push({ ...i, txType: 'INCOME' }));
    }
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const transactions = combineTransactions();

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Date,Type,Category,Amount,Currency,Notes,PaymentMethod\n';

    transactions.forEach((tx) => {
      const date = new Date(tx.date).toLocaleDateString();
      const amount = tx.amount;
      const notes = tx.notes || '';
      const method = tx.paymentMethod || 'N/A';
      csvContent += `${date},${tx.txType},${tx.category},${amount},${tx.currency},"${notes.replace(/"/g, '""')}",${method}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `transactions_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Filtering Bar */}
      <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <FaSearch className="absolute left-4 top-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search notes or tags..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-50 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Type Select */}
          <select
            value={type}
            onChange={(e) => { setType(e.target.value as any); setPage(1); }}
            className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Types</option>
            <option value="INCOME">Income Only</option>
            <option value="EXPENSE">Expense Only</option>
          </select>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Categories</option>
            <option value="Salary">Salary</option>
            <option value="Freelance">Freelance</option>
            <option value="Food & Dining">Food & Dining</option>
            <option value="Rent & Housing">Rent & Housing</option>
            <option value="Utilities">Utilities</option>
            <option value="Transportation">Transportation</option>
            <option value="Shopping">Shopping</option>
            <option value="Entertainment">Entertainment</option>
          </select>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-100 hover:text-white flex items-center justify-center gap-2 font-semibold text-xs cursor-pointer shadow-sm"
        >
          <FaDownload /> Export CSV
        </button>
      </div>

      {/* Transactions Grid */}
      <div className="glass dark:glass-dark rounded-3xl border border-slate-200 dark:border-brand-border-dark overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-500 dark:text-zinc-400">
            <thead className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-brand-border-dark bg-slate-50/20 dark:bg-zinc-900/10">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Type</th>
                <th className="p-4">Category</th>
                <th className="p-4">Notes</th>
                <th className="p-4">Method</th>
                <th className="p-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-brand-border-dark">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="p-4"><div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded-lg"></div></td>
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 dark:text-zinc-500">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                    <td className="p-4">{new Date(tx.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td className="p-4">
                      {tx.txType === 'INCOME' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
                          <FaArrowDown className="text-[9px]" /> Income
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-bold border border-rose-500/20">
                          <FaArrowUp className="text-[9px]" /> Expense
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-slate-800 dark:text-zinc-200">{tx.category}</td>
                    <td className="p-4 max-w-[200px] truncate">{tx.notes || '-'}</td>
                    <td className="p-4 font-bold text-[10px]">
                      {tx.paymentMethod ? (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 border border-slate-200/40 dark:border-zinc-700/30">
                          {tx.paymentMethod}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className={`p-4 text-right font-black ${tx.txType === 'INCOME' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {tx.txType === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination triggers */}
        <div className="p-4 border-t border-slate-100 dark:border-brand-border-dark flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400">
          <span>Showing page {page}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 disabled:opacity-30 cursor-pointer"
            >
              <FaAngleLeft />
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={transactions.length < limit}
              className="p-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 disabled:opacity-30 cursor-pointer"
            >
              <FaAngleRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionsPage;
