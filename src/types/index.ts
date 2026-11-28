export interface Category {
  id: string;
  name: string;
  color: string; // hex color for chart slices
  icon: string; // emoji
}

export interface Expense {
  id: string; // crypto.randomUUID()
  title: string;
  amount: number; // in INR
  categoryId: string;
  month: number; // 1-12
  year: number;
  createdAt: string; // ISO date string
}

export interface AppData {
  expenses: Expense[];
  categories: Category[];
  theme: 'dark' | 'light';
}

export type TabType = 'home' | 'categories' | 'profile';
