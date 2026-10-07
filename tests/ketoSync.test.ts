import { describe, it, expect } from 'vitest';
import { calculateProtocolMacros, generateMealsForDiet } from '../src/utils/nutritionPresets';

describe('Dietary Protocol & Macro Synchronization (Phase 3A Verified)', () => {
  const athleteWeightKg = 75;
  const targetCalories = 2450;

  it('Omnivore -> Keto transition conserves calories while shifting carbs to <= 30g', () => {
    const omni = calculateProtocolMacros('omnivore', athleteWeightKg, 'muscle_building', targetCalories);
    const keto = calculateProtocolMacros('keto', athleteWeightKg, 'muscle_building', targetCalories);

    // Keto carbs must drop significantly
    expect(keto.carbsG).toBeLessThanOrEqual(30);
    expect(omni.carbsG).toBeGreaterThan(150);

    // Fat increases to cover calorie requirement
    expect(keto.fatG).toBeGreaterThan(omni.fatG);

    // Total calories conserved (P*4 + C*4 + F*9 within rounding ±15 kcal)
    const ketoCalcCalories = keto.proteinG * 4 + keto.carbsG * 4 + keto.fatG * 9;
    expect(Math.abs(ketoCalcCalories - targetCalories)).toBeLessThanOrEqual(15);
  });

  it('Keto -> Vegetarian transition rebalances carbs and fat while preserving calories', () => {
    const keto = calculateProtocolMacros('keto', athleteWeightKg, 'muscle_building', targetCalories);
    const veg = calculateProtocolMacros('vegetarian', athleteWeightKg, 'muscle_building', targetCalories);

    expect(veg.carbsG).toBeGreaterThan(150);
    expect(veg.fatG).toBeLessThan(keto.fatG);
    expect(veg.calories).toBe(targetCalories);
  });

  it('Vegetarian -> Vegan transition preserves protein target and caloric balance', () => {
    const veg = calculateProtocolMacros('vegetarian', athleteWeightKg, 'muscle_building', targetCalories);
    const vegan = calculateProtocolMacros('vegan', athleteWeightKg, 'muscle_building', targetCalories);

    expect(vegan.proteinG).toBeGreaterThanOrEqual(150);
    expect(vegan.calories).toBe(targetCalories);
  });

  it('Vegan -> Keto transition enforces strict keto carbohydrate ceiling', () => {
    const keto = calculateProtocolMacros('keto', athleteWeightKg, 'muscle_building', targetCalories);

    expect(keto.carbsG).toBeLessThanOrEqual(30);
    expect(keto.calories).toBe(targetCalories);
  });

  it('Generates authentic meals matching dietary preferences', () => {
    const ketoMeals = generateMealsForDiet('keto');
    const veganMeals = generateMealsForDiet('vegan');

    // Total carbs in keto meals must be low
    const totalKetoCarbs = ketoMeals.reduce((sum, m) => sum + m.carbsG, 0);
    expect(totalKetoCarbs).toBeLessThanOrEqual(50);

    // Vegan meals must not contain meat, poultry, fish, or dairy cheese/eggs
    const hasAnimalProducts = veganMeals.some((m) =>
      m.ingredients.some((ing) =>
        /\b(chicken|beef|pork|salmon|tuna|whey|turkey|bacon|feta|cottage cheese)\b/i.test(ing)
      )
    );
    expect(hasAnimalProducts).toBe(false);
  });
});
