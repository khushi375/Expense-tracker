import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { useTheme } from '../contexts/ThemeContext.js';
import { api } from '../services/api.js';
import { useForm } from 'react-hook-form';
import { FaUserCog, FaSpinner, FaCheckCircle } from 'react-icons/fa';

interface ProfileFormInputs {
  name: string;
  phone?: string;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'JPY';
  theme: 'light' | 'dark';
}

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { toggleTheme } = useTheme();
  
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormInputs>({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      currency: user?.currency || 'INR',
      theme: user?.theme || 'dark',
    },
  });

  const onSubmit = async (data: ProfileFormInputs) => {
    setSubmitting(true);
    setSuccessMsg(null);
    try {
      const res = await api.put('/users/me', data);
      if (res.data.success) {
        updateUser(res.data.data);
        setSuccessMsg('Your preferences have been saved successfully.');
        
        // Match ThemeContext state if it differs from user setting
        if (data.theme !== localStorage.getItem('theme')) {
          toggleTheme();
        }
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2">
          <FaCheckCircle /> {successMsg}
        </div>
      )}

      {/* Profile Form */}
      <div className="glass dark:glass-dark p-8 rounded-3xl border border-slate-200 dark:border-brand-border-dark shadow-sm">
        <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <FaUserCog className="text-indigo-500" /> Account Settings & Preferences
        </h4>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name Input */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Display Name</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
              {errors.name && <span className="text-[10px] text-red-400 mt-1 block">{errors.name.message}</span>}
            </div>

            {/* Phone Input */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Phone Number</label>
              <input
                type="text"
                {...register('phone')}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Currency Preference Selector */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Base Currency</label>
              <select
                {...register('currency')}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AED">AED (AED)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>

            {/* Theme Preference Selector */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">App Theme</label>
              <select
                {...register('theme')}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="dark">Dark Theme (Recommended)</option>
                <option value="light">Light Theme</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl font-bold gradient-brand text-white text-xs shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <FaSpinner className="animate-spin" /> : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
