import { Platform, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import type { Session, User } from '@supabase/supabase-js';
import { requireSupabase, isSupabaseConfigured } from './client';
import type { UserProfile } from '../../types/user';
import { logger } from '../../utils/logger';

WebBrowser.maybeCompleteAuthSession();

const REDIRECT_SCHEME = process.env.EXPO_REDIRECT_SCHEME ?? 'rutinaia';

export interface AuthErrorResult {
  error: Error;
}

function toError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message ?? fallback);
}

export function profileFromDatabaseRow(
  row: {
    id: string;
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
    age: number | null;
    weight: number | null;
    height: number | null;
    goal: 'fat_loss' | 'muscle_gain' | 'maintenance' | null;
    experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
    training_days_per_week: number | null;
    available_equipment: string[] | null;
    injuries: string | null;
    daily_calorie_goal: number | null;
    daily_protein_goal: number | null;
    daily_carbs_goal: number | null;
    daily_fat_goal: number | null;
    unit_system: 'kg' | 'lbs';
    created_at: string;
  },
): UserProfile {
  return {
    id: row.id,
    username: row.username ?? undefined,
    email: '',
    fullName: row.full_name ?? 'Atleta',
    avatarUrl: row.avatar_url ?? undefined,
    age: row.age ?? undefined,
    weightKg: row.weight ?? undefined,
    heightCm: row.height ?? undefined,
    goal: row.goal ?? undefined,
    experienceLevel: row.experience_level ?? undefined,
    trainingDaysPerWeek: row.training_days_per_week ?? undefined,
    availableEquipment: row.available_equipment ?? undefined,
    injuries: row.injuries ?? undefined,
    dailyCalorieGoal: row.daily_calorie_goal ?? undefined,
    dailyProteinGoal: row.daily_protein_goal ?? undefined,
    dailyCarbsGoal: row.daily_carbs_goal ?? undefined,
    dailyFatGoal: row.daily_fat_goal ?? undefined,
    unitSystem: row.unit_system ?? 'kg',
    createdAt: row.created_at,
  };
}

export async function fetchProfile(user: User): Promise<UserProfile> {
  const db = requireSupabase();
  const { data, error } = await db
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  if (data) {
    const profile = profileFromDatabaseRow(data);
    profile.email = user.email ?? profile.email;
    return profile;
  }
  const fallback: UserProfile = {
    id: user.id,
    email: user.email ?? '',
    fullName: (user.user_metadata?.full_name as string) ?? (user.user_metadata?.name as string) ?? 'Atleta',
    avatarUrl: (user.user_metadata?.avatar_url as string) ?? undefined,
    unitSystem: 'kg',
    createdAt: new Date().toISOString(),
  };
  return fallback;
}

async function nativeOAuth(provider: 'google' | 'apple'): Promise<{ session: Session | null; error: Error | null }> {
  const db = requireSupabase();
  const redirectTo = `${REDIRECT_SCHEME}://auth/callback`;
  const { data, error } = await db.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  });
  const url = data?.url;
  if (error || !url) {
    return { session: null, error: toError(error, 'No se pudo iniciar el flujo OAuth.') };
  }
  const result = await WebBrowser.openAuthSessionAsync(url, redirectTo);
  if (result.type !== 'success' || result.url == null) {
    return { session: null, error: new Error('Inicio de sesión cancelado.') };
  }
  const code = extractParam(result.url, 'code');
  if (!code) {
    return { session: null, error: new Error('Respuesta de autenticación inválida.') };
  }
  const { data: sessionData, error: sessionError } = await db.auth.exchangeCodeForSession(code);
  if (sessionError || !sessionData.session) {
    return { session: null, error: toError(sessionError, 'No se pudo completar la sesión.') };
  }
  return { session: sessionData.session, error: null };
}

async function webOAuth(provider: 'google' | 'apple'): Promise<{ session: Session | null; error: Error | null }> {
  const db = requireSupabase();
  const redirectTo =
    (process.env.EXPO_PUBLIC_APP_URL ?? 'http://localhost:19006') + '/';
  const { data, error } = await db.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });
  if (error || !data?.url) {
    return { session: null, error: toError(error, 'No se pudo iniciar el flujo OAuth.') };
  }
  if (typeof window !== 'undefined') {
    window.location.href = data.url;
  }
  return { session: null, error: null };
}

function extractParam(url: string, key: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get(key);
  } catch {
    return null;
  }
}

export const auth = {
  signUp: async (
    email: string,
    password: string,
    metadata: { full_name: string; username?: string },
  ) => {
    const db = requireSupabase();
    return db.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${REDIRECT_SCHEME}://auth/callback`,
      },
    });
  },

  signIn: async (email: string, password: string) => {
    const db = requireSupabase();
    return db.auth.signInWithPassword({ email, password });
  },

  signInWithGoogle: async () => {
    const db = requireSupabase();
    if (Platform.OS === 'web') {
      return webOAuth('google');
    }
    return nativeOAuth('google');
  },

  signInWithApple: async () => {
    const db = requireSupabase();
    if (Platform.OS === 'web') {
      return webOAuth('apple');
    }
    if (Platform.OS === 'ios') {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) {
        return { session: null as Session | null, error: new Error('No se recibió el token de Apple.') };
      }
      const { data, error } = await db.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
        nonce: Crypto.randomUUID(),
      });
      return { session: data.session, error: error ? new Error(error.message) : null };
    }
    return nativeOAuth('apple');
  },

  signOut: async () => {
    const db = requireSupabase();
    return db.auth.signOut();
  },

  resetPassword: async (email: string) => {
    const db = requireSupabase();
    return db.auth.resetPasswordForEmail(email, {
      redirectTo: `${REDIRECT_SCHEME}://auth/callback`,
    });
  },

  getSession: async (): Promise<Session | null> => {
    if (!isSupabaseConfigured) return null;
    const db = requireSupabase();
    const { data } = await db.auth.getSession();
    return data.session;
  },

  getUser: async (): Promise<User | null> => {
    if (!isSupabaseConfigured) return null;
    const db = requireSupabase();
    const { data } = await db.auth.getUser();
    return data.user;
  },

  getProfile: async (user?: User): Promise<UserProfile | null> => {
    const current = user ?? (await auth.getUser());
    if (!current) return null;
    return fetchProfile(current);
  },

  updateProfile: async (userId: string, patch: Partial<UserProfile>): Promise<UserProfile> => {
    const db = requireSupabase();
    const current = await auth.getProfile();
    const toUpsert = {
      id: userId,
      username: patch.username ?? current?.username ?? null,
      full_name: patch.fullName ?? current?.fullName ?? 'Atleta',
      avatar_url: patch.avatarUrl ?? current?.avatarUrl ?? null,
      age: patch.age ?? current?.age ?? null,
      weight: patch.weightKg ?? current?.weightKg ?? null,
      height: patch.heightCm ?? current?.heightCm ?? null,
      goal: patch.goal ?? current?.goal ?? null,
      experience_level: patch.experienceLevel ?? current?.experienceLevel ?? null,
      training_days_per_week: patch.trainingDaysPerWeek ?? current?.trainingDaysPerWeek ?? null,
      available_equipment: patch.availableEquipment ?? current?.availableEquipment ?? null,
      injuries: patch.injuries ?? current?.injuries ?? null,
      daily_calorie_goal: patch.dailyCalorieGoal ?? current?.dailyCalorieGoal ?? null,
      daily_protein_goal: patch.dailyProteinGoal ?? current?.dailyProteinGoal ?? null,
      daily_carbs_goal: patch.dailyCarbsGoal ?? current?.dailyCarbsGoal ?? null,
      daily_fat_goal: patch.dailyFatGoal ?? current?.dailyFatGoal ?? null,
      unit_system: patch.unitSystem ?? current?.unitSystem ?? 'kg',
    };
    const { error } = await db.from('profiles').upsert(toUpsert, { onConflict: 'id' });
    if (error) {
      logger.error('updateProfile failed', error);
      throw new Error(error.message);
    }
    return { ...(current ?? ({} as UserProfile)), ...patch, id: userId };
  },

  onAuthStateChange: (callback: (user: User | null) => void) => {
    if (!isSupabaseConfigured) {
      callback(null);
      return () => undefined;
    }
    const db = requireSupabase();
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  },
};

export function subscribeToAuthLinks(onSession: (session: Session | null) => void): () => void {
  const handler = ({ url }: { url: string }) => {
    if (url.includes('auth/callback')) {
      void auth.getSession().then(onSession);
    }
  };
  const sub = Linking.addEventListener('url', handler);
  void auth.getSession().then(onSession);
  return () => sub.remove();
}