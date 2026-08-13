import { useQuery } from '@tanstack/react-query';
import { useWorkoutStore } from '../stores/workoutStore';
import { useSettingsStore } from '../stores/settingsStore';
import { fetchRecentWorkoutLogs, fetchUserWorkouts } from '../lib/api/workouts';
import { getWorkoutPlan, getWorkoutDay } from '../data/workoutPlans';
import type { WorkoutDay, WorkoutSession } from '../types/workout';

export function useWorkout() {
  const { activeSession, sessions, startSession, updateActiveDuration, updateSet, toggleExercise, finishSession, discardSession, addSession } =
    useWorkoutStore();
  const unitSystem = useSettingsStore((s) => s.unitSystem);

  const sessionsQuery = useQuery({
    queryKey: ['workout', 'sessions'],
    queryFn: () => fetchRecentWorkoutLogs(),
    staleTime: 60_000,
  });

  const userWorkoutsQuery = useQuery({
    queryKey: ['workout', 'user-workouts'],
    queryFn: fetchUserWorkouts,
    staleTime: 5 * 60_000,
  });

  function getDay(planId: string, dayId: string): WorkoutDay {
    return getWorkoutDay(planId, dayId);
  }

  function planSessions(): WorkoutSession[] {
    return sessions;
  }

  return {
    activeSession,
    sessions,
    planSessions,
    getDay,
    getPlan: getWorkoutPlan,
    startSession,
    updateActiveDuration,
    updateSet,
    toggleExercise,
    finishSession,
    discardSession,
    addSession,
    unitSystem,
    sessionsQuery,
    userWorkoutsQuery,
  };
}