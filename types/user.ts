export type TrainingGoal = 'fat_loss' | 'muscle_gain' | 'maintenance';
export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced';
export type TrainingLocation = 'gym' | 'home';
export type UnitSystem = 'kg' | 'lbs';

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  fullName?: string;
  avatarUrl?: string;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  goal?: TrainingGoal;
  experienceLevel?: TrainingLevel;
  trainingDaysPerWeek?: number;
  availableEquipment?: string[];
  injuries?: string;
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbsGoal?: number;
  dailyFatGoal?: number;
  unitSystem: UnitSystem;
  createdAt: string;
}

export interface BodyMeasurements {
  id: string;
  userId: string;
  date: string;
  chestCm?: number;
  waistCm?: number;
  armsCm?: number;
  legsCm?: number;
  weightKg?: number;
}

export interface ProgressPhoto {
  id: string;
  userId: string;
  date: string;
  url: string;
  note?: string;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}