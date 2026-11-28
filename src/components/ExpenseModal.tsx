import React, { useState, useEffect } from 'react';
import type { Expense, Category } from '../types';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSubmit: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  editExpense?: Expense | null;
  defaultMonth: number;
  defaultYear: number;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type ExpenseFormProps = Omit<ExpenseModalProps, 'isOpen'>;

const ExpenseModalForm: React.FC<ExpenseFormProps> = ({
  onClose,
  categories,
  onSubmit,
  editExpense,
  defaultMonth,
  defaultYear,
}) => {
  const [title, setTitle] = useState(() => editExpense?.title ?? '');
  const [amount, setAmount] = useState(() =>
    editExpense ? editExpense.amount.toString() : ''
  );
  const [categoryId, setCategoryId] = useState(
    () => editExpense?.categoryId ?? (categories.length > 0 ? categories[0].id : '')
  );
  const [month, setMonth] = useState(() => editExpense?.month ?? defaultMonth);
  const [year, setYear] = useState(() => editExpense?.year ?? defaultYear);
  const [errors, setErrors] = useState<{
    title?: string;
    amount?: string;
    category?: string;
  }>({});

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear + 1 - 2020 + 1 },
    (_, i) => 2020 + i
  );

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalStyle;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const validate = () => {
    const newErrors: { title?: string; amount?: string; category?: string } = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Amount must be greater than ₹0';
    }

    if (!categoryId) {
      newErrors.category = 'Please select a category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      amount: parseFloat(amount),
      categoryId,
      month: Number(month),
      year: Number(year),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border-t sm:border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 max-h-[90dvh] overflow-y-auto animate-slide-up sm:animate-scale-in text-slate-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <div>
            <h2
              id="expense-modal-title"
              className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {editExpense ? 'Edit Expense' : 'Add Expense'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {editExpense
                ? 'Update the expense details below'
                : 'Select billing month, category, and INR amount'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Month & Year Selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="expense-month"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Month
              </label>
              <div className="relative">
                <select
                  id="expense-month"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 pr-9 appearance-none rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm font-medium"
                >
                  {MONTH_NAMES.map((name, index) => (
                    <option key={index + 1} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="expense-year"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Year
              </label>
              <div className="relative">
                <select
                  id="expense-year"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 pr-9 appearance-none rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm font-medium"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Title Field */}
          <div>
            <label
              htmlFor="expense-title"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Title
            </label>
            <input
              id="expense-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g. Grocery shopping, Electricity bill"
              className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm sm:text-base ${
                errors.title
                  ? 'border-red-500'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.title}</p>
            )}
          </div>

          {/* Amount Field (INR) */}
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 dark:text-slate-400 font-bold text-base sm:text-lg">
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                placeholder="0.00"
                className={`w-full pl-9 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-base sm:text-lg font-semibold tabular-nums ${
                  errors.amount
                    ? 'border-red-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.amount}</p>
            )}
          </div>

          {/* Category Dropdown */}
          <div>
            <label
              htmlFor="expense-category"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Category
            </label>
            <div className="relative">
              <select
                id="expense-category"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
                className={`w-full px-4 py-3 pr-10 appearance-none rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm sm:text-base font-medium ${
                  errors.category
                    ? 'border-red-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {categories.length === 0 ? (
                  <option value="" disabled>
                    No categories available
                  </option>
                ) : (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))
                )}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            {errors.category && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.category}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {editExpense ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  editExpense,
  ...rest
}) => {
  if (!isOpen) return null;

  return (
    <ExpenseModalForm
      key={editExpense?.id ?? 'new'}
      editExpense={editExpense}
      {...rest}
    />
  );
};

export default ExpenseModal;
