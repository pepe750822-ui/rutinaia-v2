import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface BarProps {
  label: string;
  value: number;
  target: number;
  color: string;
  unit?: string;
}

function MacroBar({ label, value, target, color, unit = 'g' }: BarProps) {
  const { colors } = useAppTheme();
  const percent = target > 0 ? (value / target) * 100 : 0;

  return (
    <View style={styles.barRow}>
      <View style={styles.barHeader}>
        <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.barValue, { color: colors.text }]}>
          {Math.round(value)}/{Math.round(target)} {unit}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(100, percent)}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
    </View>
  );
}

interface MacroProgressProps {
  protein: number;
  carbs: number;
  fat: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
}

export function MacroProgress({
  protein,
  carbs,
  fat,
  proteinTarget,
  carbsTarget,
  fatTarget,
}: MacroProgressProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <MacroBar label="Proteína" value={protein} target={proteinTarget} color={colors.primaryLight} />
      <MacroBar label="Carbohidratos" value={carbs} target={carbsTarget} color={colors.accent} />
      <MacroBar label="Grasas" value={fat} target={fatTarget} color={colors.warning} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Layout.spacing.md,
  },
  barRow: {
    gap: Layout.spacing.xs,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barLabel: {
    fontSize: Layout.fonts.xs,
    fontWeight: '700',
  },
  barValue: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});