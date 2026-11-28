import React, { useState, useEffect } from 'react';
import type { Category } from '../types';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (category: Omit<Category, 'id'>) => void;
}

const EMOJI_OPTIONS = [
  '🍔', '🚗', '🛍️', '💡', '🎬', '💊', '📦', '🏠', '✈️', '📚',
  '💰', '🎮', '🎵', '🐾', '☕', '🎁', '💻', '🏋️', '🎨', '📱',
];

const COLOR_OPTIONS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#F59E0B', '#C084FC',
  '#FF8A5C', '#818CF8', '#EC4899', '#14B8A6', '#6366F1', '#EF4444',
];

const CategoryModalForm: React.FC<Omit<CategoryModalProps, 'isOpen'>> = ({
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(EMOJI_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [errors, setErrors] = useState<{
    name?: string;
    icon?: string;
    color?: string;
  }>({});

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
    const newErrors: { name?: string; icon?: string; color?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Category name is required';
    }
    if (!selectedIcon) {
      newErrors.icon = 'Please select an icon';
    }
    if (!selectedColor) {
      newErrors.color = 'Please select a color';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      icon: selectedIcon,
      color: selectedColor,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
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
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{
                backgroundColor: `${selectedColor}24`,
                border: `2px solid ${selectedColor}`,
              }}
            >
              {selectedIcon}
            </div>
            <div>
              <h2
                id="category-modal-title"
                className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                New Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Create a custom category for your expenses
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category Name */}
          <div>
            <label
              htmlFor="category-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Category Name
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Groceries, Rent, Fitness"
              className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm sm:text-base ${
                errors.name
                  ? 'border-red-500'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.name}</p>
            )}
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Choose Icon
            </label>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80">
              {EMOJI_OPTIONS.map((emoji) => {
                const isSelected = emoji === selectedIcon;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setSelectedIcon(emoji);
                      if (errors.icon) setErrors((prev) => ({ ...prev, icon: undefined }));
                    }}
                    className={`h-10 w-full flex items-center justify-center text-xl rounded-lg transition-all duration-150 active:scale-95 ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 shadow-sm ring-2 ring-indigo-500 scale-105'
                        : 'hover:bg-white/70 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
            {errors.icon && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.icon}</p>
            )}
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Choose Color
            </label>
            <div className="grid grid-cols-6 gap-2.5 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80">
              {COLOR_OPTIONS.map((color) => {
                const isSelected = color === selectedColor;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      if (errors.color) setErrors((prev) => ({ ...prev, color: undefined }));
                    }}
                    className={`h-9 w-full rounded-xl transition-all duration-150 flex items-center justify-center relative active:scale-95 ${
                      isSelected
                        ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 scale-105 shadow-xs'
                        : 'hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  >
                    {isSelected && (
                      <svg
                        className="w-4 h-4 text-white drop-shadow-xs"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
            {errors.color && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.color}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-1">
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Create Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;
  return <CategoryModalForm onClose={onClose} onSubmit={onSubmit} />;
};

export default CategoryModal;
