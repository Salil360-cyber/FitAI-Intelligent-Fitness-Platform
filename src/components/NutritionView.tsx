import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { Meal } from '../types/fitness';
import {
  Flame,
  Droplets,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
  Apple,
  X,
} from 'lucide-react';

export const NutritionView: React.FC = () => {
  const { nutrition, logWater, toggleMealCompleted, addCustomMeal, user, updateUserProfile } = useFitness();
  const [showAddMealModal, setShowAddMealModal] = useState(false);

  // New meal form state
  const [mealName, setMealName] = useState('');
  const [mealType, setMealType] = useState<Meal['type']>('snack');
  const [mealCalories, setMealCalories] = useState<number>(350);
  const [mealProtein, setMealProtein] = useState<number>(25);
  const [mealCarbs, setMealCarbs] = useState<number>(30);
  const [mealFat, setMealFat] = useState<number>(10);
  const [mealIngredients, setMealIngredients] = useState<string>('');

  const completedMeals = nutrition.meals.filter((m) => m.completed);
  const totalCalories = completedMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = completedMeals.reduce((sum, m) => sum + m.proteinG, 0);
  const totalCarbs = completedMeals.reduce((sum, m) => sum + m.carbsG, 0);
  const totalFat = completedMeals.reduce((sum, m) => sum + m.fatG, 0);

  const calPct = Math.min(100, Math.round((totalCalories / nutrition.targetCalories) * 100));
  const proPct = Math.min(100, Math.round((totalProtein / nutrition.targetProtein) * 100));
  const carbPct = Math.min(100, Math.round((totalCarbs / nutrition.targetCarbs) * 100));
  const fatPct = Math.min(100, Math.round((totalFat / nutrition.targetFat) * 100));
  const waterPct = Math.min(100, Math.round((nutrition.actualWaterMl / nutrition.targetWaterMl) * 100));

  const handleSaveMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;

    addCustomMeal({
      type: mealType,
      name: mealName,
      calories: Number(mealCalories) || 0,
      proteinG: Number(mealProtein) || 0,
      carbsG: Number(mealCarbs) || 0,
      fatG: Number(mealFat) || 0,
      ingredients: mealIngredients
        ? mealIngredients.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Custom Whole Foods'],
      timing: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    setMealName('');
    setShowAddMealModal(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span className="capitalize">{user.dietaryPreference} Protocol</span>
            <span aria-hidden="true">·</span>
            <span>Target: {nutrition.targetCalories} kcal</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-medium">Protein Priority</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Nutrition &amp; Metabolic Fuel
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            Optimized meal timing, macronutrient distribution, and hydration calibrated to support your muscle building and recovery.
          </p>
        </div>

        <button
          onClick={() => setShowAddMealModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Custom Food</span>
        </button>
      </div>

      {/* Non-Medical Disclaimer Notice */}
      <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-400 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
        <span>
          <strong>General Guidance Notice:</strong> Nutrition calculations are baseline estimates designed for sports conditioning and wellness. They are not medical dietary prescriptions or clinical treatment. Individuals with metabolic conditions, renal issues, or eating disorders should consult a registered dietitian or physician.
        </span>
      </div>

      {/* Dietary Protocol Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800 text-xs">
        <div>
          <span className="font-semibold text-white block">Dietary Protocol Architecture</span>
          <span className="text-neutral-400">Meals calibrate automatically to your chosen nutrition philosophy.</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['omnivore', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'mediterranean'] as const).map((proto) => (
            <button
              key={proto}
              type="button"
              onClick={() => updateUserProfile({ dietaryPreference: proto })}
              className={`px-3 py-1.5 rounded-lg font-medium capitalize transition-all ${
                user.dietaryPreference === proto
                  ? 'bg-emerald-500 text-neutral-950 font-semibold shadow-sm'
                  : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>
      </div>

      {/* Macro Dashboard Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Calories */}
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="text-xs text-neutral-400 font-medium">Energy Intake</div>
          <div className="my-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {totalCalories}
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {nutrition.targetCalories}
              </span>
            </div>
            <div className="text-[11px] text-neutral-500">kcal total</div>
          </div>
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-400 h-full rounded-full" style={{ width: `${calPct}%` }} />
          </div>
        </div>

        {/* Protein */}
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="text-xs text-neutral-400 font-medium">Protein (Target 2.0g/kg)</div>
          <div className="my-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
                {totalProtein}g
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {nutrition.targetProtein}g
              </span>
            </div>
            <div className="text-[11px] text-neutral-500">{proPct}% completed</div>
          </div>
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${proPct}%` }} />
          </div>
        </div>

        {/* Carbs */}
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="text-xs text-neutral-400 font-medium">Carbohydrates</div>
          <div className="my-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {totalCarbs}g
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {nutrition.targetCarbs}g
              </span>
            </div>
            <div className="text-[11px] text-neutral-500">{carbPct}% completed</div>
          </div>
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-sky-400 h-full rounded-full" style={{ width: `${carbPct}%` }} />
          </div>
        </div>

        {/* Fats */}
        <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="text-xs text-neutral-400 font-medium">Essential Fats</div>
          <div className="my-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {totalFat}g
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {nutrition.targetFat}g
              </span>
            </div>
            <div className="text-[11px] text-neutral-500">{fatPct}% completed</div>
          </div>
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-violet-400 h-full rounded-full" style={{ width: `${fatPct}%` }} />
          </div>
        </div>

        {/* Hydration */}
        <div className="col-span-2 lg:col-span-1 p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="text-xs text-neutral-400 font-medium flex items-center justify-between">
            <span>Hydration</span>
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="my-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-sky-400 tabular-nums">
                {(nutrition.actualWaterMl / 1000).toFixed(1)}L
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {(nutrition.targetWaterMl / 1000).toFixed(1)}L
              </span>
            </div>
            <div className="text-[11px] text-neutral-500">{waterPct}% daily baseline</div>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => logWater(250)}
              className="flex-1 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-mono font-medium text-neutral-300"
            >
              +250ml
            </button>
            <button
              onClick={() => logWater(500)}
              className="flex-1 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-mono font-medium text-neutral-300"
            >
              +500ml
            </button>
          </div>
        </div>
      </div>

      {/* Planned Meals List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Daily Meal Breakdown ({nutrition.meals.length} Scheduled)
          </h2>
          <span className="text-xs text-neutral-400">Click checkmark to toggle consumed</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nutrition.meals.map((meal) => (
            <div
              key={meal.id}
              className={`p-5 rounded-2xl border transition-all ${
                meal.completed
                  ? 'bg-neutral-900/40 border-neutral-800/80 text-neutral-400'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-100 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleMealCompleted(meal.id)}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border mt-0.5 transition-colors ${
                      meal.completed
                        ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                        : 'border-neutral-700 bg-neutral-950 hover:border-emerald-500/70 text-neutral-400'
                    }`}
                  >
                    {meal.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
                        {meal.type}
                      </span>
                      <span className="text-[11px] text-neutral-500">· {meal.timing}</span>
                      {meal.completed && (
                        <span className="text-[10px] text-neutral-400 bg-neutral-800 px-1.5 py-0.5 rounded">
                          Logged at {meal.completedAt}
                        </span>
                      )}
                    </div>
                    <h3 className={`text-base font-bold mt-1 ${meal.completed ? 'line-through text-neutral-400' : 'text-white'}`}>
                      {meal.name}
                    </h3>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-bold font-mono text-white tabular-nums">
                    {meal.calories}
                  </span>
                  <span className="text-[11px] text-neutral-500 block">kcal</span>
                </div>
              </div>

              {/* Macros pills */}
              <div className="flex items-center gap-3 text-xs font-mono my-3 pt-2 border-t border-neutral-800/60 text-neutral-400">
                <span>P: <strong className="text-neutral-200">{meal.proteinG}g</strong></span>
                <span>C: <strong className="text-neutral-200">{meal.carbsG}g</strong></span>
                <span>F: <strong className="text-neutral-200">{meal.fatG}g</strong></span>
              </div>

              {/* Ingredients */}
              <div className="text-xs text-neutral-400">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block mb-1">
                  Components:
                </span>
                <p className="leading-relaxed">
                  {meal.ingredients.join(' · ')}
                </p>
              </div>
            </div>
          ))}

          {nutrition.meals.length === 0 && (
            <div className="col-span-full p-8 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-3">
              <Apple className="w-8 h-8 text-neutral-600 mx-auto" />
              <div className="text-sm font-semibold text-white">No meals logged today</div>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Log what you eat to keep your daily protein and calories balanced.
              </p>
              <button
                onClick={() => setShowAddMealModal(true)}
                className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm"
              >
                Log a Meal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Custom Meal Modal */}
      {showAddMealModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-lg w-full space-y-4 text-neutral-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-lg font-bold text-white">Log Custom Meal / Snack</h3>
              <button
                onClick={() => setShowAddMealModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMeal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Meal / Food Name</label>
                <input
                  type="text"
                  required
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  placeholder="e.g. Grass-fed Ribeye & Sweet Potato"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Category</label>
                  <select
                    value={mealType}
                    onChange={(e: any) => setMealType(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none text-neutral-200"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Calories (kcal)</label>
                  <input
                    type="number"
                    value={mealCalories}
                    onChange={(e) => setMealCalories(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Protein (g)</label>
                  <input
                    type="number"
                    value={mealProtein}
                    onChange={(e) => setMealProtein(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    value={mealCarbs}
                    onChange={(e) => setMealCarbs(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Fat (g)</label>
                  <input
                    type="number"
                    value={mealFat}
                    onChange={(e) => setMealFat(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Ingredients (comma separated)</label>
                <input
                  type="text"
                  value={mealIngredients}
                  onChange={(e) => setMealIngredients(e.target.value)}
                  placeholder="e.g. 200g ribeye, 150g baked potato, olive oil"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowAddMealModal(false)}
                  className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg shadow-sm"
                >
                  Save &amp; Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
