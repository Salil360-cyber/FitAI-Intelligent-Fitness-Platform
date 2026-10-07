import { DailyNutrition, UserProfile } from '../types/fitness';
import { generateMealsForDiet } from './nutritionPresets';

/**
 * Checks whether the stored daily nutrition belongs to a previous day.
 * If so, rolls over to a clean slate for the current day:
 * - date set to today
 * - actualWaterMl reset to 0
 * - meals re-instantiated from user's current dietary preference with completed: false
 * - target macros synchronized with user profile
 * If already today, returns currentNutrition without modification (idempotent).
 */
export function checkAndPerformDailyNutritionRollover(
  currentNutrition: DailyNutrition,
  userProfile: UserProfile,
  todayKey?: string
): DailyNutrition {
  const targetDate = todayKey || new Date().toISOString().split('T')[0];

  // If already matches current day, no rollover needed
  if (currentNutrition.date === targetDate) {
    return currentNutrition;
  }

  // Generate fresh, uncompleted meals based on the athlete's dietary protocol
  const freshMeals = generateMealsForDiet(userProfile.dietaryPreference || 'omnivore').map((m) => ({
    ...m,
    completed: false,
    completedAt: undefined,
  }));

  return {
    date: targetDate,
    targetCalories: userProfile.targetDailyCalories || currentNutrition.targetCalories,
    targetProtein: userProfile.targetProteinG || currentNutrition.targetProtein,
    targetCarbs: userProfile.targetCarbsG || currentNutrition.targetCarbs,
    targetFat: userProfile.targetFatG || currentNutrition.targetFat,
    targetWaterMl: userProfile.targetWaterMl || currentNutrition.targetWaterMl,
    actualWaterMl: 0, // Reset daily hydration
    meals: freshMeals,
  };
}
