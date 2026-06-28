import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { api } from '../services/api.js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaPlusCircle, FaTrashAlt, FaCheckCircle, FaRegCircle } from 'react-icons/fa';

export const GoalsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  // Fetch goals
  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: async () => {
      const res = await api.get('/goals');
      return res.data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/goals', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setName('');
      setTargetAmount('');
      setCurrentAmount('');
      setDeadline('');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return api.put(`/goals/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/goals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !deadline) return;

    createMutation.mutate({
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
      currency: user?.currency || 'INR',
      deadline: new Date(deadline).toISOString(),
      milestones: [
        { name: 'Initial save stash', amount: Math.round(parseFloat(targetAmount) * 0.2), isCompleted: false },
        { name: 'Halfway target', amount: Math.round(parseFloat(targetAmount) * 0.5), isCompleted: false },
      ],
    });
  };

  const handleAddFunds = (goal: any, amountToAdd: number) => {
    const nextAmount = goal.currentAmount + amountToAdd;
    updateMutation.mutate({
      id: goal.id,
      payload: { currentAmount: nextAmount },
    });
  };

  const formatCurrency = (val: number) => {
    const symbolMap: { [key: string]: string } = {
      INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'AED', JPY: '¥'
    };
    const symbol = symbolMap[user?.currency || 'INR'] || '₹';
    return `${symbol}${val.toLocaleString()}`;
  };

  if (goalsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 bg-slate-200 dark:bg-zinc-800 rounded-3xl"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Create Goal Form */}
      <div className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm h-fit">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaPlusCircle className="text-indigo-500" /> New Savings Target
        </h4>
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Goal Name</label>
            <input
              type="text"
              placeholder="e.g. MacBook Pro, Emergency Fund"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Target Stash Amount</label>
            <input
              type="number"
              placeholder="0.00"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Starting Funds (Optional)</label>
            <input
              type="number"
              placeholder="0.00"
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Target Deadline Date</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-850 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-bold gradient-brand text-white text-xs shadow-md hover:opacity-90 transition-opacity cursor-pointer mt-4"
          >
            Create Savings Goal
          </button>
        </form>
      </div>

      {/* Goals Display List */}
      <div className="lg:col-span-2 space-y-6">
        {goals && goals.length === 0 ? (
          <div className="glass dark:glass-dark p-12 rounded-3xl border border-slate-200 dark:border-brand-border-dark text-center text-xs text-slate-400 dark:text-zinc-500">
            No savings goals declared yet. Start building your portfolio targets!
          </div>
        ) : (
          goals?.map((goal: any) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            return (
              <div key={goal.id} className="glass dark:glass-dark p-6 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-base text-slate-800 dark:text-zinc-100">{goal.name}</h4>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block">
                      Target Date: {new Date(goal.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <h3 className="font-black text-base text-slate-800 dark:text-zinc-50">
                      {formatCurrency(goal.currentAmount)} / <span className="text-slate-400 dark:text-zinc-500">{formatCurrency(goal.targetAmount)}</span>
                    </h3>
                    <button
                      onClick={() => deleteMutation.mutate(goal.id)}
                      className="text-red-400 hover:text-red-500 cursor-pointer text-xs"
                      title="Remove Goal"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-100 dark:bg-zinc-900 rounded-full h-2.5 overflow-hidden border border-slate-200/50 dark:border-zinc-800/80">
                    <div
                      className="h-full rounded-full gradient-accent transition-all duration-500"
                      style={{ width: `${Math.min(100, progress)}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-500">{Math.round(progress)}% Complete</span>
                </div>

                {/* Quick Add Stash Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddFunds(goal, 1000)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-brand-border-dark text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
                  >
                    + {formatCurrency(1000)}
                  </button>
                  <button
                    onClick={() => handleAddFunds(goal, 5000)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-brand-border-dark text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
                  >
                    + {formatCurrency(5000)}
                  </button>
                </div>

                {/* Milestones Sub-checklists */}
                {goal.milestones && goal.milestones.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-brand-border-dark/60">
                    <h5 className="text-[10px] font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-2">Milestones checkpoints</h5>
                    <div className="space-y-2">
                      {goal.milestones.map((m: any) => (
                        <div key={m.name} className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
                          {m.isCompleted ? (
                            <FaCheckCircle className="text-emerald-500" />
                          ) : (
                            <FaRegCircle className="text-zinc-500" />
                          )}
                          <span className={m.isCompleted ? 'line-through opacity-50' : ''}>
                            {m.name} ({formatCurrency(m.amount)})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default GoalsPage;
