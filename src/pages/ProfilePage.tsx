import React, { useState, useMemo, useEffect } from 'react';
import { useAppData } from '../hooks/useAppData';
import ThemeToggle from '../components/ThemeToggle';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

export const ProfilePage: React.FC = () => {
  const {
    theme,
    setTheme,
    expenses,
    categories,
    isVaultPopulated,
    clearAllData,
  } = useAppData();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [clearSuccessBanner, setClearSuccessBanner] = useState<boolean>(false);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const totalSpentAllTime = useMemo(() => {
    return expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [expenses]);

  useEffect(() => {
    if (!clearSuccessBanner) return;
    const timer = window.setTimeout(() => setClearSuccessBanner(false), 4500);
    return () => window.clearTimeout(timer);
  }, [clearSuccessBanner]);

  const handleConfirmClearAll = () => {
    clearAllData();
    setShowDeleteConfirm(false);
    setClearSuccessBanner(true);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Header */}
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Profile & Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Appearance, local encryption status, and storage controls
        </p>
      </header>

      {/* Success Feedback Banner after Wipe */}
      {clearSuccessBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 animate-fade-in"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
            <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <span>All local storage data for Expense Tracker has been permanently cleared.</span>
          </div>
          <button
            type="button"
            onClick={() => setClearSuccessBanner(false)}
            aria-label="Dismiss notification"
            className="text-emerald-600 dark:text-emerald-400 hover:opacity-75 p-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* 2. Responsive Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Vault Info & Appearance */}
        <div className="lg:col-span-5 space-y-5">
          {/* App Info & Encryption Status Card */}
          <section className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-2xl shadow-md shadow-indigo-500/25 shrink-0">
                💳
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                    Expense Tracker
                  </h2>
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60 shrink-0">
                    Local
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Private browser-only financial tracking with AES-256-GCM encryption.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <span
                  className={`w-2 h-2 rounded-full inline-block ${
                    isVaultPopulated ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                {isVaultPopulated ? 'Encrypted Vault Active' : 'Local Storage Empty'}
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                1 key (AES-GCM)
              </span>
            </div>
          </section>

          {/* Theme Section Card */}
          <section className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Appearance
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Default is Dark mode
                </p>
              </div>

              <ThemeToggle
                theme={theme}
                onToggle={toggleTheme}
                onSelectTheme={setTheme}
                variant="segmented"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Storage Summary & Danger Zone */}
        <div className="lg:col-span-7 space-y-5">
          <section className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Data & Local Storage
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Stored under a single encrypted key in your browser with zero server sync
              </p>
            </div>

            {/* Storage Statistics Grid */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                <span className="block text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                  Expenses
                </span>
                <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-white mt-1 block tabular-nums">
                  {expenses.length}
                </span>
              </div>

              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                <span className="block text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                  Categories
                </span>
                <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-white mt-1 block tabular-nums">
                  {categories.length}
                </span>
              </div>

              <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-center">
                <span className="block text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Spent
                </span>
                <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-white mt-1 block truncate tabular-nums">
                  ₹{totalSpentAllTime.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Danger Zone / Delete All Data */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 rounded-xl bg-red-50/70 dark:bg-red-950/25 border border-red-200/70 dark:border-red-900/50">
                <div>
                  <p className="text-sm font-bold text-red-700 dark:text-red-400">
                    Delete All Data
                  </p>
                  <p className="text-xs text-red-600/85 dark:text-red-300/80 mt-0.5 leading-relaxed">
                    Permanently erase all expenses, custom categories, and clear encrypted local storage.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-red-600 hover:bg-red-700 shadow-sm shadow-red-600/25 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95 shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                  <span>Delete All Data</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 3. Footer Info */}
      <footer className="text-center pt-2 pb-4 space-y-1">
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5 font-medium">
          <svg className="w-4 h-4 text-emerald-500 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
          </svg>
          AES-256-GCM Encrypted Local Storage
        </p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Your financial data never leaves your browser.
        </p>
      </footer>

      {/* 4. Warning Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmClearAll}
        title="All Data Will Be Lost Forever"
        message="Once you confirm, all your recorded expenses, custom categories, and local storage data for this app will be permanently erased and cannot be recovered."
        confirmLabel="Yes, Delete Everything"
      />
    </div>
  );
};

export default ProfilePage;
