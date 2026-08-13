export const APP_NAME = 'RutinaIA';

export const MMKV_IDS = {
  settings: 'rutinaia.settings',
  auth: 'rutinaia.auth',
  workout: 'rutinaia.workout',
  nutrition: 'rutinaia.nutrition',
  coach: 'rutinaia.coach',
  cache: 'rutinaia.cache',
} as const;

export const QUERY_KEYS = {
  workoutPlans: ['workout', 'plans'] as const,
  workoutSessions: ['workout', 'sessions'] as const,
  nutrition: (date: string) => ['nutrition', date] as const,
  progress: ['progress'] as const,
  coach: ['coach'] as const,
};

export const DEFAULT_TARGETS = {
  calories: 2200,
  protein: 160,
  carbs: 220,
  fat: 65,
} as const;

export const MAX_OF_SAVED_SESSIONS = 200;

export const SCAN_CONFIDENCE_THRESHOLD = 0.5;

export const GOAL_LABELS: Record<string, string> = {
  fat_loss: 'Pérdida de grasa',
  muscle_gain: 'Ganancia muscular',
  maintenance: 'Mantenimiento',
};

export const LEVEL_LABELS: Record<string, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

export const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Desayuno',
  lunch: 'Almuerzo',
  dinner: 'Cena',
  snack: 'Snacks',
};