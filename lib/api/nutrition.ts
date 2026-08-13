import { requireSupabase } from '../supabase/client';
import { auth } from '../supabase/auth';
import type { FoodEntry, MealType } from '../../types/nutrition';
import { enqueueOperation } from './queue';
import { logger } from '../../utils/logger';

export interface SaveMealInput {
  date: string;
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source: FoodEntry['source'];
  notes?: string;
  imagePath?: string;
}

export async function saveMeal(input: SaveMealInput): Promise<{ id: string } | null> {
  const user = await auth.getUser();
  if (!user) {
    enqueueOperation({ table: 'meals', method: 'insert', payload: input as never });
    return null;
  }
  const db = requireSupabase();
  const { data, error } = await db
    .from('meals')
    .insert({
      user_id: user.id,
      date: input.date,
      meal_type: input.mealType,
      name: input.name,
      calories: input.calories,
      protein: input.protein,
      carbs: input.carbs,
      fat: input.fat,
      image_url: input.imagePath ?? null,
      notes: input.notes ?? null,
    })
    .select('id')
    .single();
  if (error || !data) {
    logger.warn('saveMeal failed', error);
    enqueueOperation({ table: 'meals', method: 'insert', payload: input as never });
    return null;
  }
  return { id: data.id };
}

export async function fetchMealsForDate(date: string) {
  const user = await auth.getUser();
  if (!user) return [];
  const db = requireSupabase();
  const { data, error } = await db
    .from('meals')
    .select('*')
    .eq('user_id', user.id)
    .eq('date', date)
    .order('created_at', { ascending: true });
  if (error) {
    logger.warn('fetchMealsForDate failed', error);
    return [];
  }
  return data;
}

export async function deleteMeal(mealId: string): Promise<boolean> {
  const user = await auth.getUser();
  if (!user) {
    enqueueOperation({ table: 'meals', method: 'delete', payload: { id: mealId } });
    return false;
  }
  const db = requireSupabase();
  const { error } = await db.from('meals').delete().eq('id', mealId).eq('user_id', user.id);
  if (error) {
    logger.warn('deleteMeal failed', error);
    enqueueOperation({ table: 'meals', method: 'delete', payload: { id: mealId } });
    return false;
  }
  return true;
}

export async function fetchRecentMeals(limit = 100) {
  const user = await auth.getUser();
  if (!user) return [];
  const db = requireSupabase();
  const { data, error } = await db
    .from('meals')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(limit);
  if (error) {
    logger.warn('fetchRecentMeals failed', error);
    return [];
  }
  return data;
}

export async function uploadMealImage(
  userId: string,
  path: string,
  blob: Blob,
): Promise<string | null> {
  const db = requireSupabase();
  const { data, error } = await db.storage.from('meals').upload(path, blob, {
    upsert: true,
    contentType: 'image/jpeg',
  });
  if (error) {
    logger.warn('uploadMealImage failed', error);
    return null;
  }
  return data.path;
}

export function getPublicMealImageUrl(path: string): string {
  const db = requireSupabase();
  return db.storage.from('meals').getPublicUrl(path).data.publicUrl;
}