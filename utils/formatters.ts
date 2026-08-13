export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatKilograms(kg: number, unit: 'kg' | 'lbs'): string {
  const value = unit === 'lbs' ? kg * 2.20462 : kg;
  return `${formatNumber(value, 1)} ${unit}`;
}

export function formatCentimeters(cm: number, unit: 'kg' | 'lbs'): string {
  return unit === 'kg' ? `${formatNumber(cm, 1)} cm` : `${formatNumber(cm * 0.393701, 1)} in`;
}

export function formatCalories(calories: number): string {
  return `${Math.round(calories)} kcal`;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest > 0 ? `${minutes}:${rest.toString().padStart(2, '0')}` : `${minutes}m`;
}

export function formatTimer(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = h > 0 ? m.toString().padStart(2, '0') : m.toString();
  const ss = s.toString().padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO(): string {
  return formatDateISO(new Date());
}

export function greetingForHour(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 6) return 'Buenas noches';
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function firstWord(name: string): string {
  const clean = name.trim();
  if (!clean) return '';
  return clean.split(/\s+/)[0] ?? clean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function uid(prefix = 'id'): string {
  const random =
    typeof globalThis.crypto !== 'undefined' && 'randomUUID' in globalThis.crypto
      ? (globalThis.crypto.randomUUID() as string)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}