import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, ChevronDown, Dumbbell, Timer } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import type { Exercise, PlannedExercise, LoggedExercise } from '../../types/workout';
import { getExercise } from '../../data/exercises';

interface ExerciseCardProps {
  planned: PlannedExercise;
  logged: LoggedExercise | undefined;
  onPress: () => void;
  completedSets: number;
}

export function ExerciseCard({ planned, logged, onPress }: ExerciseCardProps) {
  const { colors } = useAppTheme();
  const exercise: Exercise = getExercise(planned.exerciseId);
  const sets = logged?.sets ?? [];
  const completedSets = sets.filter((s) => s.completed).length;
  const completed = logged?.completed ?? false;
  const totalSets = planned.sets.length;

  return (
    <Pressable onPress={onPress} style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderColor: completed ? colors.success : colors.border,
          },
        ]}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.surfaceLight }]}>
          <Dumbbell size={20} color={colors.primaryLight} />
        </View>

        <View style={styles.body}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {exercise.name}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {totalSets} series · {planned.sets[0]?.reps ?? '—'} reps ·{' '}
            <Timer size={11} color={colors.textMuted} /> {(planned.restSeconds / 60).toFixed(0)} min
          </Text>

          {logged != null && (
            <View style={styles.setsRow}>
              {sets.map((set, index) => (
                <View
                  key={index}
                  style={[
                    styles.setDot,
                    {
                      backgroundColor: set.completed ? colors.success : colors.border,
                    },
                  ]}
                />
              ))}
            </View>
          )}

          {completedSets > 0 && (
            <Text style={[styles.progress, { color: colors.success }]}>
              {completedSets}/{totalSets} series
            </Text>
          )}
        </View>

        <View style={styles.right}>
          {completed ? (
            <CheckCircle2 size={24} color={colors.success} />
          ) : (
            <Pressable hitSlop={8} onPress={onPress} accessibilityLabel={`Detalle de ${exercise.name}`}>
              <Text style={[styles.view, { color: colors.primaryLight }]}>Ver</Text>
            </Pressable>
          )}
          <ChevronDown size={16} color={colors.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Layout.spacing.md,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: Layout.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Layout.spacing.md,
  },
  body: {
    flex: 1,
  },
  name: {
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
  meta: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  setsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: Layout.spacing.sm,
  },
  setDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  progress: {
    fontSize: Layout.fonts.xs,
    fontWeight: '700',
    marginTop: Layout.spacing.xs,
  },
  right: {
    alignItems: 'center',
    gap: Layout.spacing.xs,
    marginLeft: Layout.spacing.sm,
  },
  view: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
  },
});