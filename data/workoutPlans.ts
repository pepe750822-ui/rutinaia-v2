import type { WorkoutPlan, WorkoutDay, PlannedExercise } from '../types/workout';

function day(
  id: string,
  title: string,
  dayOfWeek: number,
  focus: string,
  exercises: Array<[string, string[], number, number?]>, // exerciseId, reps, restSeconds, rir
): WorkoutDay {
  return {
    id,
    title,
    dayOfWeek,
    focus,
    exercises: exercises.map(([exerciseId, reps, restSeconds, rir = 1]) => ({
      id: `${id}_${exerciseId}`,
      exerciseId,
      sets: reps.map((r, index) => ({ id: `${id}_${exerciseId}_s${index + 1}`, index, reps: r, rir })),
      restSeconds,
      notes: undefined,
    })),
    estimatedMinutes: exercises.reduce((acc, _ex) => acc + 10, 0),
  };
}

export const workoutPlans: WorkoutPlan[] = [
  {
    id: 'plan_ppl',
    name: 'Push · Pull · Legs',
    description:
      'División de alta frecuencia (6 días). Volumen semanal óptimo por grupo muscular con progresión por doble progresión.',
    level: 'intermediate',
    goal: 'muscle_gain',
    days: [
      day('day_push_a', 'Push A — Pecho/Hombros/Tríceps', 1, 'Empuje horizontal + vertical', [
        ['ex_barbell_bench', ['8', '8', '8'], 150, 1],
        ['ex_incline_db', ['10', '10', '10'], 120, 1],
        ['ex_db_press', ['10', '8', '8'], 120, 1],
        ['ex_lateral_raise', ['15', '15', '15'], 60, 2],
        ['ex_pushdown', ['12', '12', '12'], 60, 1],
        ['ex_ez_skull', ['10', '10', '10'], 90, 1],
      ]),
      day('day_pull_a', 'Pull A — Espalda/Bíceps', 2, 'Tracción vertical + horizontal', [
        ['ex_pullup', ['8', '8', '8'], 150, 1],
        ['ex_barbell_row', ['10', '10', '10'], 120, 1],
        ['ex_lat_pulldown', ['12', '12', '12'], 90, 1],
        ['ex_seated_cable_row', ['12', '10', '10'], 90, 1],
        ['ex_bb_curl', ['12', '12', '12'], 60, 1],
      ]),
      day('day_legs_a', 'Legs A — Pierna', 3, 'Cuádriceps + cadena posterior', [
        ['ex_squat', ['6', '6', '6'], 180, 1],
        ['ex_romanian_dl', ['8', '8', '8'], 150, 1],
        ['ex_leg_press', ['10', '10', '10'], 120, 1],
        ['ex_bulgarian', ['10', '10'], 90, 1],
        ['ex_leg_curl', ['12', '12', '12'], 60, 1],
        ['ex_calf_raise', ['15', '15', '15'], 45, 2],
      ]),
      day('day_push_b', 'Push B — Pecho/Hombros/Tríceps (volumen)', 4, 'Volumen auxiliar', [
        ['ex_incline_db', ['10', '10', '10'], 120, 1],
        ['ex_db_press', ['8', '8', '8'], 120, 1],
        ['ex_pec_deck', ['15', '15', '15'], 60, 2],
        ['ex_lateral_raise', ['15', '15', '20'], 45, 2],
        ['ex_ez_skull', ['10', '10', '10'], 90, 1],
      ]),
      day('day_pull_b', 'Pull B — Espalda/Bíceps (volumen)', 5, 'Volumen auxiliar', [
        ['ex_lat_pulldown', ['12', '12', '12'], 90, 1],
        ['ex_seated_cable_row', ['12', '12', '12'], 90, 1],
        ['ex_pullup', ['10', '8', '6'], 150, 1],
        ['ex_bb_curl', ['12', '12'], 60, 1],
        ['ex_hanging_leg_raise', ['12', '12'], 60, 2],
      ]),
      day('day_legs_b', 'Legs B — Pierna (volumen)', 6, 'Volumen auxiliar', [
        ['ex_leg_press', ['12', '12', '12'], 120, 1],
        ['ex_romanian_dl', ['10', '10', '10'], 150, 1],
        ['ex_bulgarian', ['10', '10', '10'], 90, 1],
        ['ex_leg_curl', ['12', '12'], 60, 1],
        ['ex_calf_raise', ['15', '15', '20'], 45, 2],
      ]),
    ],
  },
  {
    id: 'plan_upper_lower',
    name: 'Upper / Lower',
    description:
      'División de 4 días con alto estímulo por sesión. Ideal si entrenas entre semana y descansas el fin de semana.',
    level: 'intermediate',
    goal: 'muscle_gain',
    days: [
      day('day_upper_a', 'Upper A', 1, 'Empuje + tracción', [
        ['ex_barbell_bench', ['8', '8', '6', '6'], 150, 1],
        ['ex_pullup', ['8', '8', '6'], 150, 1],
        ['ex_db_press', ['10', '10', '10'], 90, 1],
        ['ex_seated_cable_row', ['12', '12', '12'], 90, 1],
        ['ex_lateral_raise', ['15', '15', '15'], 45, 2],
        ['ex_pushdown', ['12', '12'], 60, 1],
      ]),
      day('day_lower_a', 'Lower A', 2, 'Sentadilla dominante', [
        ['ex_squat', ['6', '6', '6', '6'], 180, 1],
        ['ex_romanian_dl', ['8', '8', '8'], 150, 1],
        ['ex_bulgarian', ['10', '10', '10'], 90, 1],
        ['ex_leg_curl', ['12', '12', '12'], 60, 1],
        ['ex_calf_raise', ['15', '15', '15'], 45, 2],
      ]),
      day('day_upper_b', 'Upper B', 3, 'Empuje vertical + tracción', [
        ['ex_db_press', ['8', '8', '8'], 120, 1],
        ['ex_barbell_row', ['8', '8', '8'], 120, 1],
        ['ex_incline_db', ['10', '10', '10'], 90, 1],
        ['ex_lat_pulldown', ['12', '12', '12'], 90, 1],
        ['ex_lateral_raise', ['15', '15', '20'], 45, 2],
        ['ex_bb_curl', ['12', '12'], 60, 1],
        ['ex_pushdown', ['12', '12'], 60, 1],
      ]),
      day('day_lower_b', 'Lower B', 4, 'Cadena posterior dominante', [
        ['ex_romanian_dl', ['6', '6', '6'], 180, 1],
        ['ex_leg_press', ['10', '10', '10'], 120, 1],
        ['ex_bulgarian', ['10', '10', '10'], 90, 1],
        ['ex_leg_curl', ['12', '12', '12'], 60, 1],
        ['ex_hanging_leg_raise', ['12', '12'], 60, 2],
        ['ex_calf_raise', ['15', '15', '15'], 45, 2],
      ]),
    ],
  },
  {
    id: 'plan_full_body',
    name: 'Cuerpo completo',
    description:
      'División de 3 días para principiantes. Estímulo global con sencillez y progresión rápida en fuerza.',
    level: 'beginner',
    goal: 'muscle_gain',
    days: [
      day('day_fb_a', 'Cuerpo completo A', 1, 'Básicos', [
        ['ex_squat', ['8', '8', '8'], 150, 2],
        ['ex_barbell_bench', ['8', '8', '8'], 150, 2],
        ['ex_barbell_row', ['10', '10', '10'], 120, 2],
        ['ex_plank', ['0:40s', '0:40s', '0:40s'], 45, 2],
      ]),
      day('day_fb_b', 'Cuerpo completo B', 2, 'Básicos', [
        ['ex_barbell_bench', ['6', '6', '8'], 150, 2],
        ['ex_pullup', ['6', '6', '6'], 150, 2],
        ['ex_leg_press', ['10', '10', '10'], 120, 2],
        ['ex_lateral_raise', ['12', '12', '12'], 45, 2],
      ]),
      day('day_fb_c', 'Cuerpo completo C', 3, 'Básicos', [
        ['ex_romanian_dl', ['8', '8', '8'], 150, 2],
        ['ex_db_press', ['8', '8', '8'], 120, 2],
        ['ex_seated_cable_row', ['10', '10', '10'], 90, 2],
        ['ex_hanging_leg_raise', ['10', '10', '10'], 45, 2],
      ]),
    ],
  },
];

export function getWorkoutPlan(planId: string): WorkoutPlan {
  return workoutPlans.find((p) => p.id === planId) ?? workoutPlans[0]!;
}

export function getWorkoutDay(planId: string, dayId: string): WorkoutDay {
  const plan = getWorkoutPlan(planId);
  return plan.days.find((d) => d.id === dayId) ?? plan.days[0]!;
}

export function dayHasEnduranceSets(exercise: PlannedExercise): boolean {
  return exercise.sets.some((s) => s.reps.startsWith('0:'));
}

export function planByGoalAndLevel(goal: string, level: string): WorkoutPlan {
  if (level === 'beginner') {
    return getWorkoutPlan('plan_full_body');
  }
  if (goal === 'fat_loss' || goal === 'maintenance') {
    return getWorkoutPlan('plan_upper_lower');
  }
  return getWorkoutPlan('plan_ppl');
}