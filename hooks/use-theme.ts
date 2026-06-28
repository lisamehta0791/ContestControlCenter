import { useContext } from 'react';
import { ThemeContext } from '@/lib/theme-context';

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return default values when not in provider (during SSR/build)
    return {
      isDark: true,
      toggleTheme: () => {},
    };
  }
  return context;
}
