import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useAppTheme } from '../../constants/Theme';
import type { BodyMeasurements } from '../../types/user';

interface WeightChartProps {
  data: BodyMeasurements[];
  unit: 'kg' | 'lbs';
}

export function WeightChart({ data, unit }: WeightChartProps) {
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();

  const weights = data
    .filter((m) => m.weightKg != null)
    .map((m) => ({
      label: m.date.slice(5, 10),
      value: unit === 'lbs' ? (m.weightKg as number) * 2.20462 : (m.weightKg as number),
    }));

  if (weights.length < 2) return null;

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 1,
    color: (opacity = 1) => (isDark ? `rgba(108, 99, 255, ${opacity})` : `rgba(90, 82, 213, ${opacity})`),
    labelColor: (opacity = 1) => `rgba(176, 176, 192, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: '5', strokeWidth: '2', stroke: colors.accent },
  };

  return (
    <View>
      <LineChart
        data={{
          labels: weights.map((w) => w.label),
          datasets: [{ data: weights.map((w) => w.value) }],
        }}
        width={Math.max(width - 48, 200)}
        height={220}
        yAxisSuffix={` ${unit}`}
        yAxisLabel=""
        chartConfig={chartConfig}
        bezier
        withInnerLines={false}
        fromZero={false}
        style={{ borderRadius: 16, paddingRight: 8 }}
      />
    </View>
  );
}