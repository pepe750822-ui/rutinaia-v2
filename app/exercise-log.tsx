import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute, useNavigation, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Lightbulb } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Button } from '../components/ui/Button';
import { SetLogger } from '../components/workout/SetLogger';
import { Typography } from '../components/ui/Typography';
import { useWorkoutStore } from '../stores/workoutStore';
import { useSettingsStore } from '../stores/settingsStore';
import { getExercise } from '../data/exercises';
import type { RootStackParamList } from '../types/navigation';

type LogRoute = RouteProp<RootStackParamList, 'ExerciseLog'>;

export function ExerciseLogScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<LogRoute>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { exercise: planned } = route.params;
  const exercise = getExercise(planned.exerciseId);
  const unitSystem = useSettingsStore((s) => s.unitSystem);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const updateSet = useWorkoutStore((s) => s.updateSet);

  const [notes, setNotes] = useState('');

  const loggedSets =
    activeSession?.exercises.find((ex) => ex.exerciseId === planned.exerciseId)?.sets ?? [];

  const handleToggle = (index: number) => {
    if (!activeSession) return;
    const set = activeSession.exercises
      .find((ex) => ex.exerciseId === planned.exerciseId)
      ?.sets[index];
    if (!set) return;
    updateSet(planned.exerciseId, index, { completed: !set.completed });
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.exerciseHeader}>
          <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
          <Text style={[styles.exerciseMeta, { color: colors.textMuted }]}>
            {planned.sets.length} series · {planned.sets[0]?.reps ?? '—'} reps · descanso{' '}
            {(planned.restSeconds / 60).toFixed(0)} min
          </Text>
        </View>

        <View style={[styles.demoBox, { backgroundColor: colors.surfaceLight }]}>
          <Text style={styles.demoEmoji}>🎥</Text>
          <Text style={[styles.demoText, { color: colors.textMuted }]}>
            Video demostrativo — agrega el URL en la base de ejercicios
          </Text>
        </View>

        <View style={styles.section}>
          <Typography variant="h2">Forma correcta</Typography>
          {exercise.formCues.map((cue, index) => (
            <View key={index} style={styles.cueRow}>
              <Text style={[styles.cueBullet, { color: colors.primaryLight }]}>•</Text>
              <Text style={[styles.cueText, { color: colors.textSecondary }]}>{cue}</Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.tipBox,
            { backgroundColor: 'rgba(108,99,255,0.1)', borderColor: colors.border },
          ]}
        >
          <Lightbulb size={16} color={colors.warning} />
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>{exercise.coachTip}</Text>
        </View>

        <View style={styles.section}>
          <Typography variant="h2">Registro de series</Typography>
          <SetLogger
            plannedSets={planned.sets}
            loggedSets={loggedSets}
            unitSystem={unitSystem}
            weightLabel="Peso"
            onChange={(index, patch) => updateSet(planned.exerciseId, index, patch)}
            onToggle={handleToggle}
          />
        </View>

        <View style={styles.section}>
          <Typography variant="h2">Notas</Typography>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Sensación, dolor, variaciones…"
            placeholderTextColor={colors.textMuted}
            multiline
            style={[
              styles.notesInput,
              { color: colors.text, backgroundColor: colors.surfaceLight, borderColor: colors.border },
            ]}
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Button title="Guardar y volver" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xxl,
  },
  exerciseHeader: {
    marginBottom: Layout.spacing.md,
  },
  exerciseName: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  exerciseMeta: {
    fontSize: Layout.fonts.sm,
    marginTop: 2,
  },
  demoBox: {
    height: 140,
    borderRadius: Layout.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.lg,
  },
  demoEmoji: {
    fontSize: 34,
  },
  demoText: {
    fontSize: Layout.fonts.xs,
    textAlign: 'center',
    paddingHorizontal: Layout.spacing.md,
  },
  section: {
    marginBottom: Layout.spacing.lg,
  },
  cueRow: {
    flexDirection: 'row',
    gap: Layout.spacing.sm,
    marginTop: Layout.spacing.sm,
    paddingRight: Layout.spacing.md,
  },
  cueBullet: {
    fontSize: Layout.fonts.md,
    fontWeight: '800',
  },
  cueText: {
    flex: 1,
    fontSize: Layout.fonts.sm,
    lineHeight: 20,
  },
  tipBox: {
    flexDirection: 'row',
    gap: Layout.spacing.sm,
    alignItems: 'flex-start',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.lg,
  },
  tipText: {
    flex: 1,
    fontSize: Layout.fonts.sm,
    lineHeight: 20,
  },
  notesInput: {
    minHeight: 80,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
    fontSize: Layout.fonts.md,
    textAlignVertical: 'top',
  },
  footer: {
    padding: Layout.spacing.lg,
    borderTopWidth: 1,
  },
});