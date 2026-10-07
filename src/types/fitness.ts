export type FitnessGoal =
  | 'fat_loss'
  | 'muscle_building'
  | 'strength'
  | 'general_fitness'
  | 'endurance'
  | 'mobility'
  | 'home_fitness';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type WorkoutLocation = 'gym' | 'home' | 'outdoors' | 'travel';

export type DietaryPreference =
  | 'omnivore'
  | 'vegetarian'
  | 'vegan'
  | 'pescatarian'
  | 'keto'
  | 'paleo'
  | 'mediterranean';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: FitnessGoal;
  experienceLevel: ExperienceLevel;
  activityLevel: ActivityLevel;
  workoutLocation: WorkoutLocation;
  availableEquipment: string[];
  preferredDurationMinutes: number;
  daysAvailablePerWeek: number;
  dietaryPreference: DietaryPreference;
  allergiesOrDislikes: string[];
  averageSleepHours: number;
  stressLevel: 'low' | 'moderate' | 'high';
  limitationsOrInjuries: string[];
  targetDailyCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
  targetWaterMl: number;
  onboardingCompleted: boolean;
  memberSince: string;
}

export interface ExerciseSet {
  setNumber: number;
  targetReps: number;
  targetWeightKg?: number;
  actualReps?: number;
  actualWeightKg?: number;
  completed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sets: ExerciseSet[];
  durationSeconds?: number;
  restPeriodSeconds: number;
  instructions: string[];
  safetyNotes: string;
  completed: boolean;
  skipped?: boolean;
}

export interface ExerciseAdaptationDetail {
  trigger: string;
  reason: string;
  originalExerciseName: string;
  originalSetsReps: string;
  adaptedExerciseName: string;
  adaptedSetsReps: string;
  safetyCheck: string;
}

export interface Workout {
  id: string;
  title: string;
  dayOfWeek: string; // e.g. "Monday", "Tuesday"
  targetMuscles: string[];
  estimatedDurationMinutes: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  exercises: Exercise[];
  notes: string;
  safetyNotes: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'skipped';
  completedAt?: string;
  totalVolumeKg?: number;
  feltIntensity?: 1 | 2 | 3 | 4 | 5;
  adaptationDetails?: ExerciseAdaptationDetail[];
}

export interface WorkoutLedgerEntry {
  id: string; // immutable unique ledger ID
  workoutId: string;
  title: string;
  dayOfWeek?: string;
  completedAt: string; // ISO date string
  date: string; // YYYY-MM-DD
  feltIntensity: 1 | 2 | 3 | 4 | 5;
  totalVolumeKg: number;
  exercises: Exercise[];
  notes?: string;
  adaptationDetails?: ExerciseAdaptationDetail[];
}

export interface Meal {
  id: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: string[];
  timing: string;
  completed: boolean;
  completedAt?: string;
}

export interface DailyNutrition {
  date: string; // YYYY-MM-DD
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetWaterMl: number;
  actualWaterMl: number;
  meals: Meal[];
}

export interface Habit {
  id: string;
  title: string;
  category: 'workout' | 'hydration' | 'sleep' | 'steps' | 'nutrition' | 'stretching' | 'recovery';
  targetValue: number;
  currentValue: number;
  unit: string;
  streakDays: number;
  completedToday: boolean;
  weeklyHistory: Record<string, boolean>; // e.g. {"2026-10-01": true}
}

export interface ProgressLog {
  id: string;
  date: string;
  weightKg: number;
  workoutsCompleted: number;
  habitCompletionRate: number;
  sleepHours: number;
  energyLevel: number; // 1 - 10
  notes?: string;
}

export interface PersonalRecord {
  id: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  achievedDate: string;
  previousRecordKg?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  quickAction?: {
    label: string;
    actionType: 'adapt_workout' | 'view_nutrition' | 'log_habit' | 'start_workout';
    payload?: any;
  };
}

export interface AIInsight {
  id: string;
  category: 'progress' | 'consistency' | 'recovery' | 'workout' | 'nutrition';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  actionableStep?: string;
  timestamp: string;
}

export interface AdaptiveSuggestion {
  id: string;
  triggerType?: string;
  reason: string;
  recommendation: string;
  actionLabel: string;
  actionType: 'deload' | 'reschedule' | 'intensify' | 'recover';
  dismissed?: boolean;
}

export interface WorkoutAdaptationResult {
  modifiedTitle: string;
  adaptationNotes: string;
  details: ExerciseAdaptationDetail[];
  adaptedExercises: Exercise[];
}

export interface CompletedWorkoutLog {
  id: string;
  workoutId: string;
  title: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  durationMinutes: number;
  feltIntensity: 1 | 2 | 3 | 4 | 5; // RPE
  totalVolumeKg: number;
  exercises: {
    name: string;
    targetMuscle: string;
    setsCompleted: number;
    sets: {
      setNumber: number;
      targetReps: number;
      actualReps?: number;
      actualWeightKg?: number;
    }[];
  }[];
}

export * from './periodization';
