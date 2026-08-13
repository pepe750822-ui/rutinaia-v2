export interface ColorPalette {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  accent: string;
  accentDark: string;
  background: string;
  surface: string;
  surfaceLight: string;
  card: string;
  glass: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  gradient: {
    primary: [string, string];
    success: [string, string];
    warning: [string, string];
  };
}

export const darkColors: ColorPalette = {
  primary: '#6c63ff',
  primaryDark: '#5a52d5',
  primaryLight: '#8b83ff',
  accent: '#00d4ff',
  accentDark: '#00b8d4',
  background: '#0a0a0f',
  surface: '#1a1a2e',
  surfaceLight: 'rgba(26, 26, 46, 0.6)',
  card: 'rgba(26, 26, 46, 0.8)',
  glass: 'rgba(26, 26, 46, 0.6)',
  text: '#ffffff',
  textSecondary: '#b0b0c0',
  textMuted: '#6b6b7b',
  border: 'rgba(108, 99, 255, 0.2)',
  success: '#00d47e',
  warning: '#fbbf24',
  error: '#ef4444',
  gradient: {
    primary: ['#6c63ff', '#00d4ff'],
    success: ['#00d47e', '#00b894'],
    warning: ['#fbbf24', '#f59e0b'],
  },
};

export const lightColors: ColorPalette = {
  primary: '#5a52d5',
  primaryDark: '#4840bd',
  primaryLight: '#8b83ff',
  accent: '#0096c4',
  accentDark: '#0080a8',
  background: '#f4f4f7',
  surface: '#ffffff',
  surfaceLight: 'rgba(255, 255, 255, 0.6)',
  card: 'rgba(255, 255, 255, 0.9)',
  glass: 'rgba(255, 255, 255, 0.65)',
  text: '#0a0a0f',
  textSecondary: '#45455a',
  textMuted: '#8b8ba0',
  border: 'rgba(90, 82, 213, 0.18)',
  success: '#00a868',
  warning: '#d97706',
  error: '#dc2626',
  gradient: {
    primary: ['#6c63ff', '#00d4ff'],
    success: ['#00d47e', '#00b894'],
    warning: ['#fbbf24', '#f59e0b'],
  },
};