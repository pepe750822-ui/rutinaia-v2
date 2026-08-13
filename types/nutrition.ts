export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MacroSummary {
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

export interface FoodEntry {
  id: string;
  userId: string;
  date: string;
  mealType: MealType;
  name: string;
  quantity: number;
  unit: string;
  macros: MacroSummary;
  source: 'database' | 'scan' | 'manual';
  createdAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  brand?: string;
  baseUnit: string;
  perUnit: number;
  macros: MacroSummary;
  emoji?: string;
}

export interface ScanResult {
  name: string;
  confidence: number;
  estimatedQuantity: string;
  macros: MacroSummary;
  rawAnalysis: string;
}

export interface DailyTargets extends MacroSummary {}

export interface NutritionDay {
  date: string;
  entries: FoodEntry[];
  targets: DailyTargets;
}