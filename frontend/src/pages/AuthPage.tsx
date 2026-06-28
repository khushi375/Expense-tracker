import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../contexts/AuthContext.js';
import { useTheme } from '../contexts/ThemeContext.js';
import { loginSchema, registerSchema, LoginInput, RegisterInput } from '@expense-tracker/shared';
import { FaPiggyBank, FaSpinner, FaSignInAlt, FaUserPlus, FaArrowLeft, FaSun, FaMoon } from 'react-icons/fa';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loginDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  // React Hook Form for Login
  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  // React Hook Form for Registration
  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onLoginSubmit = async (data: LoginInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const onRegisterSubmit = async (data: RegisterInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      await register(data);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    setFormError(null);
    try {
      await loginDemo();
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setFormError('Failed to access demo environment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-dark text-slate-800 dark:text-zinc-100 flex flex-col items-center justify-center p-6 font-sans transition-colors duration-300 relative overflow-hidden">
      {/* Decorative Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/5 dark:bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      {/* Return to landing button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
      >
        <FaArrowLeft /> Back to home
      </button>

      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-2.5 rounded-xl border border-slate-200 dark:border-brand-border-dark bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shadow-sm"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? <FaSun className="text-amber-500" /> : <FaMoon className="text-indigo-500" />}
      </button>

      <div className="w-full max-w-md relative z-10">
        {/* Brand logo header */}
        <div className="flex flex-col items-center mb-8">
          <div className="gradient-brand p-3 rounded-2xl text-white mb-3 shadow-lg shadow-indigo-500/20">
            <FaPiggyBank className="text-3xl" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isLoginTab ? 'Sign in to Pro' : 'Create profile'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-450 mt-1">
            {isLoginTab ? 'Access your dashboard analytics' : 'Start tracking income and expenses'}
          </p>
        </div>

        {/* Auth form panel */}
        <div className="bg-white/80 dark:bg-brand-card-dark/80 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800/80 rounded-3xl p-8 shadow-xl dark:shadow-2xl dark:shadow-black/50">
          {formError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-relaxed">
              ⚠️ {formError}
            </div>
          )}

          {/* Form Tabs */}
          <div className="flex border-b border-slate-200 dark:border-zinc-800/60 pb-4 mb-6 gap-4">
            <button
              onClick={() => { setIsLoginTab(true); setFormError(null); }}
              className={`flex-1 pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer
                ${isLoginTab ? 'border-indigo-500 text-slate-900 dark:text-white' : 'border-transparent text-slate-450 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLoginTab(false); setFormError(null); }}
              className={`flex-1 pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer
                ${!isLoginTab ? 'border-indigo-500 text-slate-900 dark:text-white' : 'border-transparent text-slate-450 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300'}`}
            >
              Register
            </button>
          </div>

          {/* Login Form */}
          {isLoginTab ? (
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  {...loginForm.register('email')}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {loginForm.formState.errors.email && (
                  <span className="text-[10px] text-rose-500 dark:text-rose-400 mt-1 block">
                    {loginForm.formState.errors.email.message}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...loginForm.register('password')}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {loginForm.formState.errors.password && (
                  <span className="text-[10px] text-rose-500 dark:text-rose-400 mt-1 block">
                    {loginForm.formState.errors.password.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold gradient-brand text-white text-sm hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 mt-6 animate-scale-in"
              >
                {submitting ? <FaSpinner className="animate-spin" /> : <><FaSignInAlt /> Authenticate & Access</>}
              </button>
            </form>
          ) : (
            // Register Form
            <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  {...registerForm.register('name')}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {registerForm.formState.errors.name && (
                  <span className="text-[10px] text-rose-500 dark:text-rose-400 mt-1 block">
                    {registerForm.formState.errors.name.message}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  {...registerForm.register('email')}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {registerForm.formState.errors.email && (
                  <span className="text-[10px] text-rose-500 dark:text-rose-400 mt-1 block">
                    {registerForm.formState.errors.email.message}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...registerForm.register('password')}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {registerForm.formState.errors.password && (
                  <span className="text-[10px] text-rose-500 dark:text-rose-400 mt-1 block">
                    {registerForm.formState.errors.password.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold gradient-brand text-white text-sm hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 mt-6 animate-scale-in"
              >
                {submitting ? <FaSpinner className="animate-spin" /> : <><FaUserPlus /> Create & Log In</>}
              </button>
            </form>
          )}

          <div className="h-[1px] w-full bg-slate-250 dark:bg-zinc-800/60 my-6"></div>

          {/* Demo Login CTA */}
          <button
            onClick={handleDemoLogin}
            disabled={submitting}
            className="w-full py-3 rounded-xl font-bold bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-850 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer text-xs flex items-center justify-center gap-2"
          >
            {submitting ? <FaSpinner className="animate-spin" /> : '⚡ Try Recruiter Demo Workspace (1-Click)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
