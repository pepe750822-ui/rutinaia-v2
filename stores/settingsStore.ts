import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage/mmkv';
import type { UnitSystem } from '../types/user';

export type ThemeMode = 'dark' | 'light';

interface SettingsState {
  theme: ThemeMode;
  unitSystem: UnitSystem;
  notificationsEnabled: boolean;
  workoutRemindersEnabled: boolean;
  onboardingCompleted: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setUnitSystem: (unitSystem: UnitSystem) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setWorkoutRemindersEnabled: (enabled: boolean) => void;
  completeOnboarding: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      unitSystem: 'kg',
      notificationsEnabled: true,
      workoutRemindersEnabled: true,
      onboardingCompleted: false,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setUnitSystem: (unitSystem) => set({ unitSystem }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      setWorkoutRemindersEnabled: (workoutRemindersEnabled) =>
        set({ workoutRemindersEnabled }),
      completeOnboarding: () => set({ onboardingCompleted: true }),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);