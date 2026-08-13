import { requireSupabase } from '../supabase/client';
import { auth } from '../supabase/auth';
import type { WorkoutDay, WorkoutSession, LoggedExercise } from '../../types/workout';
import { enqueueOperation } from './queue';
import { logger } from '../../utils/logger';

interface ExerciseInsert {
  name: string;
  muscleGroup?: string;
  sets: number;
  reps?: number;
  orderIndex: number;
}

export interface SaveWorkoutInput {
  name: string;
  dayOfWeek?: number;
  estimatedDuration?: number;
  exercises: ExerciseInsert[];
}

export interface SaveWorkoutLogInput {
  workoutId?: string;
  title: string;
  date: string;
  durationMinutes: number;
  caloriesEstimated: number;
  completed: boolean;
  notes?: string;
  sets: Array<{
    exerciseId?: string;
    exerciseName: string;
    setNumber: number;
    weight?: number;
    reps?: number;
    rpe?: number;
    notes?: string;
  }>;
}

export async function saveUserWorkout(input: SaveWorkoutInput): Promise<{ id: string } | null> {
  const user = await auth.getUser();
  if (!user) return null;
  const db = requireSupabase();
  const { data, error } = await db
    .from('workouts')
    .insert({
      user_id: user.id,
      name: input.name,
      day_of_week: input.dayOfWeek ?? null,
      estimated_duration: input.estimatedDuration ?? null,
    })
    .select('id')
    .single();
  if (error || !data) {
    logger.warn('saveUserWorkout insert failed', error);
    enqueueOperation({ table: 'workouts', method: 'insert', payload: input as never });
    return null;
  }
  await Promise.all(
    input.exercises.map(async (ex, index) => {
      const { error: exError } = await db.from('exercises').insert({
        workout_id: data.id,
        name: ex.name,
        muscle_group: ex.muscleGroup ?? null,
        sets: ex.sets,
        reps: ex.reps ?? null,
        order_index: ex.orderIndex ?? index,
      });
      if (exError) logger.warn('saveUserWorkout exercise failed', exError);
    }),
  );
  return { id: data.id };
}

export async function fetchUserWorkouts(): Promise<
  Array<{
    id: string;
    name: string;
    day_of_week: number | null;
    estimated_duration: number | null;
    exercises: Array<{
      id: string;
      name: string;
      sets: number;
      reps: number | null;
      order_index: number;
    }>;
  }>
> {
  const user = await auth.getUser();
  if (!user) return [];
  const db = requireSupabase();
  const { data, error } = await db
    .from('workouts')
    .select('id, name, day_of_week, estimated_duration, exercises(id, name, sets, reps, order_index)')
    .eq('user_id', user.id)
    .order('day_of_week', { ascending: true });
  if (error) {
    logger.warn('fetchUserWorkouts failed', error);
    return [];
  }
  return (data ?? []) as typeof data;
}

export async function saveWorkoutLog(input: SaveWorkoutLogInput): Promise<{ id: string } | null> {
  const user = await auth.getUser();
  if (!user) {
    enqueueOperation({ table: 'workout_logs', method: 'insert', payload: input as never });
    return null;
  }
  const db = requireSupabase();
  const { data, error } = await db
    .from('workout_logs')
    .insert({
      user_id: user.id,
      workout_id: input.workoutId ?? null,
      date: input.date,
      duration: input.durationMinutes,
      calories_estimated: input.caloriesEstimated,
      completed: input.completed,
      notes: input.notes ?? null,
    })
    .select('id')
    .single();

  if (error || !data) {
    logger.warn('saveWorkoutLog failed', error);
    enqueueOperation({ table: 'workout_logs', method: 'insert', payload: input as never });
    return null;
  }

  const setRows = input.sets.map((s) => ({
    workout_log_id: data.id,
    exercise_id: s.exerciseId ?? null,
    set_number: s.setNumber,
    weight: s.weight ?? null,
    reps: s.reps ?? null,
    rpe: s.rpe ?? null,
    notes: s.notes ?? null,
  }));
  if (setRows.length > 0) {
    const { error: setError } = await db.from('set_logs').insert(setRows);
    if (setError) logger.warn('saveWorkoutLog set_logs failed', setError);
  }
  return { id: data.id };
}

export async function fetchRecentWorkoutLogs(limit = 10) {
  const user = await auth.getUser();
  if (!user) return [];
  const db = requireSupabase();
  const { data, error } = await db
    .from('workout_logs')
    .select('*, set_logs(*)')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(limit);
  if (error) {
    logger.warn('fetchRecentWorkoutLogs failed', error);
    return [];
  }
  return data;
}

export function estimateCaloriesForSession(day: WorkoutDay, durationSeconds: number): number {
  const activeMinutes = Math.max(1, Math.round(durationSeconds / 60));
  return Math.round(activeMinutes * 7);
}

export function sessionToSaveInput(
  session: WorkoutSession,
  exercises: LoggedExercise[],
): SaveWorkoutLogInput {
  const sets = exercises.flatMap((ex) =>
    ex.sets.map((set, index) => ({
      setNumber: index + 1,
      weight: set.weightKg,
      reps: set.reps,
      rpe: set.rpe,
      notes: set.notes,
    })),
  );
  return {
    title: session.title,
    date: session.startedAt.slice(0, 10),
    durationMinutes: Math.round(session.durationSeconds / 60),
    caloriesEstimated: session.estimatedCalories,
    completed: true,
    sets,
  };
}