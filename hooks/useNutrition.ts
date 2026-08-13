import { useQuery } from '@tanstack/react-query';
import { useNutritionStore } from '../stores/nutritionStore';
import { fetchMealsForDate } from '../lib/api/nutrition';
import { todayISO, formatDateISO } from '../utils/formatters';
import type { FoodEntry, MacroSummary } from '../types/nutrition';

export function useNutrition(date = todayISO()) {
  const { targets, entriesByDate, addEntry, removeEntry, setTargets } = useNutritionStore();

  const mealsQuery = useQuery({
    queryKey: ['nutrition', 'remote', date],
    queryFn: () => fetchMealsForDate(date),
    staleTime: 60_000,
  });

  const entries: FoodEntry[] = entriesByDate[date] ?? [];

  const totals: MacroSummary = entries.reduce<MacroSummary>(
    (acc, e) => ({
      protein: acc.protein + e.macros.protein,
      carbs: acc.carbs + e.macros.carbs,
      fat: acc.fat + e.macros.fat,
      calories: acc.calories + e.macros.calories,
    }),
    { protein: 0, carbs: 0, fat: 0, calories: 0 },
  );

  const caloriesRemaining = Math.max(0, targets.calories - totals.calories);

  return {
    entries,
    totals,
    targets,
    caloriesRemaining,
    mealsQuery,
    addEntry: (entry: Omit<FoodEntry, 'id'>) => addEntry({ ...entry, date }),
    removeEntry: (entryId: string) => removeEntry(date, entryId),
    setTargets,
    invalidateMeals: () => mealsQuery.refetch(),
    todayISO: formatDateISO(new Date()),
  };
}