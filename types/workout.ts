export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell';
  demoUrl?: string;
  videoUrl?: string;
  formCues: string[];
  coachTip: string;
  scienceNote?: string;
  compound: boolean;
}

export type RepRange = string;
export type RestSeconds = number;

export interface PlannedSet {
  id: string;
  index: number;
  reps: RepRange;
  rir: number;
}

export interface PlannedExercise {
  id: string;
  exerciseId: string;
  sets: PlannedSet[];
  restSeconds: RestSeconds;
  notes?: string;
}

export interface WorkoutDay {
  id: string;
  title: string;
  dayOfWeek: number;
  focus: string;
  exercises: PlannedExercise[];
  estimatedMinutes: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  level: TrainingLevel;
  goal: TrainingGoal;
  days: WorkoutDay[];
}

export interface LoggedSet {
  weightKg?: number;
  reps: number;
  rpe?: number;
  notes?: string;
  completed: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: LoggedSet[];
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  planId: string;
  dayId: string;
  title: string;
  startedAt: string;
  finishedAt?: string;
  durationSeconds: number;
  exercises: LoggedExercise[];
  estimatedCalories: number;
}

export interface StrengthRecord {
  exerciseId: string;
  weightKg: number;
  reps: number;
  e1RM: number;
  date: string;
  sessionId: string;
}