import React, { useState, useMemo } from 'react';
import { useAppData } from '../hooks/useAppData';
import MonthYearPicker from '../components/MonthYearPicker';
import ExpenseChart from '../components/ExpenseChart';
import ExpenseCard from '../components/ExpenseCard';
import ExpenseModal from '../components/ExpenseModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import ThemeToggle from '../components/ThemeToggle';
import EmptyState from '../components/EmptyState';
import type { Expense } from '../types';

const FULL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const HomePage: React.FC = () => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(null);

  const {
    expenses,
    categories,
    theme,
    setTheme,
    getExpensesByMonth,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useAppData();

  const monthlyExpenses = useMemo(() => {
    return getExpensesByMonth(selectedMonth, selectedYear);
  }, [getExpensesByMonth, selectedMonth, selectedYear]);

  const totalMonthlySpend = useMemo(() => {
    return monthlyExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [monthlyExpenses]);

  const activeMonthsInYear = useMemo(() => {
    const set = new Set<number>();
    expenses.forEach((exp) => {
      if (exp.year === selectedYear) {
        set.add(exp.month);
      }
    });
    return set;
  }, [expenses, selectedYear]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, (typeof categories)[0]>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const selectedPeriodLabel = `${FULL_MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`;

  const handleMonthYearSelect = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setShowAddModal(true);
  };

  const handleEditClick = (expense: Expense) => {
    setEditingExpense(expense);
    setShowAddModal(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingExpenseId(id);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    if (deletingExpenseId) {
      deleteExpense(deletingExpenseId);
      setDeletingExpenseId(null);
    }
    setShowDeleteConfirm(false);
  };

  const handleModalSubmit = (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, expenseData);
    } else {
      addExpense(expenseData);
    }
    // Keep chart & list synced to the added/updated expense's month & year
    setSelectedMonth(expenseData.month);
    setSelectedYear(expenseData.year);
    setShowAddModal(false);
    setEditingExpense(null);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Top App Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {greeting}
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Encrypted
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate mt-0.5">
            Expense Tracker
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle
            theme={theme}
            onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            variant="icon"
          />
          <button
            type="button"
            onClick={handleOpenAdd}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/25 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Add Expense</span>
          </button>
        </div>
      </header>

      {/* 2. Responsive Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left / Top Analytics Column: Summary Card -> Chart -> Month & Year Pills */}
        <div className="lg:col-span-5 space-y-5">
          {/* Hero Spend Summary Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-700 text-white shadow-lg shadow-indigo-500/20">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-indigo-100 uppercase tracking-wider">
                {selectedPeriodLabel} Spend
              </p>
              <span className="text-xs font-medium bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                INR (₹)
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mt-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                ₹{totalMonthlySpend.toLocaleString('en-IN')}
              </h2>
              <span className="text-xs font-medium text-indigo-100">
                {monthlyExpenses.length}{' '}
                {monthlyExpenses.length === 1 ? 'transaction' : 'transactions'}
              </span>
            </div>
          </div>

          {/* Monthly Spending Chart */}
          <section aria-label="Spending Breakdown Chart">
            <ExpenseChart
              expenses={monthlyExpenses}
              categories={categories}
              theme={theme}
              periodLabel={selectedPeriodLabel}
            />
          </section>

          {/* Uncluttered Month & Year Pill Selector directly below the chart */}
          <section aria-label="Month and year selection">
            <MonthYearPicker
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              onSelect={handleMonthYearSelect}
              activeMonthsInYear={activeMonthsInYear}
            />
          </section>
        </div>

        {/* Right / Bottom Transactions Feed Column */}
        <section className="lg:col-span-7 space-y-3.5" aria-label="Transactions list">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Transactions
              </h2>
              <span className="text-xs px-2.5 py-0.5 font-semibold rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                {monthlyExpenses.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {monthlyExpenses.length > 0 && (
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Newest first
                </span>
              )}
            </div>
          </div>

          {monthlyExpenses.length === 0 ? (
            <EmptyState
              title={`No expenses in ${selectedPeriodLabel}`}
              description="Tap the + button to log an expense for any month and year."
              icon="💸"
            />
          ) : (
            <div className="space-y-2.5">
              {monthlyExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  category={categoryMap.get(expense.categoryId)}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Plus Icon Button (Floating Action Button on Home Tab) */}
      <button
        type="button"
        onClick={handleOpenAdd}
        aria-label="Add new expense"
        title="Add new expense"
        className="fixed bottom-[5.25rem] right-4 sm:bottom-24 sm:right-6 md:bottom-6 md:right-8 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center shadow-xl shadow-indigo-500/35 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 dark:focus-visible:ring-indigo-800"
      >
        <svg
          className="w-7 h-7"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>

      {/* 4. Modals */}
      <ExpenseModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingExpense(null);
        }}
        categories={categories}
        onSubmit={handleModalSubmit}
        editExpense={editingExpense}
        defaultMonth={currentMonth}
        defaultYear={currentYear}
      />

      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingExpenseId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Expense?"
        message="Are you sure you want to delete this expense? This action cannot be undone."
      />
    </div>
  );
};

export default HomePage;
