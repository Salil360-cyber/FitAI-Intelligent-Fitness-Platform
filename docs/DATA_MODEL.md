# FITAI — Data Model & Schema Specifications

## 1. Overview
FITAI enforces strict data modeling across both mutable application state (user bio-metrics, scheduled workouts, daily hydration) and **immutable records** (the Workout Ledger).

---

## 2. Core Entity Definitions

### A. Athlete Profile (`UserProfile`)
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
  goal: 'hypertrophy' | 'strength' | 'fat_loss' | 'endurance' | 'general_fitness';
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
  workoutLocation: 'commercial_gym' | 'home_gym' | 'outdoor_bodyweight';
  availableEquipment: string[];
  preferredDurationMinutes: number;
  daysAvailablePerWeek: number;
  dietaryPreference: 'balanced' | 'high_protein' | 'keto' | 'plant_based' | 'low_carb';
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

### B. Immutable Workout Ledger (`WorkoutLedgerEntry`)
The immutable workout ledger acts as a permanent record of completed sessions. Once sealed, an entry is never modified.

```typescript
interface WorkoutLedgerEntry {
  id: string;                       // Unique receipt UUID
  workoutId: string;                // Scheduled workout reference
  workoutTitle: string;
  completedAt: string;              // ISO 8601 Timestamp
  dayOfWeek: string;
  feltIntensityRpe: 1 | 2 | 3 | 4 | 5; // User exertion feedback
  totalVolumeKg: number;            // Sum of (actualWeightKg * actualReps)
  completedSetsCount: number;
  totalPlannedSetsCount: number;
  adherencePercentage: number;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    targetMuscle: string;
    sets: {
      setNumber: number;
      targetReps: number;
      targetWeightKg?: number;
      actualReps?: number;
      actualWeightKg?: number;
      completed: boolean;
    }[];
  }[];
}
```

---

### C. Multi-Week Periodization (`PeriodizationProgram`)
```typescript
interface PeriodizationProgram {
  id: string;
  athleteId: string;
  mesocycle: {
    id: string;
    name: string;
    totalWeeks: 4 | 6 | 8;
    startDate: string;
    status: 'active' | 'completed' | 'paused';
  };
  currentWeekNumber: number;
  weeks: PeriodizedWeek[];
  createdAt: string;
  updatedAt: string;
}

interface PeriodizedWeek {
  weekNumber: number;
  phase: 'accumulation' | 'intensification' | 'realization' | 'deload';
  title: string;
  isDeload: boolean;
  volumeMultiplier: number;     // e.g. 1.0, 1.15, 0.65
  intensityMultiplier: number;  // e.g. 0.85, 0.95, 0.70
  targetRpeRange: [number, number]; // e.g. [6.5, 7.5]
  plannedWorkouts: Workout[];
}
```

---

### D. Fatigue & Readiness Telemetry
```typescript
interface FatigueAnalysisResult {
  score: number;                // 0 to 100
  classification: 'low' | 'moderate' | 'high' | 'critical';
  acuteWorkloadKg: number;      // 7-day volume
  chronicWorkloadKg: number;    // 28-day volume average
  acuteChronicWorkloadRatio: number; // ACWR (safe ceiling 2.5)
  averageRecentRpe: number;
  recentVolumeKg: number;
  recommendations: string[];
}

interface ReadinessResult {
  score: number;                // 0 to 100
  classification: 'optimal' | 'moderate' | 'low';
  factors: {
    sleepQualityFactor: number;
    fatiguePenalty: number;
    adherenceFactor: number;
  };
  actionableAdvice: string;
}
```

---

### E. Daily Nutrition & Habit Consistency
```typescript
interface DailyNutrition {
  date: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetWaterMl: number;
  actualWaterMl: number;
  meals: Meal[];
}

interface Habit {
  id: string;
  title: string;
  category: 'hydration' | 'sleep' | 'recovery' | 'nutrition' | 'mobility';
  targetValue: number;
  unit: string;
  streakDays: number;
  weeklyHistory: Record<string, boolean>; // e.g. {"2026-10-06": true}
}
```
