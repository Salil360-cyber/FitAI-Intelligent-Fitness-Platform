# FITAI Data Model Specification

All data structures are typed in `src/types/fitness.ts` with explicit TypeScript interfaces.

---

## 1. User Profile (`UserProfile`)

```typescript
interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: 'fat_loss' | 'muscle_building' | 'strength' | 'general_fitness' | 'endurance' | 'mobility';
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
  workoutLocation: 'gym' | 'home' | 'outdoors' | 'travel';
  availableEquipment: string[];
  preferredDurationMinutes: number;
  daysAvailablePerWeek: number;
  dietaryPreference: 'omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'keto' | 'paleo';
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
```

---

## 2. Workouts & Exercises (`Workout`, `Exercise`, `ExerciseSet`)

```typescript
interface ExerciseSet {
  setNumber: number;
  targetReps: number;
  targetWeightKg?: number;
  actualReps?: number;
  actualWeightKg?: number;
  completed: boolean;
}

interface Exercise {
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

interface Workout {
  id: string;
  title: string;
  dayOfWeek: string;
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
}
```

---

## 3. Daily Nutrition & Meals (`DailyNutrition`, `Meal`)

```typescript
interface Meal {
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

interface DailyNutrition {
  date: string; // YYYY-MM-DD
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetWaterMl: number;
  actualWaterMl: number;
  meals: Meal[];
}
```

---

## 4. Habits (`Habit`)

```typescript
interface Habit {
  id: string;
  title: string;
  category: 'workout' | 'hydration' | 'sleep' | 'steps' | 'nutrition' | 'stretching' | 'recovery';
  targetValue: number;
  currentValue: number;
  unit: string;
  streakDays: number;
  completedToday: boolean;
  weeklyHistory: Record<string, boolean>; // e.g. {"2026-10-04": true}
}
```

---

## 5. Progress Logs & Personal Records (`ProgressLog`, `PersonalRecord`)

```typescript
interface ProgressLog {
  id: string;
  date: string;
  weightKg: number;
  workoutsCompleted: number;
  habitCompletionRate: number;
  sleepHours: number;
  energyLevel: number; // 1-10
  notes?: string;
}

interface PersonalRecord {
  id: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  achievedDate: string;
  previousRecordKg?: number;
}
```

---

## 6. AI Interactions (`ChatMessage`, `AIInsight`, `AdaptiveSuggestion`)

```typescript
interface ChatMessage {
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

interface AIInsight {
  id: string;
  category: 'progress' | 'consistency' | 'recovery' | 'workout' | 'nutrition';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  actionableStep?: string;
  timestamp: string;
}

interface AdaptiveSuggestion {
  id: string;
  reason: string;
  recommendation: string;
  actionLabel: string;
  actionType: 'deload' | 'reschedule' | 'intensify' | 'recover';
  dismissed?: boolean;
}
```
