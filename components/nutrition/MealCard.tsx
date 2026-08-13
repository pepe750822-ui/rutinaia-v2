import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import type { FoodEntry, MealType } from '../../types/nutrition';

const MEAL_EMOJI: Record<MealType, string> = {
  breakfast: '🌅',
  lunch: '🍽️',
  dinner: '🌙',
  snack: '🥤',
};

interface MealCardProps {
  entry: FoodEntry;
  onDelete?: () => void;
}

export function MealCard({ entry, onDelete }: MealCardProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceLight }]}>
        <Text style={styles.emoji}>{MEAL_EMOJI[entry.mealType]}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {entry.name}
        </Text>
        <Text style={[styles.macro, { color: colors.textMuted }]}>
          P {Math.round(entry.macros.protein)}g · C {Math.round(entry.macros.carbs)}g · G{' '}
          {Math.round(entry.macros.fat)}g
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.calories, { color: colors.primaryLight }]}>
          {Math.round(entry.macros.calories)} kcal
        </Text>
        {onDelete != null && (
          <Pressable onPress={onDelete} hitSlop={8} accessibilityLabel="Eliminar comida">
            <Trash2 size={16} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Layout.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Layout.spacing.md,
  },
  emoji: {
    fontSize: 20,
  },
  body: {
    flex: 1,
  },
  name: {
    fontSize: Layout.fonts.md,
    fontWeight: '600',
  },
  macro: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: Layout.spacing.xs,
  },
  calories: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
  },
});