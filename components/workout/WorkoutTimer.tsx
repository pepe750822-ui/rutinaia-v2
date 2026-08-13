import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { formatTimer } from '../../utils/formatters';

interface WorkoutTimerProps {
  totalSeconds: number;
  label?: string;
}

export function WorkoutTimer({
  totalSeconds,
  label = 'Tiempo de entrenamiento',
}: WorkoutTimerProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.time, { color: colors.text }]} accessibilityLiveRegion="polite">
        {formatTimer(totalSeconds)}
      </Text>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Layout.spacing.md,
  },
  time: {
    fontSize: 30,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
    marginTop: Layout.spacing.xs,
  },
});