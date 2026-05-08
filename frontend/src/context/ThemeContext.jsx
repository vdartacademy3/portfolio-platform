import { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = ['dark', 'light', 'professional', 'minimal'];
export const LAYOUTS = ['default', 'compact', 'spacious'];

// Which themes use dark-mode Tailwind utilities
const DARK_THEMES = new Set(['dark', 'professional']);

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(
    () => localStorage.getItem('portfolioTheme') || 'dark'
  );
  const [layout, setLayoutState] = useState(
    () => localStorage.getItem('portfolioLayout') || 'default'
  );

  // Apply theme class + Tailwind dark class to <html>
  useEffect(() => {
    const root = document.documentElement;

    // Remove old theme classes
    THEMES.forEach((t) => root.classList.remove(`theme-${t}`));
    root.classList.add(`theme-${theme}`);

    // Tailwind dark mode
    if (DARK_THEMES.has(theme)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    localStorage.setItem('portfolioTheme', theme);
  }, [theme]);

  // Apply layout class to <html>
  useEffect(() => {
    const root = document.documentElement;
    LAYOUTS.forEach((l) => root.classList.remove(`layout-${l}`));
    root.classList.add(`layout-${layout}`);
    localStorage.setItem('portfolioLayout', layout);
  }, [layout]);

  function setTheme(t) {
    if (THEMES.includes(t)) setThemeState(t);
  }

  function setLayout(l) {
    if (LAYOUTS.includes(l)) setLayoutState(l);
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        layout,
        setLayout,
        isDark: DARK_THEMES.has(theme),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
