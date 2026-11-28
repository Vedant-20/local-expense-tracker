import React, { useState, useMemo } from 'react';
import { useAppData } from '../hooks/useAppData';
import CategoryCard from '../components/CategoryCard';
import CategoryModal from '../components/CategoryModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import ThemeToggle from '../components/ThemeToggle';
import EmptyState from '../components/EmptyState';
import type { Category } from '../types';

export const CategoriesPage: React.FC = () => {
  const { categories, expenses, theme, setTheme, addCategory, deleteCategory } = useAppData();

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  const { expenseCountMap, expenseTotalMap } = useMemo(() => {
    const counts: Record<string, number> = {};
    const totals: Record<string, number> = {};
    expenses.forEach((expense) => {
      counts[expense.categoryId] = (counts[expense.categoryId] || 0) + 1;
      totals[expense.categoryId] =
        (totals[expense.categoryId] || 0) + (Number(expense.amount) || 0);
    });
    return { expenseCountMap: counts, expenseTotalMap: totals };
  }, [expenses]);

  const handleDeleteRequest = (id: string) => {
    const count = expenseCountMap[id] || 0;
    if (count > 0) return;
    setDeletingCategoryId(id);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    if (deletingCategoryId) {
      deleteCategory(deletingCategoryId);
      setDeletingCategoryId(null);
    }
    setShowDeleteConfirm(false);
  };

  const handleAddSubmit = (categoryData: Omit<Category, 'id'>) => {
    addCategory(categoryData);
    setShowAddModal(false);
  };

  const categoryToDelete = useMemo(() => {
    return categories.find((c) => c.id === deletingCategoryId);
  }, [categories, deletingCategoryId]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Categories
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize your spending ({categories.length}{' '}
            {categories.length === 1 ? 'category' : 'categories'})
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle
            theme={theme}
            onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            variant="icon"
          />
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/25 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>New Category</span>
          </button>
        </div>
      </header>

      {/* 2. Responsive Category Grid */}
      {categories.length === 0 ? (
        <EmptyState
          title="No Categories Found"
          description="Create custom categories to group and visualize your monthly expenses."
          icon="🏷️"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              expenseCount={expenseCountMap[cat.id] || 0}
              totalSpent={expenseTotalMap[cat.id] || 0}
              onDelete={handleDeleteRequest}
            />
          ))}

          {/* Quick Add Card */}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2.5 p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-white/50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 group active:scale-[0.99] min-h-[82px]"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <span className="text-sm font-semibold">Add Custom Category</span>
          </button>
        </div>
      )}

      {/* 3. Modals */}
      <CategoryModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddSubmit}
      />

      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingCategoryId(null);
        }}
        onConfirm={handleConfirmDelete}
        title={`Delete "${categoryToDelete?.name || 'Category'}"?`}
        message="You can only delete unused categories. This action cannot be undone."
      />
    </div>
  );
};

export default CategoriesPage;
