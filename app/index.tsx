import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../constants/Theme';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Typography } from '../components/ui/Typography';
import { Layout } from '../constants/Layout';

export function LoadingScreen() {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.logoBadge}>
        <Typography variant="h1">🏋️</Typography>
      </View>
      <LoadingSpinner label="Preparando tu entrenamiento…" />
    </View>
  );
}

export { LoadingScreen as default };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    marginBottom: Layout.spacing.xl,
  },
});