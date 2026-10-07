import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  Dumbbell,
  Sparkles,
  Flame,
  Droplets,
  CheckCircle2,
  TrendingUp,
  Clock,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Activity,
  Plus,
  RefreshCw,
  BookOpen,
  Info,
} from 'lucide-react';
import { ContextGuidanceTooltip } from './ContextGuidanceTooltip';

export const DashboardView: React.FC = () => {
  const {
    user,
    workouts,
    nutrition,
    habits,
    progressLogs,
    startWorkout,
    logWater,
    toggleHabit,
    toggleMealCompleted,
    setCurrentTab,
    adaptiveSuggestion,
    applyAdaptiveSuggestion,
    dismissAdaptiveSuggestion,
    aiInsights,
    periodizationProgram,
    fatigueReport,
    readinessReport,
  } = useFitness();

  const [waterCustomInput, setWaterCustomInput] = useState<string>('');
  const todayWorkout = workouts[0] || null;

  const currentWeek =
    periodizationProgram.weeks.find((w) => w.weekNumber === periodizationProgram.currentWeekNumber) ||
    periodizationProgram.weeks[0];
  const phaseLabel = currentWeek ? currentWeek.phase.replace('_', ' ').toUpperCase() : 'ACCUMULATION';

  // Calculate nutrition progress
  const consumedCalories = nutrition.meals
    .filter((m) => m.completed)
    .reduce((sum, m) => sum + m.calories, 0);
  const consumedProtein = nutrition.meals
    .filter((m) => m.completed)
    .reduce((sum, m) => sum + m.proteinG, 0);
  const calPercent = Math.min(100, Math.round((consumedCalories / nutrition.targetCalories) * 100));
  const waterPercent = Math.min(100, Math.round((nutrition.actualWaterMl / nutrition.targetWaterMl) * 100));

  // Habit metrics
  const completedHabitsCount = habits.filter((h) => h.completedToday).length;
  const habitPercent = Math.round((completedHabitsCount / habits.length) * 100) || 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Welcome & Orientation Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
            <span aria-hidden="true">·</span>
            <ContextGuidanceTooltip termId="periodization">
              <span className="font-mono text-emerald-400 font-semibold uppercase tracking-wider">
                WEEK {periodizationProgram.currentWeekNumber}/{periodizationProgram.mesocycle.totalWeeks}
              </span>
            </ContextGuidanceTooltip>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-neutral-300 font-medium">{phaseLabel}</span>
            <span aria-hidden="true">·</span>
            <ContextGuidanceTooltip termId="readiness">
              <span className="text-emerald-400 font-medium">Readiness {readinessReport.score}/100</span>
            </ContextGuidanceTooltip>
            <span aria-hidden="true">·</span>
            <ContextGuidanceTooltip termId="fatigue">
              <span className="text-neutral-400 uppercase">Fatigue: {fatigueReport.classification}</span>
            </ContextGuidanceTooltip>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            FITAI has calibrated today’s parameters. You have 1 primary training session and 4 daily consistency anchors scheduled.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentTab('help')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 rounded-xl transition-colors"
            title="Learn how to use FITAI"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>How to Use</span>
          </button>
          <button
            onClick={() => setCurrentTab('coach')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ask AI Coach</span>
          </button>
          {todayWorkout && todayWorkout.status !== 'completed' && (
            <button
              onClick={() => startWorkout(todayWorkout.id)}
              className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm shadow-emerald-500/20"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>{todayWorkout.status === 'in_progress' ? 'Continue Workout' : "Start Today's Workout"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Beginner Welcome & Action Orientation Strip */}
      <div className="p-4 rounded-2xl bg-neutral-900/70 border border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-300">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <Info className="w-3.5 h-3.5" />
          </div>
          <div>
            <strong className="text-white font-semibold">Your Next Recommended Action: </strong>
            {todayWorkout && todayWorkout.status !== 'completed' ? (
              <span>Start your {todayWorkout.estimatedDurationMinutes}-minute "{todayWorkout.title}" session. Tap the green button to log your sets.</span>
            ) : (
              <span>Session complete! Review your recovery metrics in Progress or consult AI Coach.</span>
            )}
          </div>
        </div>

        <button
          onClick={() => setCurrentTab('help')}
          className="text-emerald-400 hover:text-emerald-300 text-xs font-medium whitespace-nowrap flex items-center gap-1 self-start sm:self-auto hover:underline"
        >
          <span>New to FITAI? Read 2-min guide</span>
          <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Adaptive Intelligence Alert (if trigger exists) */}
      {adaptiveSuggestion && (
        <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900/90 border border-emerald-500/30 shadow-lg text-xs relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">Adaptive Recommendation Engine</span>
                <span className="text-[11px] text-emerald-400 font-mono">Live</span>
              </div>
              <p className="text-neutral-300 mt-0.5 leading-relaxed">
                {adaptiveSuggestion.recommendation}
              </p>
              <div className="text-[11px] text-neutral-500 mt-1">
                Trigger: {adaptiveSuggestion.reason}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
            <button
              onClick={dismissAdaptiveSuggestion}
              className="px-3 py-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              Dismiss
            </button>
            <button
              onClick={applyAdaptiveSuggestion}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold transition-colors shadow-sm"
            >
              {adaptiveSuggestion.actionLabel || 'Apply Adjustment'}
            </button>
          </div>
        </div>
      )}

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Workout status */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Today's Training</span>
            <Dumbbell className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-3">
            <div className="text-xl font-bold text-white tracking-tight truncate">
              {todayWorkout ? todayWorkout.title : 'Active Recovery'}
            </div>
            <div className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-neutral-500" />
              <span className="font-mono tabular-nums">{todayWorkout?.estimatedDurationMinutes || 30} mins</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 capitalize">{todayWorkout?.status || 'Scheduled'}</span>
            </div>
          </div>
          <button
            onClick={() => setCurrentTab('workouts')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            <span>View Plan Split</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Metric 2: Nutrition */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Caloric &amp; Fuel Target</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {consumedCalories}
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {nutrition.targetCalories} kcal
              </span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${calPercent}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 flex items-center justify-between">
            <span>Protein: <strong className="text-neutral-200 font-mono">{consumedProtein}g</strong> / {nutrition.targetProtein}g</span>
            <button
              onClick={() => setCurrentTab('nutrition')}
              className="text-emerald-400 font-semibold hover:underline"
            >
              Log
            </button>
          </div>
        </div>

        {/* Metric 3: Hydration */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Hydration Baseline</span>
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {(nutrition.actualWaterMl / 1000).toFixed(1)}
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {(nutrition.targetWaterMl / 1000).toFixed(1)} L
              </span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-sky-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${waterPercent}%` }}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => logWater(250)}
              className="flex-1 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-[11px] font-mono font-medium text-neutral-300 border border-neutral-700"
            >
              +250ml
            </button>
            <button
              onClick={() => logWater(500)}
              className="flex-1 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-[11px] font-mono font-medium text-neutral-300 border border-neutral-700"
            >
              +500ml
            </button>
          </div>
        </div>

        {/* Metric 4: Daily Habits */}
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Daily Routine Consistency</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white tabular-nums">
                {completedHabitsCount}
              </span>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                / {habits.length} Anchors
              </span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${habitPercent}%` }}
              />
            </div>
          </div>
          <button
            onClick={() => setCurrentTab('habits')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            <span>View All Habits</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 2-Column Section: Today's Action & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Today's Primary Workout Session Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Today's Prescribed Program
                </span>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {todayWorkout?.difficulty || 'Intermediate'}
                </span>
              </div>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                {todayWorkout?.exercises.length || 0} movements
              </span>
            </div>

            {todayWorkout ? (
              <div className="py-4 space-y-4">
                <div>
                  <h3 className="text-xl font-extrabold text-white tracking-tight">
                    {todayWorkout.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs text-neutral-400 mt-2">
                    <span className="text-neutral-300 font-medium">Muscles:</span>
                    {todayWorkout.targetMuscles.join(', ')}
                  </div>
                </div>

                {todayWorkout.notes && (
                  <p className="text-xs text-neutral-400 bg-neutral-950 p-3 rounded-xl border border-neutral-800 leading-relaxed">
                    {todayWorkout.notes}
                  </p>
                )}

                {todayWorkout.adaptationDetails && todayWorkout.adaptationDetails.length > 0 && (
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Adaptive Safeguards Active ({todayWorkout.adaptationDetails.length} Modifications)</span>
                    </div>
                    <p className="text-[11px] text-neutral-300">
                      {todayWorkout.adaptationDetails[0].trigger}: {todayWorkout.adaptationDetails[0].adaptedExerciseName} ({todayWorkout.adaptationDetails[0].adaptedSetsReps})
                    </p>
                  </div>
                )}

                {/* Exercise Preview List */}
                <div className="divide-y divide-neutral-800 border-t border-b border-neutral-800 py-1">
                  {todayWorkout.exercises.slice(0, 3).map((ex, i) => (
                    <div key={ex.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-neutral-200">
                          {i + 1}. {ex.name}
                        </span>
                        <span className="text-neutral-500 text-[11px] block">{ex.targetMuscle}</span>
                      </div>
                      <span className="font-mono text-neutral-400 text-xs">
                        {ex.sets.length} sets · {ex.sets[0]?.targetReps || 10} reps
                      </span>
                    </div>
                  ))}
                  {todayWorkout.exercises.length > 3 && (
                    <div className="py-2 text-[11px] text-neutral-500 italic text-center">
                      +{todayWorkout.exercises.length - 3} more movements in player
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="text-xs text-neutral-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Est. {todayWorkout.estimatedDurationMinutes} mins</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentTab('workouts')}
                      className="px-3.5 py-2 text-xs font-medium text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => startWorkout(todayWorkout.id)}
                      className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm"
                    >
                      <Dumbbell className="w-3.5 h-3.5" />
                      <span>{todayWorkout.status === 'in_progress' ? 'Continue Workout' : "Start Today's Workout"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-neutral-400">
                No workout scheduled for today. Active recovery is prioritized.
              </div>
            )}
          </div>

          {/* Today's Meals Quick Overview */}
          <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Today's Nutrition Schedule
              </h3>
              <button
                onClick={() => setCurrentTab('nutrition')}
                className="text-xs font-semibold text-emerald-400 hover:underline"
              >
                Full Meal Plan
              </button>
            </div>

            <div className="space-y-2.5">
              {nutrition.meals.map((meal) => (
                <div
                  key={meal.id}
                  onClick={() => toggleMealCompleted(meal.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    meal.completed
                      ? 'bg-neutral-950/40 border-neutral-800 text-neutral-400'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        meal.completed
                          ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                          : 'border-neutral-700 bg-neutral-900'
                      }`}
                    >
                      {meal.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className={`text-xs font-semibold ${meal.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                        {meal.name}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {meal.timing} · {meal.calories} kcal · {meal.proteinG}g protein
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-mono text-neutral-500 uppercase">
                    {meal.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Insights & Daily Habits */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Insights Card */}
          <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  AI Synthesis &amp; Insights
                </h3>
              </div>
              <span className="text-[11px] text-neutral-500">Adaptive</span>
            </div>

            <div className="space-y-3">
              {aiInsights.slice(0, 3).map((insight) => (
                <div
                  key={insight.id}
                  className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white tracking-tight">
                      {insight.title}
                    </span>
                    <span className="text-[10px] uppercase font-mono text-neutral-500">
                      {insight.category}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {insight.message}
                  </p>
                  {insight.actionableStep && (
                    <div className="pt-1 text-[11px] text-emerald-400 font-medium">
                      Action: {insight.actionableStep}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Habits Tracker */}
          <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Daily Consistency Anchors
              </h3>
              <button
                onClick={() => setCurrentTab('habits')}
                className="text-xs font-semibold text-emerald-400 hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2">
              {habits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    habit.completedToday
                      ? 'bg-neutral-950/40 border-neutral-800 text-neutral-400'
                      : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        habit.completedToday
                          ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                          : 'border-neutral-700 bg-neutral-900'
                      }`}
                    >
                      {habit.completedToday && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className={`text-xs font-semibold ${habit.completedToday ? 'text-neutral-400' : 'text-neutral-200'}`}>
                        {habit.title}
                      </div>
                      <div className="text-[11px] text-neutral-500 font-mono">
                        Target: {habit.targetValue} {habit.unit}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                      {habit.streakDays}d
                    </span>
                    <span className="text-[10px] text-neutral-500 block">streak</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
