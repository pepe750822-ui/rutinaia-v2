import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Trophy } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import type { WorkoutSession } from '../../types/workout';
import { getExercise } from '../../data/exercises';
import { formatKilograms } from '../../utils/formatters';

interface StrengthProgressProps {
  sessions: WorkoutSession[];
  unit: 'kg' | 'lbs';
  limit?: number;
}

interface PR {
  exerciseName: string;
  weight: number | undefined;
  reps: number;
  date: string;
}

function computePRs(sessions: WorkoutSession[]): PR[] {
  const best = new Map<string, PR>();
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );

  for (const session of sorted) {
    for (const ex of session.exercises) {
      const maxSet = ex.sets.reduce<{ weight: number | undefined; reps: number }>(
        (acc, set) => {
          if (set.completed && (set.weightKg ?? 0) > (acc.weight ?? 0)) {
            return { weight: set.weightKg, reps: set.reps };
          }
          return acc;
        },
        { weight: undefined, reps: 0 },
      );
      if (maxSet.weight == null) continue;
      const key = ex.exerciseId;
      const current = best.get(key);
      if (!current || (maxSet.weight > current.weight)) {
        best.set(key, {
          exerciseName: getExercise(ex.exerciseId).name,
          weight: maxSet.weight,
          reps: maxSet.reps,
          date: session.startedAt.slice(0, 10),
        });
      }
    }
  }
  return Array.from(best.values()).sort((a, b) => b.weight! - a.weight!);
}

export function StrengthProgress({
  sessions,
  unit,
  limit = 5,
}: StrengthProgressProps) {
  const { colors } = useAppTheme();
  const prs = computePRs(sessions).slice(0, limit);

  if (prs.length === 0) {
    return (
      <View style={styles.empty}>
        <Trophy size={22} color={colors.textMuted} />
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Registra entrenamientos para ver tus marcas personales.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {prs.map((pr, index) => (
        <View
          key={`${pr.exerciseName}-${index}`}
          style={[
            styles.row,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.medal, { backgroundColor: colors.primary }]}>
            <Text style={styles.medalText}>{index + 1}</Text>
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {pr.exerciseName}
            </Text>
            <Text style={[styles.date, { color: colors.textMuted }]}>{pr.date}</Text>
          </View>
          <View style={styles.valueWrap}>
            <Text style={[styles.weight, { color: colors.primaryLight }]}>
              {formatKilograms(pr.weight ?? 0, unit)}
            </Text>
            <Text style={[styles.reps, { color: colors.textMuted }]}>{pr.reps} reps</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Layout.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
  },
  medal: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Layout.spacing.md,
  },
  medalText: {
    color: '#fff',
    fontWeight: '800',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
  date: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
  },
  valueWrap: {
    alignItems: 'flex-end',
  },
  weight: {
    fontSize: Layout.fonts.md,
    fontWeight: '800',
  },
  reps: {
    fontSize: Layout.fonts.xs,
  },
  empty: {
    alignItems: 'center',
    gap: Layout.spacing.sm,
    paddingVertical: Layout.spacing.xl,
  },
  emptyText: {
    fontSize: Layout.fonts.sm,
    textAlign: 'center',
  },
});