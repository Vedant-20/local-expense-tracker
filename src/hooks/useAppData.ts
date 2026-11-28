import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  createElement,
  type ReactNode,
} from 'react';
import type { AppData, Category, Expense } from '../types';
import { loadData, saveData, clearData, hasStoredData } from '../utils/storage';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Food & Dining', color: '#FF6B6B', icon: '🍔' },
  { id: 'cat-2', name: 'Transport', color: '#4ECDC4', icon: '🚗' },
  { id: 'cat-3', name: 'Shopping', color: '#45B7D1', icon: '🛍️' },
  { id: 'cat-4', name: 'Bills & Utilities', color: '#96CEB4', icon: '💡' },
  { id: 'cat-5', name: 'Entertainment', color: '#F59E0B', icon: '🎬' },
  { id: 'cat-6', name: 'Health', color: '#C084FC', icon: '💊' },
  { id: 'cat-7', name: 'Other', color: '#94A3B8', icon: '📦' },
];

export interface AppDataContextValue {
  expenses: Expense[];
  categories: Category[];
  theme: 'dark' | 'light';
  isLoading: boolean;
  isVaultPopulated: boolean;
  setTheme: (theme: 'dark' | 'light') => void;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => void;
  deleteExpense: (id: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;
  clearAllData: () => void;
  getExpensesByMonth: (month: number, year: number) => Expense[];
}

export const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isVaultPopulated, setIsVaultPopulated] = useState<boolean>(() => hasStoredData());
  // Incremented strictly on user-initiated changes; 0 prevents auto-saving after load or clearAllData
  const [dataRevision, setDataRevision] = useState<number>(0);

  // On mount, load stored encrypted data or fall back to defaults
  useEffect(() => {
    let isMounted = true;

    async function initializeData() {
      try {
        const stored = await loadData();
        if (!isMounted) return;

        if (stored) {
          setExpenses(stored.expenses ?? []);
          setCategories(
            stored.categories && stored.categories.length > 0
              ? stored.categories
              : DEFAULT_CATEGORIES
          );
          setThemeState(stored.theme === 'light' ? 'light' : 'dark');
          setIsVaultPopulated(true);
        } else {
          setExpenses([]);
          setCategories(DEFAULT_CATEGORIES);
          setThemeState('dark');
          setIsVaultPopulated(hasStoredData());
        }
      } catch (err) {
        console.error('Failed to initialize app data from storage:', err);
        if (isMounted) {
          setExpenses([]);
          setCategories(DEFAULT_CATEGORIES);
          setThemeState('dark');
          setIsVaultPopulated(false);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initializeData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Persist to encrypted localStorage only when user makes an actual change
  useEffect(() => {
    if (isLoading || dataRevision === 0) {
      return;
    }

    let cancelled = false;
    const appData: AppData = {
      expenses,
      categories,
      theme,
    };

    saveData(appData).then((saved) => {
      if (!cancelled && saved) {
        setIsVaultPopulated(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [expenses, categories, theme, isLoading, dataRevision]);

  const setTheme = useCallback((newTheme: 'dark' | 'light') => {
    setThemeState(newTheme);
    setDataRevision((r) => r + 1);
  }, []);

  const addExpense = useCallback(
    (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
      const newExpense: Expense = {
        ...expenseData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [newExpense, ...prev]);
      setDataRevision((r) => r + 1);
    },
    []
  );

  const updateExpense = useCallback(
    (id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === id ? { ...expense, ...data } : expense
        )
      );
      setDataRevision((r) => r + 1);
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    setDataRevision((r) => r + 1);
  }, []);

  const addCategory = useCallback((categoryData: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...categoryData,
      id: crypto.randomUUID(),
    };
    setCategories((prev) => [...prev, newCategory]);
    setDataRevision((r) => r + 1);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    setDataRevision((r) => r + 1);
  }, []);

  const clearAllData = useCallback(() => {
    clearData();
    setDataRevision(0);
    setExpenses([]);
    setCategories(DEFAULT_CATEGORIES);
    setThemeState('dark');
    setIsVaultPopulated(false);
  }, []);

  const getExpensesByMonth = useCallback(
    (month: number, year: number): Expense[] => {
      return expenses
        .filter((expense) => expense.month === month && expense.year === year)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    },
    [expenses]
  );

  const contextValue: AppDataContextValue = useMemo(
    () => ({
      expenses,
      categories,
      theme,
      isLoading,
      isVaultPopulated,
      setTheme,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      deleteCategory,
      clearAllData,
      getExpensesByMonth,
    }),
    [
      expenses,
      categories,
      theme,
      isLoading,
      isVaultPopulated,
      setTheme,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      deleteCategory,
      clearAllData,
      getExpensesByMonth,
    ]
  );

  return createElement(AppDataContext.Provider, { value: contextValue }, children);
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
