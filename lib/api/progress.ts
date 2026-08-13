import { requireSupabase } from '../supabase/client';
import { auth } from '../supabase/auth';
import type { BodyMeasurements } from '../../types/user';
import { enqueueOperation } from './queue';
import { logger } from '../../utils/logger';

export interface SaveMeasurementInput {
  date: string;
  weight?: number;
  waist?: number;
  chest?: number;
  arms?: number;
  legs?: number;
  notes?: string;
}

export async function saveMeasurement(
  input: SaveMeasurementInput,
): Promise<{ id: string } | null> {
  const user = await auth.getUser();
  if (!user) {
    enqueueOperation({ table: 'progress_measurements', method: 'insert', payload: input as never });
    return null;
  }
  const db = requireSupabase();
  const { data, error } = await db
    .from('progress_measurements')
    .insert({
      user_id: user.id,
      date: input.date,
      weight: input.weight ?? null,
      waist: input.waist ?? null,
      chest: input.chest ?? null,
      arms: input.arms ?? null,
      legs: input.legs ?? null,
      notes: input.notes ?? null,
    })
    .select('id')
    .single();
  if (error || !data) {
    logger.warn('saveMeasurement failed', error);
    enqueueOperation({ table: 'progress_measurements', method: 'insert', payload: input as never });
    return null;
  }
  return { id: data.id };
}

export async function fetchMeasurements(limit = 500): Promise<BodyMeasurements[]> {
  const user = await auth.getUser();
  if (!user) return [];
  const db = requireSupabase();
  const { data, error } = await db
    .from('progress_measurements')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: true })
    .limit(limit);
  if (error) {
    logger.warn('fetchMeasurements failed', error);
    return [];
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    date: row.date,
    weightKg: row.weight ?? undefined,
    waistCm: row.waist ?? undefined,
    chestCm: row.chest ?? undefined,
    armsCm: row.arms ?? undefined,
    legsCm: row.legs ?? undefined,
  }));
}

export async function uploadProgressPhoto(
  userId: string,
  path: string,
  blob: Blob,
): Promise<string | null> {
  const db = requireSupabase();
  const { data, error } = await db.storage.from('progress-photos').upload(path, blob, {
    upsert: true,
    contentType: 'image/jpeg',
  });
  if (error) {
    logger.warn('uploadProgressPhoto failed', error);
    return null;
  }
  return data.path;
}

export async function listProgressPhotoUrls(userId: string): Promise<string[]> {
  const db = requireSupabase();
  const { data, error } = await db.storage.from('progress-photos').list(`${userId}/`, {
    sortBy: { column: 'name', order: 'desc' },
  });
  if (error) {
    logger.warn('listProgressPhotoUrls failed', error);
    return [];
  }
  return data.map((file) => db.storage.from('progress-photos').getPublicUrl(`${userId}/${file.name}`).data.publicUrl);
}

export async function deleteProgressPhoto(userId: string, path: string): Promise<boolean> {
  const db = requireSupabase();
  const { error } = await db.storage.from('progress-photos').remove([path]);
  if (error) {
    logger.warn('deleteProgressPhoto failed', error);
    return false;
  }
  return true;
}