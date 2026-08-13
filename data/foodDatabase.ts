import type { FoodItem, MealType } from '../types/nutrition';

export const foodDatabase: FoodItem[] = [
  { id: 'f_pollo', name: 'Pechuga de pollo', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 31, carbs: 0, fat: 3.6, calories: 165 }, emoji: '🍗' },
  { id: 'f_pavoT', name: 'Pavo', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 29, carbs: 0, fat: 1, calories: 135 }, emoji: '🦃' },
  { id: 'f_res', name: 'Carne de res magra', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 26, carbs: 0, fat: 7, calories: 180 }, emoji: '🥩' },
  { id: 'f_salmon', name: 'Salmón', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 20, carbs: 0, fat: 13, calories: 200 }, emoji: '🐟' },
  { id: 'f_atun', name: 'Atún en agua', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 26, carbs: 0, fat: 1, calories: 120 }, emoji: '🐟' },
  { id: 'f_huevo', name: 'Huevo entero', category: 'proteína', baseUnit: 'unidad', perUnit: 1, macros: { protein: 6, carbs: 0.6, fat: 5, calories: 70 }, emoji: '🥚' },
  { id: 'f_clara', name: 'Clara de huevo', category: 'proteína', baseUnit: 'g', perUnit: 33, macros: { protein: 3.6, carbs: 0.2, fat: 0, calories: 17 }, emoji: '🥚' },
  { id: 'f_yogurt', name: 'Yogur griego', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 10, carbs: 3.6, fat: 0.4, calories: 59 }, emoji: '🥛' },
  { id: 'f_queso', name: 'Queso cottage', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 11, carbs: 3.4, fat: 4.3, calories: 98 }, emoji: '🧀' },
  { id: 'f_tofu', name: 'Tofu', category: 'proteína', baseUnit: 'g', perUnit: 100, macros: { protein: 8, carbs: 2, fat: 4, calories: 76 }, emoji: '🍢' },
  { id: 'f_protein', name: 'Proteína en polvo', category: 'proteína', baseUnit: 'scoop', perUnit: 1, macros: { protein: 24, carbs: 3, fat: 1, calories: 120 }, emoji: '🥤' },

  { id: 'f_arroz', name: 'Arroz blanco cocido', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 2.7, carbs: 28, fat: 0.3, calories: 130 }, emoji: '🍚' },
  { id: 'f_arrozint', name: 'Arroz integral', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 2.6, carbs: 23, fat: 0.9, calories: 111 }, emoji: '🍚' },
  { id: 'f_avena', name: 'Avena', category: 'carbo', baseUnit: 'g', perUnit: 40, macros: { protein: 6.5, carbs: 27, fat: 2.8, calories: 155 }, emoji: '🥣' },
  { id: 'f_papa', name: 'Papa', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 2, carbs: 17, fat: 0.1, calories: 77 }, emoji: '🥔' },
  { id: 'f_batata', name: 'Batata', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 1.6, carbs: 20, fat: 0.1, calories: 86 }, emoji: '🍠' },
  { id: 'f_pasta', name: 'Pasta seca cocida', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 5, carbs: 25, fat: 0.6, calories: 131 }, emoji: '🍝' },
  { id: 'f_pan', name: 'Pan integral', category: 'carbo', baseUnit: 'rebanada', perUnit: 1, macros: { protein: 3.4, carbs: 12, fat: 0.8, calories: 70 }, emoji: '🍞' },
  { id: 'f_platanos', name: 'Plátano', category: 'carbo', baseUnit: 'unidad', perUnit: 1, macros: { protein: 1.3, carbs: 27, fat: 0.4, calories: 105 }, emoji: '🍌' },
  { id: 'f_frijoles', name: 'Frijoles negros', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 8.9, carbs: 21, fat: 0.5, calories: 132 }, emoji: '🫘' },
  { id: 'f_lentejas', name: 'Lentejas cocidas', category: 'carbo', baseUnit: 'g', perUnit: 100, macros: { protein: 9, carbs: 20, fat: 0.4, calories: 116 }, emoji: '🫘' },

  { id: 'f_palta', name: 'Aguacate', category: 'grasa', baseUnit: 'g', perUnit: 50, macros: { protein: 1, carbs: 4, fat: 7.3, calories: 80 }, emoji: '🥑' },
  { id: 'f_aceite', name: 'Aceite de oliva', category: 'grasa', baseUnit: 'cda', perUnit: 1, macros: { protein: 0, carbs: 0, fat: 13.5, calories: 119 }, emoji: '🫒' },
  { id: 'f_mantequilla', name: 'Cacahuate (mantequilla)', category: 'grasa', baseUnit: 'cda', perUnit: 1, macros: { protein: 4, carbs: 3, fat: 8, calories: 94 }, emoji: '🥜' },
  { id: 'f_almendra', name: 'Almendras', category: 'grasa', baseUnit: 'g', perUnit: 20, macros: { protein: 4.2, carbs: 2, fat: 9.9, calories: 116 }, emoji: '🌰' },
  { id: 'f_nuez', name: 'Nueces', category: 'grasa', baseUnit: 'g', perUnit: 20, macros: { protein: 3, carbs: 2.1, fat: 13, calories: 130 }, emoji: '🌰' },

  { id: 'f_brocoli', name: 'Brócoli', category: 'verdura', baseUnit: 'g', perUnit: 100, macros: { protein: 2.8, carbs: 7, fat: 0.4, calories: 34 }, emoji: '🥦' },
  { id: 'f_espinaca', name: 'Espinaca', category: 'verdura', baseUnit: 'g', perUnit: 100, macros: { protein: 2.9, carbs: 3.6, fat: 0.4, calories: 23 }, emoji: '🥬' },
  { id: 'f_zanahoria', name: 'Zanahoria', category: 'verdura', baseUnit: 'g', perUnit: 100, macros: { protein: 0.9, carbs: 10, fat: 0.2, calories: 41 }, emoji: '🥕' },
  { id: 'f_tomate', name: 'Tomate', category: 'verdura', baseUnit: 'g', perUnit: 100, macros: { protein: 0.9, carbs: 3.9, fat: 0.2, calories: 18 }, emoji: '🍅' },
  { id: 'f_pepino', name: 'Pepino', category: 'verdura', baseUnit: 'g', perUnit: 100, macros: { protein: 0.7, carbs: 3.6, fat: 0.1, calories: 16 }, emoji: '🥒' },
];

export function searchFood(query: string): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return foodDatabase.slice(0, 20);
  return foodDatabase.filter(
    (f) => f.name.toLowerCase().includes(q) || f.category.includes(q),
  );
}

export function getFood(id: string): FoodItem | undefined {
  return foodDatabase.find((f) => f.id === id);
}

export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function mealTypeOrder(type: MealType): number {
  return MEAL_TYPES.indexOf(type);
}