import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, Clock, Play, Zap } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { Typography } from '../../components/ui/Typography';
import { Chip } from '../../components/ui/Chip';
import { EmptyState } from '../../components/ui/EmptyState';
import { useWorkoutStore } from '../../stores/workoutStore';
import { workoutPlans } from '../../data/workoutPlans';
import type { RootStackParamList, TabParamList } from '../../types/navigation';

const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function WorkoutScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<
    BottomTabNavigationProp<TabParamList> &
      NativeStackNavigationProp<RootStackParamList>
  >();

  const activeSession = useWorkoutStore((s) => s.activeSession);
  const sessions = useWorkoutStore((s) => s.sessions);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(workoutPlans[0]!.id);

  const selectedPlan = useMemo(
    () => workoutPlans.find((p) => p.id === selectedPlanId) ?? workoutPlans[0]!,
    [selectedPlanId],
  );

  const doneDayIds = useMemo(() => new Set(sessions.map((s) => s.dayId)), [sessions]);

  const openDetail = (planId: string, dayId: string) => {
    navigation.navigate('WorkoutDetail', { planId, dayId });
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Typography variant="h1">Entrenamiento</Typography>
        <Typography secondary>Elige tu día y dale duro.</Typography>
      </View>

      {activeSession != null && (
        <Pressable
          onPress={() => openDetail(activeSession.planId, activeSession.dayId)}
          style={[styles.activeBanner, { backgroundColor: colors.primary, borderRadius: Layout.radius.md }]}
        >
          <Play size={20} color="#ffffff" />
          <View style={styles.activeText}>
            <Text style={styles.activeTitle}>Entrenamiento en curso</Text>
            <Text style={styles.activeSubtitle}>{activeSession.title}</Text>
          </View>
          <Text style={styles.activeContinue}>Continuar</Text>
        </Pressable>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsContent}
      >
        {workoutPlans.map((plan) => (
          <Chip
            key={plan.id}
            label={plan.name}
            selected={plan.id === selectedPlanId}
            onPress={() => setSelectedPlanId(plan.id)}
          />
        ))}
      </ScrollView>

      <View style={styles.planHeader}>
        <Typography variant="h2">{selectedPlan.name}</Typography>
        <Text style={[styles.planDescription, { color: colors.textSecondary }]}>
          {selectedPlan.description}
        </Text>
      </View>

      {selectedPlan.days.map((day) => {
        const done = doneDayIds.has(day.id);
        const dayLabel = DAY_NAMES[(day.dayOfWeek - 1) % 7];
        return (
          <Pressable
            key={day.id}
            onPress={() => openDetail(selectedPlan.id, day.id)}
            style={[
              styles.dayCard,
              { backgroundColor: colors.card, borderColor: done ? colors.success : colors.border },
            ]}
          >
            <View style={styles.dayBadge}>
              <Text style={[styles.badgeDot, { backgroundColor: done ? colors.success : colors.border }]} />
              <Text style={[styles.badgeDay, { color: colors.textMuted }]}>{dayLabel}</Text>
            </View>
            <View style={styles.dayInfo}>
              <Text style={[styles.dayName, { color: colors.text }]}>{day.title}</Text>
              <View style={styles.dayMetaRow}>
                <Text style={[styles.dayMeta, { color: colors.textMuted }]}>
                  {day.exercises.length} ejercicios
                </Text>
                <View style={styles.dayMetaSplit} />
                <Clock size={12} color={colors.textMuted} />
                <Text style={[styles.dayMeta, { color: colors.textMuted }]}>
                  {day.estimatedMinutes} min
                </Text>
              </View>
            </View>
            {done ? (
              <Zap size={18} color={colors.success} />
            ) : (
              <ChevronRight size={18} color={colors.textMuted} />
            )}
          </Pressable>
        );
      })}

      {selectedPlan.days.length === 0 && (
        <EmptyState title="Sin días" message="Este plan aún no tiene entrenamientos." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: Layout.spacing.md,
    marginBottom: Layout.spacing.lg,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.lg,
    gap: Layout.spacing.md,
  },
  activeText: {
    flex: 1,
  },
  activeTitle: {
    color: '#ffffff',
    fontWeight: '800',
  },
  activeSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Layout.fonts.sm,
    marginTop: 2,
  },
  activeContinue: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: Layout.fonts.sm,
  },
  chipsRow: {
    marginHorizontal: -Layout.spacing.lg,
    marginBottom: Layout.spacing.md,
  },
  chipsContent: {
    paddingHorizontal: Layout.spacing.lg,
  },
  planHeader: {
    marginBottom: Layout.spacing.md,
  },
  planDescription: {
    fontSize: Layout.fonts.sm,
    marginTop: Layout.spacing.xs,
    lineHeight: 19,
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
    gap: Layout.spacing.md,
  },
  dayBadge: {
    width: 44,
    alignItems: 'center',
    gap: Layout.spacing.xs,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeDay: {
    fontSize: Layout.fonts.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  dayInfo: {
    flex: 1,
  },
  dayName: {
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
  dayMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.xs,
    marginTop: Layout.spacing.xs,
  },
  dayMeta: {
    fontSize: Layout.fonts.xs,
  },
  dayMetaSplit: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#6b6b7b',
  },
});