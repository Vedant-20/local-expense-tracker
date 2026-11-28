import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = '📊',
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-10 rounded-2xl border border-dashed border-slate-300/90 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 transition-colors duration-200">
      <div
        className="w-14 h-14 sm:w-16 sm:h-16 mb-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl sm:text-3xl select-none"
        aria-hidden="true"
      >
        {icon}
      </div>

      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs mt-1.5 leading-relaxed">
        {description}
      </p>
    </div>
  );
};

export default EmptyState;
