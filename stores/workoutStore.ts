import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage/mmkv';
import { saveWorkoutLog, estimateCaloriesForSession } from '../lib/api/workouts';
import type {
  LoggedExercise,
  LoggedSet,
  WorkoutDay,
  WorkoutPlan,
  WorkoutSession,
} from '../types/workout';
import { MAX_OF_SAVED_SESSIONS } from '../utils/constants';
import { uid } from '../utils/formatters';
import { logger } from '../utils/logger';

interface WorkoutState {
  activeSession: WorkoutSession | null;
  sessions: WorkoutSession[];
  startSession: (plan: WorkoutPlan, day: WorkoutDay) => WorkoutSession;
  updateActiveDuration: (durationSeconds: number) => void;
  updateSet: (
    exerciseId: string,
    setIndex: number,
    patch: Partial<LoggedSet>,
  ) => void;
  toggleExercise: (exerciseId: string, completed: boolean) => void;
  finishSession: () => Promise<WorkoutSession | null>;
  discardSession: () => void;
  addSession: (session: WorkoutSession) => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      activeSession: null,
      sessions: [],

      startSession: (plan, day) => {
        const session: WorkoutSession = {
          id: uid('ws'),
          planId: plan.id,
          dayId: day.id,
          title: day.title,
          startedAt: new Date().toISOString(),
          durationSeconds: 0,
          exercises: day.exercises.map(
            (planned) =>
              ({
                exerciseId: planned.exerciseId,
                sets: planned.sets.map((s) => {
                  const numeric = parseInt(s.reps.split(':')[0] ?? '8', 10);
                  return {
                    reps: Number.isNaN(numeric) ? 8 : numeric,
                    weightKg: undefined,
                    rpe: undefined,
                    notes: undefined,
                    completed: false,
                  } satisfies LoggedSet;
                }),
                completed: false,
              }) satisfies LoggedExercise,
          ),
          estimatedCalories: estimateCaloriesForSession(day, 0),
        };
        set({ activeSession: session });
        return session;
      },

      updateActiveDuration: (durationSeconds) => {
        const active = get().activeSession;
        if (!active) return;
        const minutes = Math.max(1, Math.round(durationSeconds / 60));
        set({
          activeSession: { ...active, durationSeconds, estimatedCalories: minutes * 7 },
        });
      },

      updateSet: (exerciseId, setIndex, patch) => {
        const active = get().activeSession;
        if (!active) return;
        const exercises = active.exercises.map((ex) => {
          if (ex.exerciseId !== exerciseId) return ex;
          const sets = ex.sets.map((s, index) =>
            index === setIndex ? { ...s, ...patch } : s,
          );
          const completed = sets.every((s) => s.completed);
          return { ...ex, sets, completed };
        });
        set({ activeSession: { ...active, exercises } });
      },

      toggleExercise: (exerciseId, completed) => {
        const active = get().activeSession;
        if (!active) return;
        const exercises = active.exercises.map((ex) =>
          ex.exerciseId === exerciseId
            ? { ...ex, completed, sets: ex.sets.map((s) => ({ ...s, completed })) }
            : ex,
        );
        set({ activeSession: { ...active, exercises } });
      },

      finishSession: async () => {
        const active = get().activeSession;
        if (!active) return null;
        const finished: WorkoutSession = {
          ...active,
          finishedAt: new Date().toISOString(),
        };
        try {
          await saveWorkoutLog(extractSaveInput(finished));
        } catch (error) {
          logger.error('finishSession sync failed (se retendrá en local)', error);
        }
        set((state) => ({
          activeSession: null,
          sessions: dedupe([finished, ...state.sessions]).slice(0, MAX_OF_SAVED_SESSIONS),
        }));
        return finished;
      },

      discardSession: () => set({ activeSession: null }),

      addSession: (session) =>
        set((state) => ({
          sessions: dedupe([session, ...state.sessions]).slice(0, MAX_OF_SAVED_SESSIONS),
        })),
    }),
    {
      name: 'workout',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);

function dedupe(sessions: WorkoutSession[]): WorkoutSession[] {
  const seen = new Set<string>();
  return sessions.filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

export function extractSaveInput(session: WorkoutSession) {
  return {
    title: session.title,
    date: session.startedAt.slice(0, 10),
    durationMinutes: Math.round(session.durationSeconds / 60),
    caloriesEstimated: session.estimatedCalories,
    completed: true,
    sets: session.exercises.flatMap((ex) =>
      ex.sets.map((s, index) => ({
        setNumber: index + 1,
        weight: s.weightKg,
        reps: s.reps,
        rpe: s.rpe,
        notes: s.notes,
      })),
    ),
  };
}