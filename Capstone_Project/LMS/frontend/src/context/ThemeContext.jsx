import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('ls_theme') === 'dark');
  const [highContrast, setHighContrast] = useState(
    () => localStorage.getItem('ls_contrast') === 'high'
  );
  const [fontScale, setFontScale] = useState(() =>
    Number(localStorage.getItem('ls_font_scale') || 100)
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    localStorage.setItem('ls_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    localStorage.setItem('ls_contrast', highContrast ? 'high' : 'normal');
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    localStorage.setItem('ls_font_scale', String(fontScale));
  }, [fontScale]);

  return (
    <ThemeContext.Provider
      value={{
        dark,
        toggleDark: () => setDark((d) => !d),
        highContrast,
        toggleHighContrast: () => setHighContrast((c) => !c),
        fontScale,
        setFontScale,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
