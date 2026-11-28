'use client';

import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { useEffect } from 'react';
import {
  appearanceForColorTheme,
  applyColorTheme,
  persistColorTheme,
  readStoredColorTheme,
} from '@/lib/settings/colorTheme';

function ColorThemeSync({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();

  useEffect(() => {
    const colorTheme = readStoredColorTheme('studio');
    applyColorTheme(colorTheme);
    persistColorTheme(colorTheme);
    setTheme(appearanceForColorTheme(colorTheme));
  }, [setTheme]);

  return children;
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      forcedTheme={undefined}
      disableTransitionOnChange
    >
      <ColorThemeSync>{children}</ColorThemeSync>
    </NextThemesProvider>
  );
}
