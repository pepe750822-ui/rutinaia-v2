import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage/mmkv';
import { auth } from '../lib/supabase/auth';
import type { UserProfile } from '../types/user';
import { logger } from '../utils/logger';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  hydrate: (user: UserProfile | null) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: () => Promise<boolean>;
  loginWithApple: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,

      setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      hydrate: async (user) => {
        set({ isLoading: true });
        try {
          if (!user) {
            set({ user: null, isAuthenticated: false });
            return;
          }
          const profile = await auth.getProfile(user);
          set({ user: profile, isAuthenticated: true });
        } catch (error) {
          logger.error('hydrate profile failed', error);
          set({ user: null, isAuthenticated: false, error: 'No se pudo cargar tu perfil.' });
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await auth.signIn(email, password);
          if (error || !data.session) {
            set({ error: error?.message ?? 'Credenciales inválidas.', isLoading: false });
            return false;
          }
          const profile = await auth.getProfile(data.user);
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error al iniciar sesión.';
          set({ error: message, isLoading: false });
          return false;
        }
      },

      register: async (email, password, fullName) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await auth.signUp(email, password, { full_name: fullName });
          if (error) {
            set({ error: error.message, isLoading: false });
            return { success: false, message: error.message };
          }
          if (data.session) {
            const profile = await auth.getProfile(data.user);
            set({ user: profile, isAuthenticated: true, isLoading: false });
            return { success: true };
          }
          // Email confirmation pendiente
          set({ isLoading: false });
          return { success: true, message: 'Revisa tu correo para confirmar la cuenta.' };
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error al registrarte.';
          set({ error: message, isLoading: false });
          return { success: false, message };
        }
      },

      loginWithGoogle: async () => {
        set({ isLoading: true, error: null });
        try {
          const { session, error } = await auth.signInWithGoogle();
          if (error || !session) {
            set({ error: error?.message ?? 'No se pudo iniciar con Google.', isLoading: false });
            return false;
          }
          const profile = await auth.getProfile(session.user);
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error con Google.';
          set({ error: message, isLoading: false });
          return false;
        }
      },

      loginWithApple: async () => {
        set({ isLoading: true, error: null });
        try {
          const { session, error } = await auth.signInWithApple();
          if (error || !session) {
            set({ error: error?.message ?? 'No se pudo iniciar con Apple.', isLoading: false });
            return false;
          }
          const profile = await auth.getProfile(session.user);
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error con Apple.';
          set({ error: message, isLoading: false });
          return false;
        }
      },

      resetPassword: async (email) => {
        set({ isLoading: true, error: null });
        try {
          await auth.resetPassword(email);
          set({ isLoading: false });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'No se pudo enviar el correo.';
          set({ error: message, isLoading: false });
          return false;
        }
      },

      logout: async () => {
        try {
          await auth.signOut();
          // eslint-disable-next-line no-empty
        } catch (err) {
          logger.error('logout failed', err);
        }
        set({ user: null, isAuthenticated: false, error: null });
      },

      refreshProfile: async () => {
        const current = get().user;
        if (!current) return;
        try {
          const profile = await auth.getProfile();
          if (profile) set({ user: profile });
        } catch (err) {
          logger.error('refreshProfile failed', err);
        }
      },
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);