import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRoute, useNavigation, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarCheck, Flame, Share2, Timer } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Screen } from '../components/ui/Screen';
import { Typography } from '../components/ui/Typography';
import { Button } from '../components/ui/Button';
import { useWorkoutStore } from '../stores/workoutStore';
import { getExercise } from '../data/exercises';
import type { RootStackParamList } from '../types/navigation';

type SummaryRoute = RouteProp<RootStackParamList, 'WorkoutSummary'>;

export function WorkoutSummaryScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<SummaryRoute>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const session = useWorkoutStore((s) => s.sessions.find((x) => x.id === route.params.sessionId));

  if (!session) {
    return (
      <Screen>
        <Typography>No encontramos la sesión.</Typography>
      </Screen>
    );
  }

  const minutes = Math.round(session.durationSeconds / 60);
  const performedSets = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0,
  );
  const tonnage = session.exercises.reduce(
    (acc, ex) =>
      acc +
      ex.sets.reduce((a, s) => a + (s.completed && s.weightKg != null ? s.weightKg * s.reps : 0), 0),
    0,
  );

  const handleShare = () => {
    // En producción: Share API de React Native
    navigation.navigate('Tabs', { screen: 'Dashboard' });
  };

  return (
    <Screen style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.trophy}>🏆</Text>
        <Typography variant="title" style={styles.heroTitle}>
          ¡Entrenamiento completado!
        </Typography>
        <Typography secondary style={styles.heroSubtitle}>
          {session.title}
        </Typography>
      </View>

      <View style={styles.statsRow}>
        <Stat
          icon={<Timer size={18} color={colors.accent} />}
          value={`${minutes} min`}
          label="Duración"
        />
        <Stat
          icon={<Flame size={18} color={colors.warning} />}
          value={`${session.estimatedCalories}`}
          label="kcal estimadas"
        />
        <Stat
          icon={<CalendarCheck size={18} color={colors.success} />}
          value={`${performedSets}`}
          label="series"
        />
        <Stat icon={<Text>⚖️</Text>} value={formatTonnage(tonnage)} label="volumen (kg)" />
      </View>

      <View style={styles.section}>
        <Typography variant="h2">Detalle por ejercicio</Typography>
        {session.exercises.map((ex) => {
          const done = ex.sets.filter((s) => s.completed).length;
          return (
            <View
              key={ex.exerciseId}
              style={[styles.row, { borderColor: colors.border }]}
            >
              <View style={[styles.rowIcon, { backgroundColor: colors.surfaceLight }]}>
                <Text style={styles.rowEmoji}>💪</Text>
              </View>
              <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                {getExercise(ex.exerciseId).name}
              </Text>
              <Text style={[styles.rowSet, { color: done > 0 ? colors.success : colors.textMuted }]}>
                {done}/{ex.sets.length}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Button
          title="Compartir"
          variant="outline"
          icon={<Share2 size={18} color="#ffffff" />}
          onPress={handleShare}
        />
        <Button
          title="Volver al inicio"
          icon={<CalendarCheck size={18} color="#ffffff" />}
          onPress={() => navigation.navigate('Tabs', { screen: 'Dashboard' })}
        />
      </View>
    </Screen>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {icon}
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function formatTonnage(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return Math.round(kg).toString();
}

const styles = StyleSheet.create({
  screen: {
    justifyContent: 'flex-start',
  },
  hero: {
    alignItems: 'center',
    marginTop: Layout.spacing.xl,
    marginBottom: Layout.spacing.xl,
  },
  trophy: {
    fontSize: 56,
  },
  heroTitle: {
    marginTop: Layout.spacing.md,
    textAlign: 'center',
  },
  heroSubtitle: {
    marginTop: Layout.spacing.xs,
    fontSize: Layout.fonts.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.xl,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    paddingVertical: Layout.spacing.md,
    gap: Layout.spacing.xs,
  },
  statValue: {
    fontSize: Layout.fonts.md,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: Layout.fonts.xs,
    textAlign: 'center',
  },
  section: {
    flex: 1,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
    gap: Layout.spacing.md,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowEmoji: {
    fontSize: 16,
  },
  rowName: {
    flex: 1,
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
  rowSet: {
    fontSize: Layout.fonts.sm,
    fontWeight: '800',
  },
  actions: {
    gap: Layout.spacing.md,
    marginTop: Layout.spacing.xl,
  },
});