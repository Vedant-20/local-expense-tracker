import React from 'react';
import type { Expense, Category } from '../types';

interface ExpenseCardProps {
  expense: Expense;
  category: Category | undefined;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expense,
  category,
  onEdit,
  onDelete,
}) => {
  const categoryIcon = category?.icon || '📦';
  const categoryName = category?.name || 'Uncategorized';
  const categoryColor = category?.color || '#94A3B8';

  const formattedAmount = `₹${Number(expense.amount).toLocaleString('en-IN')}`;

  const formattedDate = expense.createdAt
    ? new Date(expense.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="group flex items-center justify-between gap-3 p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-slate-300/80 dark:hover:border-slate-700 transition-all duration-200">
      {/* Left: Category Icon + Details */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 text-lg sm:text-xl transition-transform duration-200 group-hover:scale-105"
          style={{
            backgroundColor: `${categoryColor}1f`,
            border: `1.5px solid ${categoryColor}40`,
          }}
          aria-hidden="true"
        >
          {categoryIcon}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white truncate">
            {expense.title}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 truncate">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: categoryColor }}
              />
              <span className="truncate">{categoryName}</span>
            </span>
            {formattedDate && (
              <>
                <span className="text-slate-300 dark:text-slate-600 shrink-0">•</span>
                <span className="text-slate-400 dark:text-slate-500 shrink-0">
                  {formattedDate}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right: Amount + Accessible Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">
          {formattedAmount}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(expense)}
            aria-label={`Edit ${expense.title}`}
            title="Edit expense"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-95"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.85}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onDelete(expense.id)}
            aria-label={`Delete ${expense.title}`}
            title="Delete expense"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.85}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseCard;
