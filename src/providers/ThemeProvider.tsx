'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  appearanceForColorTheme,
  applyColorTheme,
  isPhoneLayout,
  persistColorTheme,
  readPhoneColorTheme,
  readStoredColorTheme,
} from '@/lib/settings/colorTheme';

type Appearance = 'light' | 'dark';

type ThemeContextValue = {
  theme: Appearance;
  resolvedTheme: Appearance;
  setTheme: (theme: string) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: () => undefined,
    };
  }
  return ctx;
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<Appearance>('light');

  const setTheme = useCallback((next: string) => {
    const appearance: Appearance = next === 'dark' ? 'dark' : 'light';
    setThemeState(appearance);

    if (typeof document === 'undefined') return;

    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(appearance);
    try {
      window.localStorage.setItem('theme', appearance);
    } catch {
      // ignore quota / private mode
    }
  }, []);

  useEffect(() => {
    const desktopTheme = readStoredColorTheme('studio');
    persistColorTheme(desktopTheme);
    const colorTheme = isPhoneLayout() ? readPhoneColorTheme() : desktopTheme;
    applyColorTheme(colorTheme);
    setTheme(appearanceForColorTheme(colorTheme));
  }, [setTheme]);

  const value = useMemo(
    () => ({ theme, resolvedTheme: theme, setTheme }),
    [theme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
