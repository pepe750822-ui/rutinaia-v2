export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface CoachRequest {
  messages: CoachMessage[];
  userId: string;
}

export interface CoachMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface CoachResponse {
  reply: string;
  suggestions?: string[];
}

export interface ScanFoodRequest {
  imageBase64: string;
  mimeType: string;
}

export interface CoachContext {
  goal?: string;
  level?: string;
  daysPerWeek?: number;
  recentWorkouts?: string[];
  bodyWeightKg?: number;
}