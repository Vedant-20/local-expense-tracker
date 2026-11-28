import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartOptions,
  type ChartData,
} from 'chart.js';
import type { Expense, Category } from '../types';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ExpenseChartProps {
  expenses: Expense[];
  categories: Category[];
  theme?: 'dark' | 'light';
  periodLabel?: string;
}

interface BreakdownItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
}

export const ExpenseChart: React.FC<ExpenseChartProps> = ({
  expenses,
  categories,
  theme = 'dark',
  periodLabel,
}) => {
  const isDark = theme === 'dark';

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const { breakdown, totalSpending, hasExpenses } = useMemo(() => {
    const totalsByCat: Record<string, number> = {};
    let total = 0;

    expenses.forEach((expense) => {
      const amt = Number(expense.amount) || 0;
      total += amt;
      totalsByCat[expense.categoryId] = (totalsByCat[expense.categoryId] || 0) + amt;
    });

    const validEntries = Object.entries(totalsByCat)
      .filter(([, amt]) => amt > 0)
      .sort(([, a], [, b]) => b - a);

    const hasData = validEntries.length > 0 && total > 0;

    const items: BreakdownItem[] = validEntries.map(([catId, amount]) => {
      const cat = categoryMap.get(catId);
      return {
        id: catId,
        name: cat?.name || 'Uncategorized',
        icon: cat?.icon || '📦',
        color: cat?.color || '#94A3B8',
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      };
    });

    return {
      breakdown: items,
      totalSpending: total,
      hasExpenses: hasData,
    };
  }, [expenses, categoryMap]);

  const chartData: ChartData<'doughnut'> = useMemo(() => {
    if (!hasExpenses) {
      return {
        labels: ['No expenses'],
        datasets: [
          {
            data: [1],
            backgroundColor: [
              isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.25)',
            ],
            borderColor: ['transparent'],
            borderWidth: 0,
            hoverOffset: 0,
          },
        ],
      };
    }

    return {
      labels: breakdown.map((b) => `${b.icon} ${b.name}`),
      datasets: [
        {
          data: breakdown.map((b) => b.amount),
          backgroundColor: breakdown.map((b) => b.color),
          borderColor: isDark ? '#0f172a' : '#ffffff',
          borderWidth: 2,
          hoverOffset: 6,
          borderRadius: 4,
          spacing: 2,
        },
      ],
    };
  }, [hasExpenses, breakdown, isDark]);

  const chartOptions: ChartOptions<'doughnut'> = useMemo(() => {
    return {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '72%',
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: hasExpenses,
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#cbd5e1' : '#334155',
          borderColor: isDark ? 'rgba(51, 65, 85, 0.8)' : 'rgba(226, 232, 240, 1)',
          borderWidth: 1,
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          padding: 10,
          cornerRadius: 10,
          displayColors: true,
          boxWidth: 8,
          boxHeight: 8,
          callbacks: {
            label: (context) => {
              const val = context.parsed;
              return ` ₹${val.toLocaleString('en-IN')}`;
            },
          },
        },
      },
      animation: {
        animateScale: true,
        animateRotate: true,
        duration: 550,
      },
    };
  }, [hasExpenses, isDark]);

  const formattedTotal = `₹${totalSpending.toLocaleString('en-IN')}`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors duration-200">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Spending Breakdown
          </h2>
          {periodLabel && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {periodLabel}
            </p>
          )}
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
          {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Chart Container */}
      <div className="relative w-full max-w-[210px] sm:max-w-[230px] mx-auto aspect-square flex items-center justify-center">
        <Doughnut data={chartData} options={chartOptions} />

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {hasExpenses ? 'Total Spent' : 'No Spend'}
          </span>
          <span className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5 tabular-nums truncate max-w-full">
            {formattedTotal}
          </span>
        </div>
      </div>

      {/* Category Breakdown Legend */}
      {hasExpenses && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          {breakdown.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                    {item.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.percentage}%
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Subtle proportional progress bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(item.percentage, 3)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExpenseChart;
