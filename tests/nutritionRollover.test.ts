import { describe, it, expect } from 'vitest';
import { checkAndPerformDailyNutritionRollover } from '../src/utils/nutritionRollover';
import { DailyNutrition, UserProfile } from '../src/types/fitness';
import { DEFAULT_USER_PROFILE } from '../src/utils/initialData';

describe('Daily Nutrition & Hydration Rollover', () => {
  const yesterdayNutrition: DailyNutrition = {
    date: '2026-10-04',
    targetCalories: 2450,
    targetProtein: 165,
    targetCarbs: 260,
    targetFat: 68,
    targetWaterMl: 3000,
    actualWaterMl: 2750, // yesterday's consumed water
    meals: [
      {
        id: 'm_01',
        type: 'breakfast',
        name: 'Power Oats',
        calories: 520,
        proteinG: 38,
        carbsG: 64,
        fatG: 12,
        ingredients: ['Oats', 'Yogurt'],
        timing: '08:00 AM',
        completed: true, // completed yesterday
        completedAt: '08:15 AM',
      },
      {
        id: 'm_02',
        type: 'lunch',
        name: 'Chicken Bowl',
        calories: 680,
        proteinG: 52,
        carbsG: 75,
        fatG: 18,
        ingredients: ['Chicken', 'Rice'],
        timing: '01:00 PM',
        completed: true,
        completedAt: '01:15 PM',
      },
    ],
  };

  it('rolls over yesterday nutrition to a fresh slate for today', () => {
    const today = '2026-10-05';
    const rolledOver = checkAndPerformDailyNutritionRollover(
      yesterdayNutrition,
      DEFAULT_USER_PROFILE,
      today
    );

    expect(rolledOver.date).toBe('2026-10-05');
    // Hydration must reset to 0 for the new day
    expect(rolledOver.actualWaterMl).toBe(0);
    expect(rolledOver.targetWaterMl).toBe(DEFAULT_USER_PROFILE.targetWaterMl);

    // Meals must be uncompleted for the new day
    expect(rolledOver.meals.length).toBeGreaterThan(0);
    rolledOver.meals.forEach((m) => {
      expect(m.completed).toBe(false);
      expect(m.completedAt).toBeUndefined();
    });

    // Targets match user profile
    expect(rolledOver.targetCalories).toBe(DEFAULT_USER_PROFILE.targetDailyCalories);
    expect(rolledOver.targetProtein).toBe(DEFAULT_USER_PROFILE.targetProteinG);
    expect(rolledOver.targetCarbs).toBe(DEFAULT_USER_PROFILE.targetCarbsG);
    expect(rolledOver.targetFat).toBe(DEFAULT_USER_PROFILE.targetFatG);
  });

  it('is idempotent when called on the same day without overwriting logged progress', () => {
    const today = '2026-10-05';
    const activeTodayNutrition: DailyNutrition = {
      date: '2026-10-05',
      targetCalories: 2450,
      targetProtein: 165,
      targetCarbs: 260,
      targetFat: 68,
      targetWaterMl: 3000,
      actualWaterMl: 1500, // already drank 1500ml today
      meals: [
        {
          id: 'm_01',
          type: 'breakfast',
          name: 'Power Oats',
          calories: 520,
          proteinG: 38,
          carbsG: 64,
          fatG: 12,
          ingredients: ['Oats'],
          timing: '08:00 AM',
          completed: true, // logged breakfast today
          completedAt: '08:30 AM',
        },
      ],
    };

    const result = checkAndPerformDailyNutritionRollover(
      activeTodayNutrition,
      DEFAULT_USER_PROFILE,
      today
    );

    // Must preserve today's logged water and completed meals
    expect(result.actualWaterMl).toBe(1500);
    expect(result.meals[0].completed).toBe(true);
    expect(result.meals[0].completedAt).toBe('08:30 AM');
  });

  it('respects dietary preferences on rollover', () => {
    const ketoProfile: UserProfile = {
      ...DEFAULT_USER_PROFILE,
      dietaryPreference: 'keto',
      targetCarbsG: 25,
      targetFatG: 180,
    };

    const rolled = checkAndPerformDailyNutritionRollover(
      yesterdayNutrition,
      ketoProfile,
      '2026-10-05'
    );

    expect(rolled.targetCarbs).toBe(25);
    expect(rolled.targetFat).toBe(180);
    // Meals generated should reflect keto
    expect(rolled.meals.some((m) => m.name.toLowerCase().includes('keto') || m.carbsG <= 15)).toBe(true);
  });
});
