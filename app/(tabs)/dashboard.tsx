import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Bell, Dumbbell, Play, ScanLine, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { Typography } from '../../components/ui/Typography';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { MacroProgress } from '../../components/nutrition/MacroProgress';
import { useAuth } from '../../hooks/useAuth';
import { useWorkoutStore } from '../../stores/workoutStore';
import { useNutritionStore, sumMacros } from '../../stores/nutritionStore';
import { planByGoalAndLevel } from '../../data/workoutPlans';
import { motivationalQuotes } from '../../data/quotes';
import { greetingForHour, firstWord, todayISO } from '../../utils/formatters';
import type { RootStackParamList, TabParamList } from '../../types/navigation';

export function DashboardScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<
    BottomTabNavigationProp<TabParamList> &
      NativeStackNavigationProp<RootStackParamList>
  >();

  const { user } = useAuth();
  const sessions = useWorkoutStore((s) => s.sessions);
  const entries = useNutritionStore((s) => s.entriesByDate[todayISO()] ?? []);
  const targets = useNutritionStore((s) => s.targets);

  const totals = useMemo(() => sumMacros(entries), [entries]);

  const { plan, day, weeklyPercent } = useMemo(() => {
    const plan = planByGoalAndLevel(user?.goal ?? 'muscle_gain', user?.experienceLevel ?? 'beginner');
    const jsDay = new Date().getDay();
    const dayOfWeek = jsDay === 0 ? 7 : jsDay;
    const day = plan.days.find((d) => d.dayOfWeek === dayOfWeek) ?? plan.days[0]!;
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const count = sessions.filter((s) => new Date(s.startedAt) >= weekStart).length;
    const weeklyPercent = Math.min(100, count * 25);
    return { plan, day, weeklyPercent };
  }, [sessions, user]);

  const quote = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const dayIndex = Math.floor(start.getTime() / 86_400_000);
    return motivationalQuotes[dayIndex % motivationalQuotes.length]!;
  }, []);

  const openRoot = (name: 'FoodScanner' | 'CoachChat' | 'WorkoutDetail') => {
    if (name === 'WorkoutDetail') {
      navigation.navigate('WorkoutDetail', { planId: plan.id, dayId: day.id });
    } else if (name === 'FoodScanner') {
      navigation.navigate('FoodScanner');
    } else if (name === 'CoachChat') {
      navigation.navigate('CoachChat');
    }
  };

  const exercisesCount = day.exercises.length;

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Avatar uri={user?.avatarUrl} name={user?.fullName ?? user?.email} size={48} />
          <View style={styles.headerText}>
            <Typography variant="bodyStrong">{greetingForHour()},</Typography>
            <Typography variant="h2">{firstWord(user?.fullName ?? 'atleta')} 👋</Typography>
          </View>
        </View>
        <Pressable hitSlop={8} accessibilityLabel="Notificaciones">
          <View style={styles.notificationWrap}>
            <Bell size={22} color={colors.textSecondary} />
            <View style={[styles.badge, { backgroundColor: colors.error }]} />
          </View>
        </Pressable>
      </View>

      {/* Progreso semanal */}
      <Card elevated index={0} style={styles.sectionCard}>
        <View style={styles.ringRow}>
          <ProgressRing progress={weeklyPercent / 100} size={116}>
            <View style={styles.ringContent}>
              <Text style={[styles.ringValue, { color: colors.text }]}>{weeklyPercent}%</Text>
              <Text style={[styles.ringLabel, { color: colors.textMuted }]}>semana</Text>
            </View>
          </ProgressRing>
          <View style={styles.ringInfo}>
            <Typography variant="h2">Cumplimiento</Typography>
            <Typography secondary style={styles.ringDetail}>
              {Math.min(4, Math.round(weeklyPercent / 25))} de {4} entrenamientos esta semana.
            </Typography>
            <Text style={[styles.seeAll, { color: colors.primaryLight }]}>Ver detalle</Text>
          </View>
        </View>
      </Card>

      {/* Acciones rápidas */}
      <View style={styles.quickRow}>
        <QuickAction
          icon={<Dumbbell size={22} color={colors.primaryLight} />}
          label="Entrenar"
          onPress={() => navigation.navigate('Workout')}
        />
        <QuickAction
          icon={<ScanLine size={22} color={colors.accent} />}
          label="Escanear Comida"
          onPress={() => openRoot('FoodScanner')}
        />
        <QuickAction
          icon={<Sparkles size={22} color={colors.warning} />}
          label="Coach IA"
          onPress={() => openRoot('CoachChat')}
        />
      </View>

      {/* Entrenamiento de hoy */}
      <SectionHeader title="Entrenamiento de hoy" />
      <Card elevated index={1} onPress={() => openRoot('WorkoutDetail')}>
        <View style={styles.dayHeader}>
          <View style={styles.dayTitleWrap}>
            <Text style={[styles.dayTitle, { color: colors.text }]}>{day.title}</Text>
            <Text style={[styles.dayMeta, { color: colors.textMuted }]}>
              {exercisesCount} ejercicios · ~{day.estimatedMinutes} min
            </Text>
          </View>
          <Text style={[styles.cardEmoji, styles.emojiLarge]}>💪</Text>
        </View>
        <Pressable
          style={[styles.startButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('WorkoutDetail', { planId: plan.id, dayId: day.id })}
        >
          <Play size={16} color="#ffffff" />
          <Text style={styles.startButtonText}>Iniciar entrenamiento</Text>
        </Pressable>
      </Card>

      {/* Nutrición */}
      <SectionHeader title="Nutrición de hoy" />
      <Card index={2}>
        <View style={styles.caloriesRow}>
          <View>
            <Text style={[styles.caloriesValue, { color: colors.text }]}>
              {Math.round(totals.calories)}
            </Text>
            <Text style={[styles.caloriesLabel, { color: colors.textMuted }]}>
              de {targets.calories} kcal
            </Text>
          </View>
          <Text style={[styles.caloriesRemaining, { color: colors.success }]}>
            {Math.max(0, Math.round(targets.calories - totals.calories))} kcal restantes
          </Text>
        </View>
        <View style={styles.macroGap} />
        <MacroProgress
          protein={totals.protein}
          carbs={totals.carbs}
          fat={totals.fat}
          proteinTarget={targets.protein}
          carbsTarget={targets.carbs}
          fatTarget={targets.fat}
        />
      </Card>

      {/* Frase motivacional */}
      <Card index={3} style={[styles.quoteCard, { borderColor: colors.border }]}>
        <Text style={styles.quoteMark}>“</Text>
        <Typography secondary style={styles.quote}>
          {quote}
        </Typography>
      </Card>
    </Screen>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable style={[styles.quickAction, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={onPress}>
      {icon}
      <Text style={[styles.quickLabel, { color: colors.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Layout.spacing.md,
    marginBottom: Layout.spacing.lg,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.md,
  },
  headerText: {
    justifyContent: 'center',
  },
  notificationWrap: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionCard: {
    marginBottom: Layout.spacing.lg,
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.xl,
    paddingVertical: Layout.spacing.sm,
  },
  ringContent: {
    alignItems: 'center',
  },
  ringValue: {
    fontSize: Layout.fonts.xxl,
    fontWeight: '800',
  },
  ringLabel: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
  },
  ringInfo: {
    flex: 1,
    gap: Layout.spacing.xs,
  },
  ringDetail: {
    fontSize: Layout.fonts.sm,
    lineHeight: 20,
  },
  seeAll: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
    marginTop: Layout.spacing.sm,
  },
  quickRow: {
    flexDirection: 'row',
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    paddingVertical: Layout.spacing.lg,
    gap: Layout.spacing.sm,
  },
  quickLabel: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
    textAlign: 'center',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayTitleWrap: {
    flex: 1,
    paddingRight: Layout.spacing.md,
  },
  dayTitle: {
    fontSize: Layout.fonts.lg,
    fontWeight: '800',
  },
  dayMeta: {
    fontSize: Layout.fonts.sm,
    marginTop: Layout.spacing.xs,
  },
  cardEmoji: {
    fontSize: 28,
  },
  emojiLarge: {},
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Layout.spacing.sm,
    height: 46,
    borderRadius: Layout.radius.md,
    marginTop: Layout.spacing.lg,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
  caloriesRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  caloriesValue: {
    fontSize: Layout.fonts.hero,
    fontWeight: '800',
  },
  caloriesLabel: {
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
  caloriesRemaining: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
    paddingBottom: Layout.spacing.xs,
  },
  macroGap: {
    marginTop: Layout.spacing.lg,
  },
  quoteCard: {
    marginTop: Layout.spacing.md,
  },
  quoteMark: {
    fontSize: 34,
    fontWeight: '800',
    color: '#6c63ff',
    lineHeight: 30,
  },
  quote: {
    fontStyle: 'italic',
    lineHeight: 22,
  },
});