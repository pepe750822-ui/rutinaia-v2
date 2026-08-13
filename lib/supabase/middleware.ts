import { Platform } from 'react-native';
import { auth } from './auth';
import { requireSupabase } from './client';
import { logger } from '../../utils/logger';

/**
 * Utilidades de sesión para la versión web (Expo Web + Vercel).
 * En web, el OAuth de Supabase redirige toda la pestaña y vuelve con
 * los tokens en el fragmento de la URL; esto parasea esa respuesta.
 */

function parseTokensFromHash(hash: string): Record<string, string> {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

export async function initAuthFromUrl(): Promise<{
  handled: boolean;
  error?: Error;
}> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return { handled: false };
  }
  const db = requireSupabase();
  const hash = window.location.hash;
  const query = window.location.search;

  if (hash.includes('access_token')) {
    const tokens = parseTokensFromHash(hash);
    const { error } = await db.auth.setSession({
      access_token: tokens.access_token ?? '',
      refresh_token: tokens.refresh_token ?? '',
    });
    if (error) {
      logger.error('initAuthFromUrl setSession failed', error);
      return { handled: true, error: new Error(error.message) };
    }
    window.history.replaceState(null, '', window.location.pathname);
    return { handled: true };
  }

  if (query.includes('code')) {
    const code = new URLSearchParams(query).get('code');
    if (code) {
      const { error } = await db.auth.exchangeCodeForSession(code);
      if (error) {
        logger.error('initAuthFromUrl exchange failed', error);
        return { handled: true, error: new Error(error.message) };
      }
      window.history.replaceState(null, '', window.location.pathname);
      return { handled: true };
    }
  }
  return { handled: false };
}

export function isAuthenticatedOnWeb(): boolean {
  return (
    typeof window !== 'undefined' && Boolean(window.location.hash.includes('access_token'))
  );
}

export async function ensureWebSession(): Promise<void> {
  const session = await auth.getSession();
  if (!session) {
    await initAuthFromUrl();
  }
}