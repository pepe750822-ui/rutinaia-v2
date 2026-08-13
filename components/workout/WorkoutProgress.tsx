import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface WorkoutProgressProps {
  completedSets: number;
  totalSets: number;
  completedExercises: number;
  totalExercises: number;
}

export function WorkoutProgress({
  completedSets,
  totalSets,
  completedExercises,
  totalExercises,
}: WorkoutProgressProps) {
  const { colors } = useAppTheme();
  const setsPercent = totalSets === 0 ? 0 : (completedSets / totalSets) * 100;
  const exercisesPercent =
    totalExercises === 0 ? 0 : (completedExercises / totalExercises) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.barWrap}>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${setsPercent}%`,
                backgroundColor: colors.primaryLight,
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.barWrap}>
        <View style={[styles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${exercisesPercent}%`,
                backgroundColor: colors.success,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Layout.spacing.sm,
  },
  barWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});