import { useCallback, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { auth } from '../lib/supabase/auth';
import { logger } from '../utils/logger';

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    hydrate,
    login,
    register,
    loginWithGoogle,
    loginWithApple,
    resetPassword,
    logout,
    refreshProfile,
    setError,
  } = useAuthStore();

  useEffect(() => {
    void (async () => {
      const sessionUser = await auth.getUser();
      await hydrate(sessionUser);
    })();

    const unsubscribe = auth.onAuthStateChange((_user) => {
      void hydrate(_user);
    });
    return unsubscribe;
  }, [hydrate]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch (err) {
      logger.error('logout failed', err);
    }
  }, [logout]);

  const clearError = useCallback(() => setError(null), [setError]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    loginWithGoogle,
    loginWithApple,
    resetPassword,
    logout: handleLogout,
    refreshProfile,
    clearError,
  };
}