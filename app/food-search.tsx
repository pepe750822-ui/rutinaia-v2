import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Input } from '../components/ui/Input';
import { Typography } from '../components/ui/Typography';
import { useToast } from '../components/ui/Toast';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNutritionStore } from '../stores/nutritionStore';
import { useAuthStore } from '../stores/authStore';
import { searchFood } from '../data/foodDatabase';
import { todayISO } from '../utils/formatters';
import type { RootStackParamList } from '../types/navigation';
import type { FoodItem, MealType } from '../types/nutrition';

const CATEGORY_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'todo', label: 'Todo' },
  { value: 'proteína', label: 'Proteína' },
  { value: 'carbo', label: 'Carbo' },
  { value: 'grasa', label: 'Grasa' },
  { value: 'verdura', label: 'Verdura' },
];

const MEAL_OPTIONS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const MEAL_LABEL: Record<MealType, string> = {
  breakfast: 'Desayuno',
  lunch: 'Almuerzo',
  dinner: 'Cena',
  snack: 'Snack',
};

export function FoodSearchScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const addEntry = useNutritionStore((s) => s.addEntry);
  const { showToast } = useToast();
  const userId = useAuthStore((s) => s.user?.id ?? '');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todo');
  const [mealType, setMealType] = useState<MealType>('lunch');

  const results = useMemo(() => {
    return searchFood(query).filter((food) => {
      if (category === 'todo') return true;
      return food.category === category;
    });
  }, [query, category]);

  const handleAdd = async (food: FoodItem) => {
    await addEntry({
      userId,
      date: todayISO(),
      mealType,
      name: food.name,
      quantity: food.perUnit,
      unit: food.baseUnit,
      macros: food.macros,
      source: 'database',
      createdAt: new Date().toISOString(),
    });
    showToast(`${food.name} añadido a ${MEAL_LABEL[mealType]}.`, 'success');
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchWrap}>
        <Input
          placeholder="Buscar alimento…"
          leftIcon={<Search size={18} color={colors.textMuted} />}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORY_FILTERS}
        keyExtractor={(item) => item.value}
        style={styles.filters}
        contentContainerStyle={styles.filtersContent}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setCategory(item.value)}
            style={[
              styles.filterChip,
              {
                backgroundColor: category === item.value ? colors.primary : colors.surfaceLight,
                borderColor: category === item.value ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterLabel,
                { color: category === item.value ? '#ffffff' : colors.textSecondary },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        )}
      />

      <View style={styles.mealPicker}>
        <Typography variant="bodyStrong" style={{ marginBottom: Layout.spacing.sm }}>
          Añadir a…
        </Typography>
        <View style={styles.mealRow}>
          {MEAL_OPTIONS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setMealType(option)}
              style={[
                styles.mealOption,
                {
                  backgroundColor: mealType === option ? colors.primary : colors.surfaceLight,
                  borderColor: mealType === option ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.mealLabel,
                  { color: mealType === option ? '#ffffff' : colors.textSecondary },
                ]}
              >
                {MEAL_LABEL[option]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => void handleAdd(item)}
            style={[
              styles.foodRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={styles.foodEmoji}>{item.emoji ?? '🍽️'}</Text>
            <View style={styles.foodInfo}>
              <Text style={[styles.foodName, { color: colors.text }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.foodMacro, { color: colors.textMuted }]}>
                P {Math.round(item.macros.protein)}g · C {Math.round(item.macros.carbs)}g · G{' '}
                {Math.round(item.macros.fat)}g
              </Text>
            </View>
            <View style={styles.foodRight}>
              <Text style={[styles.foodKcal, { color: colors.primaryLight }]}>
                {item.macros.calories}
              </Text>
              <Text style={[styles.foodUnit, { color: colors.textMuted }]}>
                kcal / {item.perUnit} {item.baseUnit}
              </Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>
            Sin resultados para «{query}».
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: Layout.spacing.lg,
    paddingTop: Layout.spacing.md,
  },
  filters: {
    marginTop: Layout.spacing.xs,
    flexGrow: 0,
  },
  filtersContent: {
    paddingHorizontal: Layout.spacing.lg,
    gap: Layout.spacing.sm,
  },
  filterChip: {
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
  },
  filterLabel: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
  },
  mealPicker: {
    paddingHorizontal: Layout.spacing.lg,
    paddingVertical: Layout.spacing.md,
  },
  mealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Layout.spacing.sm,
  },
  mealOption: {
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
  },
  mealLabel: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xxl,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
    gap: Layout.spacing.md,
  },
  foodEmoji: {
    fontSize: 24,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: Layout.fonts.md,
    fontWeight: '600',
  },
  foodMacro: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
  },
  foodRight: {
    alignItems: 'flex-end',
  },
  foodKcal: {
    fontSize: Layout.fonts.md,
    fontWeight: '800',
  },
  foodUnit: {
    fontSize: Layout.fonts.xs,
  },
  empty: {
    textAlign: 'center',
    marginTop: Layout.spacing.xl,
  },
});