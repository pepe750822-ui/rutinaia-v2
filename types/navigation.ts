import type { NavigatorScreenParams } from '@react-navigation/native';
import type { PlannedExercise } from './workout';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Workout: undefined;
  Nutrition: undefined;
  Progress: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Tabs: NavigatorScreenParams<TabParamList>;
  WorkoutDetail: { planId: string; dayId: string };
  ExerciseLog: { exercise: PlannedExercise; onSaved?: () => void };
  WorkoutSummary: { sessionId: string };
  FoodScanner: undefined;
  FoodSearch: undefined;
  CoachChat: undefined;
  Settings: undefined;
  ProgressPhotos: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}