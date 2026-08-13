import { useAppTheme as useAppThemeFromContext } from '../constants/Theme';

export function useTheme() {
  return useAppThemeFromContext();
}