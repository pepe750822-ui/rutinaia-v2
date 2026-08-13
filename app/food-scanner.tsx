import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { FoodScanner } from '../components/nutrition/FoodScanner';
import { Button } from '../components/ui/Button';
import { Typography } from '../components/ui/Typography';
import { useToast } from '../components/ui/Toast';
import { useNutritionStore } from '../stores/nutritionStore';
import { useAuthStore } from '../stores/authStore';
import { todayISO } from '../utils/formatters';
import type { RootStackParamList } from '../types/navigation';
import type { ScanResult } from '../types/nutrition';

export function FoodScannerScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const addEntry = useNutritionStore((s) => s.addEntry);
  const { showToast } = useToast();
  const userId = useAuthStore((s) => s.user?.id ?? '');

  const handleAdd = async (result: ScanResult) => {
    await addEntry({
      userId,
      date: todayISO(),
      mealType: 'snack',
      name: result.name,
      quantity: 1,
      unit: 'porción',
      macros: result.macros,
      source: 'scan',
      createdAt: new Date().toISOString(),
    });
    showToast('Comida añadida a tu diario.', 'success');
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FoodScanner
        onAddEntry={(result) => void handleAdd(result)}
        onCorrectManually={(result) => {
          showToast('Corrección manual disponible próximamente.', 'info');
          void result;
        }}
      />
      <View style={styles.hint}>
        <Typography secondary style={styles.hintText}>
          El resultado es una estimación; ajusta cantidades si lo necesitas.
        </Typography>
        <Button title="Cancelar" variant="ghost" onPress={() => navigation.goBack()} fullWidth={false} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hint: {
    position: 'absolute',
    top: Layout.spacing.lg,
    left: Layout.spacing.lg,
    right: Layout.spacing.lg,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Layout.spacing.md,
    padding: Layout.spacing.sm,
  },
  hintText: {
    flex: 1,
    fontSize: Layout.fonts.sm,
  },
});