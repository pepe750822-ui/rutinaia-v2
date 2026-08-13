import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import type { BodyMeasurements } from '../../types/user';
import { formatCentimeters } from '../../utils/formatters';

const METRICS: Array<{ key: keyof BodyMeasurements; label: string }> = [
  { key: 'waistCm', label: 'Cintura' },
  { key: 'chestCm', label: 'Pecho' },
  { key: 'armsCm', label: 'Brazos' },
  { key: 'legsCm', label: 'Piernas' },
];

interface BodyMeasurementsProps {
  measurements: BodyMeasurements[];
  unit: 'kg' | 'lbs';
}

export function BodyMeasurements({ measurements, unit }: BodyMeasurementsProps) {
  const { colors } = useAppTheme();
  const latest = measurements[measurements.length - 1];
  const previous = measurements[measurements.length - 2];

  if (!latest) return null;

  return (
    <View style={styles.grid}>
      {METRICS.map((metric) => {
        const current = latest[metric.key] as number | undefined;
        const prev = previous?.[metric.key] as number | undefined;
        if (current == null) return null;
        const delta = prev != null ? current - prev : null;

        return (
          <View
            key={metric.key}
            style={[
              styles.cell,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.label, { color: colors.textMuted }]}>{metric.label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {formatCentimeters(current, unit).split(' ')[0]}
              <Text style={styles.unit}> {formatCentimeters(current, unit).split(' ')[1]}</Text>
            </Text>
            {delta != null && (
              <Text
                style={[
                  styles.delta,
                  { color: delta <= 0 && metric.key !== 'chestCm' ? colors.success : colors.textMuted },
                ]}
              >
                {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs anterior
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Layout.spacing.sm,
  },
  cell: {
    width: '48%',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  label: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
  value: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
    marginTop: Layout.spacing.xs,
  },
  unit: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
  delta: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
    marginTop: Layout.spacing.xs,
  },
});