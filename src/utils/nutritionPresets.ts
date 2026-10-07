import { DietaryPreference, FitnessGoal, Meal } from '../types/fitness';

export interface DietMealTemplate {
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  baseCalories: number;
  baseProteinG: number;
  baseCarbsG: number;
  baseFatG: number;
  ingredients: string[];
  timing: string;
}

export const DIETARY_MEAL_TEMPLATES: Record<DietaryPreference, DietMealTemplate[]> = {
  omnivore: [
    {
      type: 'breakfast',
      name: 'Power Oats with Greek Yogurt & Blueberries',
      baseCalories: 520,
      baseProteinG: 38,
      baseCarbsG: 64,
      baseFatG: 12,
      ingredients: ['Rolled Oats (70g)', '0% Plain Greek Yogurt (200g)', 'Wild Blueberries (80g)', 'Chia Seeds (15g)', 'Whey Isolate (20g)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Citrus Herb Grilled Chicken Bowl',
      baseCalories: 680,
      baseProteinG: 52,
      baseCarbsG: 75,
      baseFatG: 18,
      ingredients: ['Grilled Chicken Breast (200g)', 'Quinoa & Brown Rice (180g)', 'Avocado (50g)', 'Steamed Broccoli (120g)', 'Extra Virgin Olive Oil (10ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Post-Workout Fuel & Almonds',
      baseCalories: 340,
      baseProteinG: 28,
      baseCarbsG: 24,
      baseFatG: 14,
      ingredients: ['Whey Protein Shake (30g)', 'Banana (1 medium)', 'Raw Almonds (20g)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Wild Atlantic Salmon with Roasted Sweet Potato',
      baseCalories: 690,
      baseProteinG: 46,
      baseCarbsG: 68,
      baseFatG: 22,
      ingredients: ['Atlantic Salmon Fillet (180g)', 'Roasted Sweet Potato (220g)', 'Asparagus Spears (150g)', 'Garlic Compound Olive Oil (8ml)'],
      timing: '07:30 PM',
    },
  ],

  vegetarian: [
    {
      type: 'breakfast',
      name: 'High-Protein Greek Yogurt & Berry Crunch Bowl',
      baseCalories: 510,
      baseProteinG: 38,
      baseCarbsG: 60,
      baseFatG: 13,
      ingredients: ['Organic Plain Greek Yogurt (220g)', 'Hemp Hearts (15g)', 'Rolled Oats (60g)', 'Fresh Blueberries (80g)', 'Honey (1 tsp)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Crispy Spiced Tofu & Edamame Quinoa Bowl',
      baseCalories: 660,
      baseProteinG: 48,
      baseCarbsG: 72,
      baseFatG: 20,
      ingredients: ['Firm Tofu (200g pan-seared in sesame oil)', 'Steamed Shelled Edamame (100g)', 'Tri-color Quinoa (180g)', 'Shredded Red Cabbage & Carrots', 'Tahini Soy Dressing (15ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Cottage Cheese with Walnuts & Apple Slices',
      baseCalories: 330,
      baseProteinG: 28,
      baseCarbsG: 26,
      baseFatG: 12,
      ingredients: ['Low-Fat Cottage Cheese (200g)', 'Crushed Raw Walnuts (20g)', 'Honeycrisp Apple (1 sliced)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Mediterranean Lentil & Chickpea Ragout with Feta',
      baseCalories: 680,
      baseProteinG: 44,
      baseCarbsG: 78,
      baseFatG: 20,
      ingredients: ['Braised Brown Lentils (160g)', 'Cooked Chickpeas (120g)', 'Roasted Zucchini & Bell Peppers (150g)', 'Crumbled Greek Feta (40g)', 'Warm Sourdough Bread (1 slice)'],
      timing: '07:30 PM',
    },
  ],

  vegan: [
    {
      type: 'breakfast',
      name: 'Steel-Cut Oats with Pea Protein & Chia Jam',
      baseCalories: 520,
      baseProteinG: 36,
      baseCarbsG: 68,
      baseFatG: 12,
      ingredients: ['Steel-Cut Oats (75g)', 'Vanilla Pea & Rice Protein Isolate (30g)', 'Organic Soy Milk (200ml)', 'Chia Seeds (15g)', 'Mashed Raspberries (80g)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Smoked Tempeh & Edamame Brown Rice Bowl',
      baseCalories: 670,
      baseProteinG: 50,
      baseCarbsG: 76,
      baseFatG: 19,
      ingredients: ['Marinated Organic Tempeh (180g)', 'Steamed Edamame (100g)', 'Short Grain Brown Rice (180g)', 'Broccoli Florets (120g)', 'Nutritional Yeast & Sesame Dressing'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Plant Fuel Shake with Banana & Almond Butter',
      baseCalories: 350,
      baseProteinG: 30,
      baseCarbsG: 32,
      baseFatG: 13,
      ingredients: ['Organic Plant Protein Powder (30g)', 'Oat Milk (250ml)', 'Banana (1 medium)', 'Natural Almond Butter (1 tbsp)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Red Lentil Dal with Roasted Sweet Potato & Spinach',
      baseCalories: 680,
      baseProteinG: 42,
      baseCarbsG: 84,
      baseFatG: 18,
      ingredients: ['Simmered Red Lentils (200g)', 'Roasted Sweet Potato Cubes (200g)', 'Wilted Baby Spinach (100g)', 'Coconut Milk (30ml)', 'Roasted Pumpkin Seeds (20g)'],
      timing: '07:30 PM',
    },
  ],

  pescatarian: [
    {
      type: 'breakfast',
      name: 'Smoked Salmon & Poached Egg Protein Plate',
      baseCalories: 500,
      baseProteinG: 40,
      baseCarbsG: 42,
      baseFatG: 18,
      ingredients: ['Wild Smoked Salmon (100g)', 'Pastured Eggs (2 poached)', 'Toasted Rye Bread (1 slice)', 'Sliced Cucumber & Dill', 'Hemp Seeds (10g)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Seared Yellowfin Tuna & Quinoa Bowl',
      baseCalories: 670,
      baseProteinG: 54,
      baseCarbsG: 68,
      baseFatG: 18,
      ingredients: ['Pan-Seared Tuna Steak (180g)', 'Steamed Quinoa (180g)', 'Avocado (50g)', 'Shredded Nori & Steamed Edamame (60g)', 'Sesame Ginger Glaze (10ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Greek Yogurt with Blueberries & Flax',
      baseCalories: 320,
      baseProteinG: 26,
      baseCarbsG: 28,
      baseFatG: 10,
      ingredients: ['Plain Greek Yogurt (180g)', 'Wild Blueberries (70g)', 'Ground Golden Flaxseed (15g)', 'Handful of Walnuts (15g)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Wild Atlantic Salmon with Roasted Sweet Potato',
      baseCalories: 690,
      baseProteinG: 46,
      baseCarbsG: 68,
      baseFatG: 22,
      ingredients: ['Atlantic Salmon Fillet (180g)', 'Roasted Sweet Potato (220g)', 'Asparagus Spears (150g)', 'Garlic Compound Olive Oil (8ml)'],
      timing: '07:30 PM',
    },
  ],

  paleo: [
    {
      type: 'breakfast',
      name: 'Pastured 3-Egg Scramble with Avocado & Berries',
      baseCalories: 510,
      baseProteinG: 34,
      baseCarbsG: 28,
      baseFatG: 29,
      ingredients: ['Whole Pastured Eggs (3 scrambled in coconut oil)', 'Hass Avocado (half)', 'Baby Spinach (60g)', 'Organic Blackberries (80g)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Grass-Fed Flank Steak & Roasted Root Vegetable Bowl',
      baseCalories: 690,
      baseProteinG: 56,
      baseCarbsG: 48,
      baseFatG: 28,
      ingredients: ['Grilled Grass-Fed Flank Steak (220g)', 'Roasted Carrots & Beets (180g)', 'Baby Kale Salad with Walnuts (25g)', 'Extra Virgin Olive Oil (15ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Biltong / Grass-Fed Beef Jerky with Almonds',
      baseCalories: 330,
      baseProteinG: 32,
      baseCarbsG: 8,
      baseFatG: 19,
      ingredients: ['Sugar-Free Beef Jerky / Biltong (60g)', 'Raw Sprouted Almonds (25g)', 'Small Green Apple'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Pan-Seared Wild Salmon with Roasted Butternut Squash',
      baseCalories: 680,
      baseProteinG: 46,
      baseCarbsG: 44,
      baseFatG: 28,
      ingredients: ['Wild Sockeye Salmon (200g)', 'Roasted Butternut Squash (220g)', 'Charred Asparagus Spears (150g)', 'Avocado Oil (10ml)'],
      timing: '07:30 PM',
    },
  ],

  keto: [
    {
      type: 'breakfast',
      name: 'Avocado & Smoked Bacon 3-Egg Omelet',
      baseCalories: 580,
      baseProteinG: 36,
      baseCarbsG: 6,
      baseFatG: 46,
      ingredients: ['Pastured Eggs (3)', 'Sugar-Free Smoked Bacon (2 slices)', 'Aged Cheddar Cheese (30g)', 'Hass Avocado (half)', 'Cooked in Ghee (10g)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Herb Butter Chicken Thigh Cobb Salad',
      baseCalories: 720,
      baseProteinG: 54,
      baseCarbsG: 8,
      baseFatG: 52,
      ingredients: ['Crispy Skin Chicken Thighs (220g)', 'Romaine & Baby Spinach (120g)', 'Hardboiled Egg (1)', 'Crumbled Blue Cheese (30g)', 'Extra Virgin Olive Oil Dressing (20ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Macadamia Nuts & Collagen Keto Fuel',
      baseCalories: 340,
      baseProteinG: 20,
      baseCarbsG: 4,
      baseFatG: 28,
      ingredients: ['Raw Macadamia Nuts (30g)', 'Hydrolyzed Collagen Peptides (20g in almond milk)', 'MCT Oil (5ml)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Butter-Basted Ribeye with Garlic Green Beans',
      baseCalories: 740,
      baseProteinG: 52,
      baseCarbsG: 7,
      baseFatG: 56,
      ingredients: ['Grass-Fed Ribeye Steak (220g)', 'Compound Garlic Herb Butter (15g)', 'Sauteed Green Beans (140g in olive oil)'],
      timing: '07:30 PM',
    },
  ],

  mediterranean: [
    {
      type: 'breakfast',
      name: 'Greek Yogurt with Crushed Walnuts, Figs & Chia',
      baseCalories: 510,
      baseProteinG: 38,
      baseCarbsG: 52,
      baseFatG: 16,
      ingredients: ['Authentic Greek Yogurt (220g)', 'Halved Fresh Figs (60g)', 'Crushed Walnuts (20g)', 'Chia Seeds (15g)', 'Drizzle of Raw Honey (1 tsp)'],
      timing: '08:00 AM',
    },
    {
      type: 'lunch',
      name: 'Lemon Herb Grilled Chicken Breast with Tabbouleh',
      baseCalories: 670,
      baseProteinG: 52,
      baseCarbsG: 64,
      baseFatG: 20,
      ingredients: ['Grilled Chicken Breast (200g)', 'Parsley Bulgur Tabbouleh (160g)', 'Kalamata Olives (30g)', 'Cucumber Tomato Relish', 'Extra Virgin Olive Oil (15ml)'],
      timing: '01:00 PM',
    },
    {
      type: 'snack',
      name: 'Hummus Plate with Boiled Egg & Carrots',
      baseCalories: 320,
      baseProteinG: 20,
      baseCarbsG: 28,
      baseFatG: 14,
      ingredients: ['Traditional Tahini Hummus (70g)', 'Hardboiled Pastured Egg (1)', 'Baby Carrots & Cucumber Spears (120g)', 'Handful of Raw Almonds (15g)'],
      timing: '04:30 PM',
    },
    {
      type: 'dinner',
      name: 'Herb-Crusted Wild Cod with Roasted Fingerling Potatoes',
      baseCalories: 680,
      baseProteinG: 48,
      baseCarbsG: 62,
      baseFatG: 22,
      ingredients: ['Atlantic Cod Fillet (220g)', 'Roasted Fingerling Potatoes (200g)', 'Steamed Broccolini (120g)', 'Cold-Pressed Olive Oil & Lemon Emulsion (12ml)'],
      timing: '07:30 PM',
    },
  ],
};

/**
 * Generates calibrated daily meals respecting the user's explicit dietary protocol
 * and scales calories/protein proportionally to match their calculated target.
 */
export function generateMealsForDiet(
  preference: DietaryPreference = 'omnivore',
  targetCalories: number = 2450,
  targetProtein: number = 165
): Meal[] {
  const templates = DIETARY_MEAL_TEMPLATES[preference] || DIETARY_MEAL_TEMPLATES.omnivore;
  const baseTotalCal = templates.reduce((sum, t) => sum + t.baseCalories, 0);
  const ratio = targetCalories > 0 && baseTotalCal > 0 ? targetCalories / baseTotalCal : 1;

  return templates.map((tmpl, idx) => {
    const scaledCal = Math.round(tmpl.baseCalories * ratio);
    const scaledProtein = Math.round(tmpl.baseProteinG * ratio);
    const scaledCarbs = Math.round(tmpl.baseCarbsG * ratio);
    const scaledFat = Math.round(tmpl.baseFatG * ratio);

    return {
      id: `m_${preference}_${idx + 1}`,
      type: tmpl.type,
      name: tmpl.name,
      calories: scaledCal,
      proteinG: scaledProtein,
      carbsG: scaledCarbs,
      fatG: scaledFat,
      ingredients: tmpl.ingredients,
      timing: tmpl.timing,
      completed: false,
    };
  });
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

/**
 * Derives protocol-aware macronutrient and hydration targets dynamically.
 * Correctly accounts for ketogenic carbohydrate restriction (<5% calories or <=30g)
 * and high healthy fat allocation without hardcoding static numbers.
 */
export function calculateProtocolMacros(
  preference: DietaryPreference = 'omnivore',
  weightKg: number = 75,
  goal: FitnessGoal = 'general_fitness',
  customCalories?: number
): MacroTargets {
  let cal = customCalories;
  if (!cal || cal <= 0) {
    if (goal === 'fat_loss') cal = Math.round(weightKg * 26);
    else if (goal === 'muscle_building') cal = Math.round(weightKg * 34);
    else if (goal === 'strength') cal = Math.round(weightKg * 32);
    else cal = Math.round(weightKg * 30);
  }

  // Preserve athletic protein target at 2.0g per kg bodyweight
  const proteinG = Math.round(weightKg * 2.0);
  const proteinCal = proteinG * 4;

  let carbsG = 0;
  let fatG = 0;

  if (preference === 'keto') {
    // Ketogenic architecture: ~5% calories allocated to carbohydrates (capped at 25-30g net carbs)
    carbsG = Math.min(30, Math.max(15, Math.round((cal * 0.05) / 4)));
    const remainingCal = Math.max(200, cal - (proteinCal + carbsG * 4));
    fatG = Math.round(remainingCal / 9);
  } else if (preference === 'paleo') {
    // Paleo architecture: moderate carbohydrate intake from unrefined root vegetables and fruit (~25% calories)
    carbsG = Math.round((cal * 0.25) / 4);
    const remainingCal = Math.max(200, cal - (proteinCal + carbsG * 4));
    fatG = Math.round(remainingCal / 9);
  } else {
    // Balanced athletic architecture: Omnivore, Mediterranean, Pescatarian, Vegetarian, Vegan (~25% fat, remainder carbs)
    fatG = Math.round((cal * 0.25) / 9);
    const carbCal = cal - (proteinCal + fatG * 9);
    carbsG = Math.max(80, Math.round(carbCal / 4));
  }

  const waterMl = Math.round(weightKg * 40);

  return {
    calories: cal,
    proteinG,
    carbsG,
    fatG,
    waterMl,
  };
}
