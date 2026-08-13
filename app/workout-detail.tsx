import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRoute, useNavigation, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Flag, Play } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Screen } from '../components/ui/Screen';
import { Typography } from '../components/ui/Typography';
import { Button } from '../components/ui/Button';
import { ExerciseCard } from '../components/workout/ExerciseCard';
import { WorkoutTimer } from '../components/workout/WorkoutTimer';
import { WorkoutProgress } from '../components/workout/WorkoutProgress';
import { useWorkoutStore } from '../stores/workoutStore';
import { getWorkoutPlan, getWorkoutDay } from '../data/workoutPlans';
import type { RootStackParamList } from '../types/navigation';

type DetailRoute = RouteProp<RootStackParamList, 'WorkoutDetail'>;

export function WorkoutDetailScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<DetailRoute>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { planId, dayId } = route.params;
  const plan = getWorkoutPlan(planId);
  const day = getWorkoutDay(planId, dayId);

  const {
    activeSession,
    startSession,
    updateActiveDuration,
    updateSet,
    toggleExercise,
    finishSession,
  } = useWorkoutStore();

  const [elapsed, setElapsed] = useState(0);

  const isThisSession =
    activeSession != null && activeSession.planId === planId && activeSession.dayId === dayId;
  const current = isThisSession ? activeSession : null;

  useEffect(() => {
    if (!current) return;
    const interval = setInterval(() => {
      const next = Math.floor((Date.now() - new Date(current!.startedAt).getTime()) / 1000);
      setElapsed(next);
      updateActiveDuration(next);
    }, 1000);
    return () => clearInterval(interval);
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStart = () => {
    if (!current) {
      startSession(plan, day);
      setElapsed(0);
    }
  };

  const handleFinish = async () => {
    if (!current) return;
    const finished = await finishSession();
    if (finished) {
      navigation.replace('WorkoutSummary', { sessionId: finished.id });
    }
  };

  const totalSets = day.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const completedSets = (current?.exercises ?? []).reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0,
  );
  const completedExercises = (current?.exercises ?? []).filter((ex) => ex.completed).length;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.titleWrap}>
            <Text style={[styles.dayTitle, { color: colors.text }]}>{day.title}</Text>
            <Text style={[styles.dayFocus, { color: colors.textMuted }]}>{day.focus}</Text>
          </View>
        </View>
        <WorkoutTimer totalSeconds={elapsed} label={current ? 'Tiempo de entrenamiento' : 'Esperando inicio'} />
      </View>

      {current != null && (
        <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <WorkoutProgress
            completedSets={completedSets}
            totalSets={totalSets}
            completedExercises={completedExercises}
            totalExercises={day.exercises.length}
          />
          <Text style={[styles.progressMeta, { color: colors.textMuted }]}>
            {completedSets}/{totalSets} series · {completedExercises}/{day.exercises.length}{' '}
            ejercicios
          </Text>
        </View>
      )}

      <View style={styles.listHeader}>
        <Text style={[styles.listTitle, { color: colors.text }]}>Ejercicios</Text>
        <Text style={[styles.listMeta, { color: colors.textMuted }]}>
          Estímulo objetivo: {day.exercises[0]?.sets[0]?.rir ?? 1}–2 RIR
        </Text>
      </View>

      {day.exercises.map((planned) => {
        const logged =
          current?.exercises.find((ex) => ex.exerciseId === planned.exerciseId) ?? undefined;
        return (
          <ExerciseCard
            key={planned.id}
            planned={planned}
            logged={logged}
            onPress={() => navigation.navigate('ExerciseLog', { exercise: planned })}
          />
        );
      })}

      <View style={styles.spacer} />

      {current == null ? (
        <Button
          title="Iniciar entrenamiento"
          icon={<Play size={18} color="#ffffff" />}
          onPress={handleStart}
        />
      ) : (
        <Button
          title="Finalizar entrenamiento"
          variant="success"
          icon={<Flag size={18} color="#ffffff" />}
          onPress={() => void handleFinish()}
        />
      )}

      {current != null && (
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.abandon}
          accessibilityRole="button"
        >
          <Text style={[styles.abandonText, { color: colors.textMuted }]}>
            Salir sin guardar (se conserva en local)
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Layout.spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
  },
  titleWrap: {
    flex: 1,
  },
  dayTitle: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  dayFocus: {
    fontSize: Layout.fonts.sm,
    marginTop: 2,
  },
  progressCard: {
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
    gap: Layout.spacing.sm,
  },
  progressMeta: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Layout.spacing.lg,
    marginBottom: Layout.spacing.md,
  },
  listTitle: {
    fontSize: Layout.fonts.h2,
    fontWeight: '700',
  },
  listMeta: {
    fontSize: Layout.fonts.xs,
  },
  spacer: {
    height: Layout.spacing.lg,
  },
  abandon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Layout.spacing.xs,
    paddingVertical: Layout.spacing.lg,
  },
  abandonText: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
});