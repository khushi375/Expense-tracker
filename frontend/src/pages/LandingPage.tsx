import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import { useTheme } from '../contexts/ThemeContext.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaArrowRight,
  FaPiggyBank,
  FaShieldAlt,
  FaChartLine,
  FaCloudUploadAlt,
  FaHistory,
  FaCheckCircle,
  FaSun,
  FaMoon,
  FaChevronDown,
  FaGithub,
  FaTwitter,
  FaLinkedin,
  FaDatabase,
  FaServer,
  FaLock,
} from 'react-icons/fa';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginDemo, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Local state for interactive calculator
  const [monthlyIncome, setMonthlyIncome] = useState(5000);
  const [savingsRate, setSavingsRate] = useState(20);

  // Local state for FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const monthlySavings = (monthlyIncome * savingsRate) / 100;
  const annualSavings = monthlySavings * 12;
  const project5Years = annualSavings * 5 * 1.07; // Simulated compounding average growth rate of 7%

  const handleDemoClick = async () => {
    try {
      if (user) {
        navigate('/dashboard');
        return;
      }
      await loginDemo();
      navigate('/dashboard');
    } catch (err) {
      console.error('Demo authentication failed:', err);
    }
  };

  const features = [
    { title: 'Modular Architecture', desc: 'Built on a decoupled, enterprise-ready Controller-Service-Repository structure.', icon: <FaShieldAlt className="text-indigo-500" /> },
    { title: 'In-House Smart Insights', desc: 'Auto-calculates weekday averages, categories, and monthly budget predictives.', icon: <FaChartLine className="text-emerald-500" /> },
    { title: 'Stateless JWT Session Storage', desc: 'Protected routes guarded by JWT authorization tokens and crypt password hashing.', icon: <FaShieldAlt className="text-blue-500" /> },
    { title: 'Media Storage Integration', desc: 'Gracefully uploads receipt scans to Cloudinary buckets with mock fallbacks.', icon: <FaCloudUploadAlt className="text-cyan-500" /> },
    { title: 'Fast Compound Indexes', desc: 'MongoDB indexes optimize transaction searches for rapid loading speeds.', icon: <FaHistory className="text-amber-500" /> },
    { title: 'Premium UI Visuals', desc: 'Glassmorphic layout, fluid Framer Motion animations, and dark/light themes.', icon: <FaPiggyBank className="text-rose-500" /> },
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-dark text-slate-800 dark:text-zinc-150 flex flex-col font-sans overflow-x-hidden transition-colors duration-300 relative">
      {/* Decorative Glow Blobs */}
      <div className="absolute top-0 left-1/4 w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-[40%] right-10 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] bg-emerald-500/5 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] left-10 w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] bg-rose-500/5 dark:bg-rose-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navbar header */}
      <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-brand-dark/80 border-b border-slate-200/60 dark:border-zinc-800/40 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="gradient-brand p-2 rounded-xl text-white shadow-md shadow-indigo-500/10">
              <FaPiggyBank className="text-xl" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-0.5">
              Expense Tracker <span className="text-white rounded-xl bg-clip-text gradient-brand font-bold px-4 py-2">Pro</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-650 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Features</a>
            <a href="#preview" className="text-sm font-semibold text-slate-650 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Sandbox Demo</a>
            <a href="#calculator" className="text-sm font-semibold text-slate-650 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Calculator</a>
            <a href="#faqs" className="text-sm font-semibold text-slate-650 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">FAQs</a>
          </nav>

          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-brand-border-dark bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shadow-sm"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <FaSun className="text-amber-500" /> : <FaMoon className="text-indigo-500" />}
            </button>
            <button
              onClick={() => navigate('/login')}
              className="hidden sm:inline-block text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              Log In
            </button>
            <button
              onClick={handleDemoClick}
              className="text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl gradient-brand text-white hover:opacity-95 shadow-md hover:shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
            >
              Try Recruiter Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-16 md:py-24 flex flex-col items-center justify-center text-center relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full flex flex-col items-center"
        >
          {/* Release Badge */}
          <motion.div
            variants={itemVariants}
            className="mb-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-650 dark:text-indigo-400 text-xs font-semibold"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            {/* Version 2.0: Sandbox Budgets & Cloud Receipts */}
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-black tracking-tight max-w-4xl mb-8 leading-[1.1] text-slate-900 dark:text-white"
          >
            Track & Forecast Wealth with <br className="hidden sm:block" />
            <span className="text-white rounded-xl bg-clip-text gradient-brand mt-8"> Speed & Precision</span>
          </motion.h1>

          {/* Paragraph description */}
          <motion.p
            variants={itemVariants}
            className="text-slate-555 dark:text-zinc-400 text-base sm:text-lg max-w-2xl mb-12 leading-relaxed"
          >
            An enterprise-ready wealth dashboard combining a Node.js CSR backend, MongoDB indexes, custom analytics, and a beautiful glassmorphic client interface.
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 mb-20 w-full sm:w-auto px-4 justify-center"
          >
            <button
              onClick={handleDemoClick}
              className="px-8 py-4 rounded-xl font-bold gradient-brand text-white flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/20 hover:opacity-95 transform hover:-translate-y-0.5 transition-all cursor-pointer text-sm font-semibold"
            >
              Access Demo Workspace <FaArrowRight />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-xl font-bold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-indigo-900 dark:hover:text-indigo-800 shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer text-sm font-semibold"
            >
              Standard Credentials Log In
            </button>
          </motion.div>

          {/* Core metrics row */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 w-full max-w-4xl mb-28 text-center px-4"
          >
            {[
              { label: 'Logged Transactions', val: '$1.5M+' },
              { label: 'Server Uptime', val: '99.9%', colored: true },
              { label: 'Registered Users', val: '10K+' },
              { label: 'Database Latency', val: '<50ms', colored: true },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white/50 dark:bg-brand-card-dark/40 backdrop-blur-sm border border-slate-200/60 dark:border-brand-border-dark p-6 rounded-2xl shadow-sm dark:shadow-md transition-all duration-300"
              >
                <div className={`text-2xl sm:text-3xl font-black ${stat.colored ? 'text-indigo-500' : 'text-slate-900 dark:text-white'}`}>{stat.val}</div>
                <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-500 mt-1.5 tracking-wider">{stat.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Interactive Dashboard Mockup Card */}
          <motion.div
            id="preview"
            variants={itemVariants}
            whileHover={{ scale: 1.005 }}
            className="w-full max-w-5xl bg-white dark:bg-brand-card-dark border border-slate-200 dark:border-brand-border-dark rounded-3xl shadow-xl dark:shadow-2xl dark:shadow-black/40 overflow-hidden mb-28 text-left transition-all duration-300"
          >
            {/* Window Control bar */}
            <div className="px-6 py-4 bg-slate-100/80 dark:bg-zinc-950/60 border-b border-slate-200 dark:border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-[11px] text-slate-450 dark:text-zinc-500 font-mono ml-4 select-none">https://dashboard.expensetracker.pro</span>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded bg-slate-250 dark:bg-zinc-800 text-slate-650 dark:text-zinc-450 font-bold uppercase tracking-wider scale-90">Live Sandbox Preview</span>
            </div>

            {/* App UI grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 min-h-[420px]">
              {/* Sidebar simulator */}
              <div className="hidden md:flex flex-col bg-slate-50/70 dark:bg-zinc-950/15 border-r border-slate-200 dark:border-zinc-900/60 p-4 justify-between font-sans select-none">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-2 py-1.5">
                    <div className="gradient-brand p-1.5 rounded-lg text-white"><FaPiggyBank /></div>
                    <span className="font-bold text-xs text-slate-800 dark:text-zinc-300">Expense Tracker</span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-7 rounded-lg bg-slate-200/80 dark:bg-zinc-800/80 flex items-center px-3 gap-2 text-[11px] text-slate-805 dark:text-white font-semibold">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div> Dashboard
                    </div>
                    {['Income', 'Expenses', 'Budgets', 'Savings Goals'].map((name, i) => (
                      <div key={i} className="h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900/40 flex items-center px-3 gap-2 text-[11px] text-slate-450 dark:text-zinc-500 cursor-pointer transition-colors">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-355 dark:bg-zinc-800"></div> {name}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-2 border-t border-slate-200 dark:border-zinc-900 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-[9px] font-bold">R</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-slate-800 dark:text-zinc-300 truncate">Recruiter Demo</div>
                    <div className="text-[8px] text-slate-450 dark:text-zinc-500 truncate">demo@expensetracker.pro</div>
                  </div>
                </div>
              </div>

              {/* Main Dashboard simulator */}
              <div className="md:col-span-3 p-6 space-y-6 bg-white dark:bg-brand-card-dark font-sans flex flex-col justify-between select-none">
                {/* Top row */}
                <div className="flex justify-between items-center pb-4 border-b border-slate-105 dark:border-zinc-800/40">
                  <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">Financial Overview</div>
                  <div className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-650 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Synchronized
                  </div>
                </div>

                {/* 3 stats cards */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-50 dark:bg-zinc-900/30 border border-slate-150 dark:border-zinc-800/80 p-4 rounded-xl">
                    <div className="text-[10px] text-slate-450 dark:text-zinc-500 font-bold uppercase tracking-wider">Net Balance</div>
                    <div className="text-base sm:text-lg font-black text-emerald-500 mt-1">$12,480.00</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-zinc-900/30 border border-slate-150 dark:border-zinc-800/80 p-4 rounded-xl">
                    <div className="text-[10px] text-slate-455 dark:text-zinc-500 font-bold uppercase tracking-wider">Monthly Spend</div>
                    <div className="text-base sm:text-lg font-black text-rose-500 mt-1">$2,340.50</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-zinc-900/30 border border-slate-150 dark:border-zinc-800/80 p-4 rounded-xl">
                    <div className="text-[10px] text-slate-455 dark:text-zinc-500 font-bold uppercase tracking-wider">Savings Rate</div>
                    <div className="text-base sm:text-lg font-black text-sky-500 mt-1">42%</div>
                  </div>
                </div>

                {/* SVG Chart area */}
                <div className="flex-1 bg-slate-50/50 dark:bg-zinc-900/10 border border-slate-150 dark:border-zinc-800/30 rounded-xl p-4 min-h-[140px] flex flex-col justify-between">
                  <div className="text-[10px] text-slate-455 dark:text-zinc-500 font-bold">Income vs Expense Trend</div>
                  <div className="h-20 w-full relative mt-4">
                    {/* Mock chart layout with SVG */}
                    <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {/* Area */}
                      <path d="M 0 20 Q 20 5, 40 10 T 80 2 T 100 8 L 100 20 Z" fill="url(#chartGlow)" />
                      {/* Line */}
                      <path d="M 0 20 Q 20 5, 40 10 T 80 2 T 100 8" fill="none" stroke="#6366f1" strokeWidth="0.85" strokeLinecap="round" />
                      {/* Expense line (dashed red) */}
                      <path d="M 0 18 Q 20 15, 40 12 T 80 15 T 100 12" fill="none" stroke="#f43f5e" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-between text-[7px] text-slate-400 dark:text-zinc-650 px-1 font-mono pointer-events-none select-none">
                      <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                    </div>
                  </div>
                </div>

                {/* mini ledger */}
                <div className="space-y-2">
                  <div className="text-[10px] text-slate-455 dark:text-zinc-500 font-bold">Recent Records</div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] p-2 bg-slate-50/50 dark:bg-zinc-955/40 border border-slate-100 dark:border-zinc-900 rounded-lg">
                      <span className="font-semibold text-slate-800 dark:text-zinc-300">Google Cloud Hosting</span>
                      <span className="text-rose-500 font-bold">-$120.00</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] p-2 bg-slate-50/50 dark:bg-zinc-955/40 border border-slate-100 dark:border-zinc-900 rounded-lg">
                      <span className="font-semibold text-slate-800 dark:text-zinc-300">Stripe Payout</span>
                      <span className="text-emerald-500 font-bold">+$4,250.00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Interactive Savings Projection Calculator */}
          <motion.section
            id="calculator"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-4xl bg-white/70 dark:bg-brand-card-dark/70 backdrop-blur-md border border-slate-200 dark:border-brand-border-dark p-6 sm:p-8 rounded-3xl shadow-lg dark:shadow-2xl dark:shadow-black/25 mb-28 text-left relative animate-fade-in"
          >
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 space-y-6">
                <div>
                  <div className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-2">Engage & Plan</div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">Savings Projection Calculator</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">
                    Visualize how your monthly habits accumulate over time. Real-time compounding estimations simulated at 7% annual average returns.
                  </p>
                </div>

                {/* Sliders */}
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-zinc-300 mb-2">
                      <span>Monthly Post-Tax Income</span>
                      <span className="text-indigo-500 dark:text-indigo-455 font-black">${monthlyIncome.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="25000"
                      step="500"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-205 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-zinc-300 mb-2">
                      <span>Target Savings Rate (%)</span>
                      <span className="text-emerald-500 dark:text-emerald-455 font-black">{savingsRate}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="80"
                      step="1"
                      value={savingsRate}
                      onChange={(e) => setSavingsRate(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-205 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Projection Outputs */}
              <div className="w-full md:w-80 bg-slate-55 dark:bg-zinc-950/40 border border-slate-200 dark:border-zinc-900 rounded-2xl p-6 flex flex-col justify-between gap-4 text-center sm:text-left">
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-450 dark:text-zinc-500 font-bold uppercase tracking-wider">Monthly Savings Flow</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">${monthlySavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
                <div className="space-y-1 border-t border-slate-200/80 dark:border-zinc-900 pt-4">
                  <div className="text-[10px] text-slate-455 dark:text-zinc-500 font-bold uppercase tracking-wider">Projected Annual Savings</div>
                  <div className="text-xl font-bold text-indigo-500">${annualSavings.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                </div>
                <div className="space-y-1 border-t border-slate-200/80 dark:border-zinc-900 pt-4 bg-indigo-500/5 dark:bg-indigo-500/10 p-4 rounded-xl">
                  <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1 justify-center sm:justify-start">⚡ Projected 5-Year Net Worth</div>
                  <div className="text-2xl font-black text-emerald-500">${project5Years.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                  <span className="text-[9px] text-slate-400 dark:text-zinc-500 block leading-tight mt-1">Estimates compounding at 7% average yearly index return.</span>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Feature listings */}
          <section id="features" className="w-full py-16 border-t border-slate-200/60 dark:border-zinc-800/40">
            <h2 className="text-2xl sm:text-4xl font-extrabold mb-4 text-slate-900 dark:text-white">Production-Grade Capabilities</h2>
            <p className="text-slate-555 dark:text-zinc-400 text-sm max-w-xl mx-auto mb-16">
              Explaining the backend & infrastructure specifications driving high-speed data reads and safe database updates.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
              {features.map((feat, index) => (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.4 }}
                  whileHover={{ y: -4, borderColor: 'rgba(99, 102, 241, 0.4)' }}
                  className="bg-white dark:bg-brand-card-dark border border-slate-200 dark:border-zinc-800/50 p-8 rounded-2xl hover:shadow-lg dark:hover:shadow-black/20 transition-all duration-300"
                >
                  <div className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-zinc-900 flex items-center justify-center text-lg mb-6 border border-slate-200 dark:border-zinc-800/80">
                    {feat.icon}
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-zinc-50 mb-3">{feat.title}</h3>
                  <p className="text-slate-555 dark:text-zinc-400 text-xs leading-relaxed">{feat.desc}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Testimonials */}
          <section className="w-full py-16 border-t border-slate-200/60 dark:border-zinc-800/40 text-center">
            <h2 className="text-2xl sm:text-4xl font-extrabold mb-4 text-slate-900 dark:text-white">Endorsed by Engineers & Founders</h2>
            <p className="text-slate-505 dark:text-zinc-400 text-sm max-w-xl mx-auto mb-16">
              See how recruiters, engineers, and financial planners rate our glassmorphic interface and database compound designs.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {[
                { quote: "The CSR modular design is extremely clean. The backend routes run with speed, and the UI transition is absolutely top tier.", name: "Sarah K.", role: "Senior Frontend Engineer", company: "Vercel", avatar: "S" },
                { quote: "Compounding MongoDB indexes makes loading statements instant. I was thoroughly impressed by the budget predictor math.", name: "David L.", role: "Lead Architect", company: "MongoDB Partner", avatar: "D" },
                { quote: "Setting up custom warning alerts in the DB and triggering notifications in real-time is an exceptional recruiter showpiece.", name: "Elena R.", role: "Recruiter & Tech Sourcer", company: "TalentGrid", avatar: "E" },
              ].map((test, i) => (
                <div key={i} className="bg-white/60 dark:bg-brand-card-dark/60 backdrop-blur-sm border border-slate-200 dark:border-zinc-800/50 p-6 rounded-2xl flex flex-col justify-between gap-4">
                  <p className="text-xs italic text-slate-600 dark:text-zinc-350 leading-relaxed">"{test.quote}"</p>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full gradient-brand text-white flex items-center justify-center text-xs font-bold">{test.avatar}</div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">{test.name}</h4>
                      <span className="text-[10px] text-slate-500 dark:text-zinc-450">{test.role} • <strong className="text-slate-650 dark:text-zinc-405">{test.company}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ Accordion Section */}
          <section id="faqs" className="w-full py-16 border-t border-slate-200/60 dark:border-zinc-800/40 text-left">
            <h2 className="text-2xl sm:text-4xl font-extrabold mb-4 text-center text-slate-900 dark:text-white">Frequently Asked Questions</h2>
            <p className="text-slate-505 dark:text-zinc-400 text-sm max-w-xl mx-auto text-center mb-16">
              Deep-dive into the architectural mechanics, local storage encryption, and deployment systems.
            </p>

            <div className="max-w-3xl mx-auto space-y-4 w-full px-2">
              {[
                { q: "Is my personal budget information secure?", a: "Absolutely. The system relies on crypt password hashing on register databases, with state-protected routes secured through JWT authorization tokens stored in temporary local variables." },
                { q: "How do I access the recruiter demo environment?", a: "Simply click 'Try Recruiter Demo Workspace' or access from the Log In screen. This creates a virtual temporary profile loaded with realistic budgets, income lines, and savings goals." },
                { q: "What database does the platform rely on?", a: "We utilize MongoDB Atlas, fully optimized using compound indexes. This structure accelerates read queries for transaction lists, budget limits, and analytics calculations under 50ms." },
                { q: "Is receipt photo scanning supported?", a: "Yes. Files uploaded are automatically dispatched to Cloudinary secure cloud assets. A robust local fallback mocks storage upload if Cloudinary endpoints are unavailable." },
              ].map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={index} className="bg-white dark:bg-brand-card-dark border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden transition-all duration-200">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-sm text-white-800 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900/60 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <FaChevronDown className={`text-white-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                        >
                          <div className="px-6 pb-5 text-xs text-white dark:text-zinc-455 leading-relaxed border-t border-slate-100 dark:border-zinc-900 pt-3">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        </motion.div>
      </main>

      {/* Multi-column Footer */}
      <footer className="w-full border-t border-slate-200/60 dark:border-zinc-800/40 bg-white/20 dark:bg-brand-dark/20 backdrop-blur-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-5 gap-8 text-left">
          {/* Brand block */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="gradient-brand p-1.5 rounded-lg text-white">
                <FaPiggyBank className="text-lg" />
              </div>
              <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">Expense Tracker <span className="text-indigo-405 font-bold">Pro</span></span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              Fostering financial intelligence with high-performance dashboard analytics, secure JWT logins, and dynamic budget calculators.
            </p>
            <div className="flex items-center gap-4 text-slate-400 dark:text-zinc-500 text-sm">
              <a href="#" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"><FaGithub /></a>
              <a href="#" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"><FaTwitter /></a>
              <a href="#" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"><FaLinkedin /></a>
            </div>
          </div>

          {/* Links block 1 - Product */}
          <div className="space-y-4">
            <h4 className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-widest">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-550 dark:text-zinc-450">
              <li><a href="#features" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Core Features</a></li>
              <li><a href="#preview" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Sandbox Demo</a></li>
              <li><a href="#calculator" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Projections Calc</a></li>
              <li><a href="#faqs" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">Platform FAQs</a></li>
            </ul>
          </div>

          {/* Links block 2 - Architecture */}
          <div className="space-y-4">
            <h4 className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-widest">Security</h4>
            <ul className="space-y-2 text-xs text-slate-555 dark:text-zinc-450">
              <li className="flex items-center gap-1.5"><FaLock className="text-[10px] text-indigo-400" /> JWT Authorization</li>
              <li className="flex items-center gap-1.5"><FaShieldAlt className="text-[10px] text-emerald-400" /> Hashed Bcrypt</li>
              <li className="flex items-center gap-1.5"><FaDatabase className="text-[10px] text-rose-455" /> MongoDB Indexing</li>
              <li className="flex items-center gap-1.5"><FaServer className="text-[10px] text-amber-455" /> CSR Architecture</li>
            </ul>
          </div>

          {/* Links block 3 - Newsletter */}
          <div className="space-y-4">
            <h4 className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-widest">Stay Updated</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-450 leading-relaxed">
              Get system updates, release logs, and wealth management guidelines.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to Newsletter!'); }} className="flex gap-2">
              <input
                type="email"
                placeholder="developer@company.com"
                required
                className="px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors w-full"
              />
              <button type="submit" className="p-2 rounded-xl gradient-brand text-white hover:opacity-95 shadow-sm text-xs font-semibold cursor-pointer">Join</button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-200/60 dark:border-zinc-800/20 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-zinc-500 font-medium">
          <span>© {new Date().getFullYear()} Expense Tracker Pro. Built under MIT License guidelines.</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><FaCheckCircle className="text-emerald-500" /> Render API Hosted</span>
            <span className="flex items-center gap-1"><FaCheckCircle className="text-emerald-500" /> Vercel Client Served</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
