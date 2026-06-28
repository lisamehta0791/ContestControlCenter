'use client';

import React, { createContext, useEffect, useState, useCallback } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Load theme from localStorage on mount
    const saved = localStorage.getItem('theme');
    if (saved) {
      const theme = saved === 'dark';
      setIsDark(theme);
      applyTheme(theme);
    } else {
      applyTheme(true);
    }
    setIsMounted(true);
  }, []);

  const applyTheme = (dark: boolean) => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    if (dark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  };

  const toggleTheme = useCallback(() => {
    setIsDark(prev => {
      const newValue = !prev;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('theme', newValue ? 'dark' : 'light');
      }
      applyTheme(newValue);
      return newValue;
    });
  }, []);

  // Don't render context provider until after hydration to avoid SSR issues
  if (!isMounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
