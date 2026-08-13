import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchMeasurements, saveMeasurement } from '../lib/api/progress';
import type { BodyMeasurements } from '../types/user';
import { useWorkoutStore } from '../stores/workoutStore';
import { useSettingsStore } from '../stores/settingsStore';

export function useProgress() {
  const queryClient = useQueryClient();
  const unitSystem = useSettingsStore((s) => s.unitSystem);
  const sessions = useWorkoutStore((s) => s.sessions);

  const measurementsQuery = useQuery({
    queryKey: ['progress', 'measurements'],
    queryFn: () => fetchMeasurements(),
    staleTime: 60_000,
  });

  const saveMeasurementMutation = useMutation({
    mutationFn: (input: Parameters<typeof saveMeasurement>[0]) => saveMeasurement(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['progress', 'measurements'] });
    },
  });

  const measurements: BodyMeasurements[] = measurementsQuery.data ?? [];

  const totalSetsThisWeek = sessions
    .filter((s) => {
      const start = new Date();
      start.setDate(start.getDate() - 7);
      return new Date(s.startedAt) >= start;
    })
    .reduce((acc, s) => acc + s.exercises.reduce((a, ex) => a + ex.sets.length, 0), 0);

  const activeDays = new Set(
    sessions.map((s) => s.startedAt.slice(0, 10)),
  ).size;

  return {
    measurements,
    sessions,
    unitSystem,
    totalSetsThisWeek,
    activeDays,
    isLoading: measurementsQuery.isLoading,
    addMeasurement: saveMeasurementMutation.mutate,
  };
}

export function computeWeeklyCompliance(sessions: ReturnType<typeof useWorkoutStore.getState>['sessions']) {
  const week = new Date();
  week.setDate(week.getDate() - 7);
  const recent = sessions.filter((s) => new Date(s.startedAt) >= week);
  return Math.min(100, recent.length * 25);
}