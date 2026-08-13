import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme as NavDefaultTheme,
  DarkTheme as NavDarkTheme,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { ToastProvider } from '../components/ui/Toast';
import { ThemeProvider } from '../constants/Theme';
import { auth } from '../lib/supabase/auth';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import type { AuthStackParamList, RootStackParamList } from '../types/navigation';
import { darkColors, lightColors } from '../constants/Colors';

import { OnboardingScreen } from './(auth)/onboarding';
import { LoginScreen } from './(auth)/login';
import { RegisterScreen } from './(auth)/register';
import { ForgotPasswordScreen } from './(auth)/forgot-password';
import { TabsNavigator } from './(tabs)/_layout';
import { WorkoutDetailScreen } from './workout-detail';
import { ExerciseLogScreen } from './exercise-log';
import { WorkoutSummaryScreen } from './workout-summary';
import { FoodScannerScreen } from './food-scanner';
import { FoodSearchScreen } from './food-search';
import { CoachChatScreen } from './coach-chat';
import { SettingsScreen } from './settings';
import { ProgressPhotosScreen } from './progress-photos';

import { LoadingScreen } from './index';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStackNav = createNativeStackNavigator<AuthStackParamList>();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

const screenOptions: NativeStackNavigationOptions = {
  headerTintColor: '#ffffff',
  headerStyle: { backgroundColor: '#0a0a0f' },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: '#0a0a0f' },
  animation: 'slide_from_right',
};

function RootGate() {
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    void (async () => {
      if (Platform.OS === 'web') {
        const { initAuthFromUrl } = await import('../lib/supabase/middleware');
        await initAuthFromUrl();
      }
      const sessionUser = await auth.getUser();
      await useAuthStore.getState().hydrate(sessionUser);
    })();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {isAuthenticated ? (
        <>
          <Stack.Group screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={TabsNavigator} />
          </Stack.Group>
          <Stack.Group
            screenOptions={{
              headerShown: true,
              headerTitleStyle: { fontSize: 18, fontWeight: '800' },
            }}
          >
            <Stack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} options={{ title: 'Entrenamiento' }} />
            <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} options={{ title: 'Resumen', headerBackVisible: false, gestureEnabled: false }} />
            <Stack.Screen name="FoodSearch" component={FoodSearchScreen} options={{ title: 'Buscar alimento' }} />
            <Stack.Screen name="CoachChat" component={CoachChatScreen} options={{ title: 'Coach IA', headerBackTitle: '' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Configuración' }} />
            <Stack.Screen name="ProgressPhotos" component={ProgressPhotosScreen} options={{ title: 'Fotos de progreso' }} />
          </Stack.Group>
          <Stack.Group
            screenOptions={{
              presentation: 'modal',
              headerShown: true,
              headerTitleStyle: { fontSize: 18, fontWeight: '800' },
            }}
          >
            <Stack.Screen name="ExerciseLog" component={ExerciseLogScreen} options={{ title: 'Registrar ejercicio' }} />
            <Stack.Screen name="FoodScanner" component={FoodScannerScreen} options={{ title: 'Escanear comida', presentation: 'fullScreenModal' }} />
          </Stack.Group>
        </>
      ) : (
        <>
          <Stack.Screen name="Auth" component={AuthStack} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <AuthStackNav.Navigator screenOptions={{ headerShown: false }}>
      <AuthStackNav.Screen name="Onboarding" component={OnboardingScreen} />
      <AuthStackNav.Screen name="Login" component={LoginScreen} />
      <AuthStackNav.Screen name="Register" component={RegisterScreen} />
      <AuthStackNav.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStackNav.Navigator>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <ThemeProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <ToastProvider>
              <NavigationContainer theme={useNavTheme()}>
                <RootGate />
              </NavigationContainer>
            </ToastProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

function useNavTheme(): NavTheme {
  const theme = useSettingsStore((s) => s.theme);
  const isDark = theme === 'dark';
  return {
    ...(isDark ? NavDarkTheme : NavDefaultTheme),
    colors: {
      ...(isDark ? NavDarkTheme.colors : NavDefaultTheme.colors),
      background: isDark ? darkColors.background : lightColors.background,
      card: isDark ? darkColors.surface : lightColors.surface,
      text: isDark ? darkColors.text : lightColors.text,
      border: isDark ? darkColors.border : lightColors.border,
      primary: isDark ? darkColors.primary : lightColors.primary,
    },
  };
}