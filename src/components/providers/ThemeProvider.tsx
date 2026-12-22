'use client';

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: ReactNode;
}

const darkMode = '(prefers-color-scheme: dark)';

function readTheme(): Theme {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia(darkMode).matches ? 'dark' : 'light';
}

function subscribeTheme(notify: () => void) {
  const media = window.matchMedia(darkMode);
  media.addEventListener('change', notify);
  window.addEventListener('storage', notify);
  window.addEventListener('themechange', notify);
  return () => {
    media.removeEventListener('change', notify);
    window.removeEventListener('storage', notify);
    window.removeEventListener('themechange', notify);
  };
}

function setTheme(theme: Theme) {
  localStorage.setItem('theme', theme);
  window.dispatchEvent(new Event('themechange'));
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, readTheme, () => 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = readTheme();
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
