import { useCallback, useEffect } from 'react';

export function useTheme(
  theme: 'dark' | 'light',
  setTheme: (theme: 'dark' | 'light') => void
) {
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Keep native form controls (<select>, scrollbars) aligned with the active theme
    root.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return { theme, toggleTheme };
}
