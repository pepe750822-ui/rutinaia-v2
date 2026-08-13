import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage/mmkv';
import { saveMeal } from '../lib/api/nutrition';
import type { FoodEntry, MacroSummary, MealType } from '../types/nutrition';
import { DEFAULT_TARGETS } from '../utils/constants';
import { todayISO, uid } from '../utils/formatters';
import { logger } from '../utils/logger';

type EntryMap = Record<string, FoodEntry[]>;

interface NutritionState {
  targets: MacroSummary;
  entriesByDate: EntryMap;
  setTargets: (targets: Partial<MacroSummary>) => void;
  addEntry: (entry: Omit<FoodEntry, 'id'>) => Promise<FoodEntry>;
  removeEntry: (date: string, entryId: string) => Promise<void>;
  entriesForDate: (date: string) => FoodEntry[];
}

export const useNutritionStore = create<NutritionState>()(
  persist(
    (set, get) => ({
      targets: { ...DEFAULT_TARGETS },
      entriesByDate: {},

      setTargets: (targets) =>
        set((state) => ({ targets: { ...state.targets, ...targets } })),

      addEntry: async (entry) => {
        const created: FoodEntry = { ...entry, id: uid('meal') };
        const date = entry.date;
        const current = get().entriesByDate[date] ?? [];
        set({
          entriesByDate: { ...get().entriesByDate, [date]: [...current, created] },
        });
        try {
          await saveMeal({
            date,
            mealType: entry.mealType,
            name: entry.name,
            calories: Math.round(entry.macros.calories),
            protein: Math.round(entry.macros.protein * 10) / 10,
            carbs: Math.round(entry.macros.carbs * 10) / 10,
            fat: Math.round(entry.macros.fat * 10) / 10,
            source: entry.source,
          });
        } catch (error) {
          logger.warn('addEntry sync failed', error);
        }
        return created;
      },

      removeEntry: async (date, entryId) => {
        const current = get().entriesByDate[date] ?? [];
        set({
          entriesByDate: {
            ...get().entriesByDate,
            [date]: current.filter((e) => e.id !== entryId),
          },
        });
      },

      entriesForDate: (date) => get().entriesByDate[date] ?? [],
    }),
    {
      name: 'nutrition',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({
        targets: state.targets,
        entriesByDate: state.entriesByDate,
      }),
    },
  ),
);

export function sumMacros(entries: FoodEntry[]): MacroSummary {
  return entries.reduce<MacroSummary>(
    (acc, e) => ({
      protein: acc.protein + e.macros.protein,
      carbs: acc.carbs + e.macros.carbs,
      fat: acc.fat + e.macros.fat,
      calories: acc.calories + e.macros.calories,
    }),
    { protein: 0, carbs: 0, fat: 0, calories: 0 },
  );
}

export function groupedByMeal(entries: FoodEntry[]) {
  const grouped: Record<MealType, FoodEntry[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };
  for (const entry of entries) {
    grouped[entry.mealType].push(entry);
  }
  return grouped;
}

export function todayEntries(): FoodEntry[] {
  return useNutritionStore.getState().entriesForDate(todayISO());
}