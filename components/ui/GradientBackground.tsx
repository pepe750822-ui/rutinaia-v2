import React, { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { useAppTheme } from '../../constants/Theme';
import { darkColors, lightColors } from '../../constants/Colors';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

interface GradientBackgroundProps {
  children: React.ReactNode;
  colorsOverride?: string[];
}

export function GradientBackground({
  children,
  colorsOverride,
}: GradientBackgroundProps) {
  const { isDark } = useAppTheme();

  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  const colors =
    colorsOverride ??
    (isDark
      ? [darkColors.primaryDark, darkColors.background, darkColors.background]
      : [lightColors.primaryLight, lightColors.background, lightColors.background]);

  return (
    <LinearGradient
      colors={colors}
      locations={[0, 0.28, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      {children}
    </LinearGradient>
  );
}