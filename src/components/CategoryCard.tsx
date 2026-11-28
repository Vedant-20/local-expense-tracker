import React from 'react';
import type { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  expenseCount: number;
  totalSpent?: number;
  onDelete: (id: string) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  expenseCount,
  totalSpent = 0,
  onDelete,
}) => {
  const canDelete = expenseCount === 0;

  return (
    <div
      className="relative flex items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden"
      style={{
        borderLeftWidth: '4px',
        borderLeftColor: category.color,
      }}
    >
      {/* Category Info */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-xl sm:text-2xl shrink-0"
          style={{
            backgroundColor: `${category.color}20`,
          }}
          aria-hidden="true"
        >
          {category.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
              {category.name}
            </h3>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: category.color }}
              title={`Color: ${category.color}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium text-[11px]">
              {expenseCount === 0
                ? '0 expenses'
                : `${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'}`}
            </span>
            {totalSpent > 0 && (
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                ₹{totalSpent.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Delete Action Button */}
      <div className="shrink-0">
        <button
          type="button"
          disabled={!canDelete}
          onClick={() => canDelete && onDelete(category.id)}
          title={
            canDelete
              ? `Delete ${category.name}`
              : `In use by ${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'}`
          }
          aria-label={
            canDelete
              ? `Delete ${category.name}`
              : `Cannot delete ${category.name} because it has expenses`
          }
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
            canDelete
              ? 'text-slate-400 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 active:scale-95'
              : 'text-slate-300 dark:text-slate-700 opacity-50 cursor-not-allowed'
          }`}
        >
          <svg
            className="w-[18px] h-[18px]"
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
  );
};

export default CategoryCard;
