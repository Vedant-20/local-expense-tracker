import React from 'react';

interface MonthYearPickerProps {
  selectedMonth: number; // 1-12
  selectedYear: number;
  onSelect: (month: number, year: number) => void;
  /** Optional set of month numbers (1-12) that have at least one expense in selectedYear */
  activeMonthsInYear?: Set<number>;
}

const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const FULL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MIN_YEAR = 2020;

export const MonthYearPicker: React.FC<MonthYearPickerProps> = ({
  selectedMonth,
  selectedYear,
  onSelect,
  activeMonthsInYear,
}) => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const maxYear = currentYear + 1;

  const isCurrentPeriod =
    selectedMonth === currentMonth && selectedYear === currentYear;

  const shortYear = String(selectedYear).slice(-2);

  const handlePrevYear = () => {
    if (selectedYear > MIN_YEAR) {
      onSelect(selectedMonth, selectedYear - 1);
    }
  };

  const handleNextYear = () => {
    if (selectedYear < maxYear) {
      onSelect(selectedMonth, selectedYear + 1);
    }
  };

  const handleJumpToday = () => {
    onSelect(currentMonth, currentYear);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors duration-200 select-none">
      {/* Header: Active period label + Today chip + Year Pill Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Period
          </h2>
          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            {FULL_MONTH_NAMES[selectedMonth - 1]} {selectedYear}
          </span>
          {!isCurrentPeriod && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
            >
              Today
            </button>
          )}
        </div>

        {/* Compact Year Pill Stepper */}
        <div
          className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800/90 p-0.5 border border-slate-200/70 dark:border-slate-700/70"
          role="group"
          aria-label="Year selector"
        >
          <button
            type="button"
            onClick={handlePrevYear}
            disabled={selectedYear <= MIN_YEAR}
            aria-label="Previous year"
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:hover:bg-transparent transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>

          <span className="px-2.5 text-xs sm:text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {selectedYear}
          </span>

          <button
            type="button"
            onClick={handleNextYear}
            disabled={selectedYear >= maxYear}
            aria-label="Next year"
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:hover:bg-transparent transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Responsive Month + Year Pill Grid (zero horizontal clipping) */}
      <div
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-4 gap-2"
        role="group"
        aria-label="Month and year pills"
      >
        {SHORT_MONTH_NAMES.map((name, index) => {
          const monthNumber = index + 1;
          const isSelected = monthNumber === selectedMonth;
          const isTodayMonth =
            monthNumber === currentMonth && selectedYear === currentYear;
          const hasData = activeMonthsInYear?.has(monthNumber) ?? false;

          return (
            <button
              key={monthNumber}
              type="button"
              onClick={() => onSelect(monthNumber, selectedYear)}
              aria-pressed={isSelected}
              aria-label={`${FULL_MONTH_NAMES[index]} ${selectedYear}`}
              className={`relative flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-full text-xs sm:text-[13px] transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isSelected
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-sm shadow-indigo-500/25'
                  : isTodayMonth
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-300/80 dark:border-indigo-700/70 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50'
                    : 'bg-slate-100/85 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 font-medium border border-transparent hover:bg-slate-200/80 dark:hover:bg-slate-700/80 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="truncate">
                {name} &apos;{shortYear}
              </span>
              {hasData && (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSelected
                      ? 'bg-white/90'
                      : 'bg-emerald-500 dark:bg-emerald-400'
                  }`}
                  title="Has expenses"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MonthYearPicker;
