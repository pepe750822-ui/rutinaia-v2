export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          age: number | null;
          weight: number | null;
          height: number | null;
          goal: 'fat_loss' | 'muscle_gain' | 'maintenance' | null;
          experience_level: 'beginner' | 'intermediate' | 'advanced' | null;
          training_days_per_week: number | null;
          available_equipment: string[] | null;
          injuries: string | null;
          daily_calorie_goal: number | null;
          daily_protein_goal: number | null;
          daily_carbs_goal: number | null;
          daily_fat_goal: number | null;
          unit_system: 'kg' | 'lbs';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          age?: number | null;
          weight?: number | null;
          height?: number | null;
          goal?: 'fat_loss' | 'muscle_gain' | 'maintenance' | null;
          experience_level?: 'beginner' | 'intermediate' | 'advanced' | null;
          training_days_per_week?: number | null;
          available_equipment?: string[] | null;
          injuries?: string | null;
          daily_calorie_goal?: number | null;
          daily_protein_goal?: number | null;
          daily_carbs_goal?: number | null;
          daily_fat_goal?: number | null;
          unit_system?: 'kg' | 'lbs';
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          day_of_week: number | null;
          estimated_duration: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          day_of_week?: number | null;
          estimated_duration?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workouts']['Insert']>;
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          workout_id: string;
          name: string;
          muscle_group: string | null;
          sets: number;
          reps: number | null;
          weight: number | null;
          notes: string | null;
          video_url: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_id: string;
          name: string;
          muscle_group?: string | null;
          sets: number;
          reps?: number | null;
          weight?: number | null;
          notes?: string | null;
          video_url?: string | null;
          order_index?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>;
        Relationships: [];
      };
      workout_logs: {
        Row: {
          id: string;
          user_id: string;
          workout_id: string | null;
          date: string;
          duration: number | null;
          calories_estimated: number | null;
          completed: boolean;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_id?: string | null;
          date: string;
          duration?: number | null;
          calories_estimated?: number | null;
          completed?: boolean;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workout_logs']['Insert']>;
        Relationships: [];
      };
      set_logs: {
        Row: {
          id: string;
          workout_log_id: string;
          exercise_id: string | null;
          set_number: number;
          weight: number | null;
          reps: number | null;
          rpe: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_log_id: string;
          exercise_id?: string | null;
          set_number: number;
          weight?: number | null;
          reps?: number | null;
          rpe?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['set_logs']['Insert']>;
        Relationships: [];
      };
      meals: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
          name: string;
          calories: number | null;
          protein: number | null;
          carbs: number | null;
          fat: number | null;
          image_url: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
          name: string;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          image_url?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['meals']['Insert']>;
        Relationships: [];
      };
      progress_measurements: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          weight: number | null;
          waist: number | null;
          chest: number | null;
          arms: number | null;
          legs: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          weight?: number | null;
          waist?: number | null;
          chest?: number | null;
          arms?: number | null;
          legs?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['progress_measurements']['Insert']>;
        Relationships: [];
      };
      chat_messages: {
        Row: {
          id: string;
          user_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['chat_messages']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};