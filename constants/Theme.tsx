import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StatusBar, type StatusBarStyle } from 'expo-status-bar';
import { darkColors, lightColors, type ColorPalette } from './Colors';
import { useSettingsStore } from '../stores/settingsStore';

interface ThemeContextValue {
  colors: ColorPalette;
  isDark: boolean;
  statusBarStyle: StatusBarStyle;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: darkColors,
  isDark: true,
  statusBarStyle: 'light',
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSettingsStore((s) => s.theme);
  const isDark = theme !== 'light';
  const colors = isDark ? darkColors : lightColors;

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors,
      isDark,
      statusBarStyle: isDark ? 'light' : 'dark',
    }),
    [colors, isDark],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={value.statusBarStyle} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme debe usarse dentro de <ThemeProvider>');
  }
  return ctx;
}