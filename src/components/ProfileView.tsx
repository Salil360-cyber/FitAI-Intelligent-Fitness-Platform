import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  User,
  Shield,
  Dumbbell,
  Sparkles,
  RotateCcw,
  Target,
  Clock,
  Heart,
  Calendar,
  Utensils,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { user, updateUserProfile, setOnboardingOpen, resetToDefaults, logout, setCurrentTab } = useFitness();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [weightKg, setWeightKg] = useState(user.weightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(user.targetWeightKg);
  const [averageSleepHours, setAverageSleepHours] = useState(user.averageSleepHours);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name,
      weightKg: Number(weightKg),
      targetWeightKg: Number(targetWeightKg),
      averageSleepHours: Number(averageSleepHours),
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Verified Athlete Profile</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">ID: {user.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Personal Fitness Profile
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-xl">
            Structured biometrics and adaptation parameters governing your workout loading, caloric budgets, and AI recommendations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentTab('help')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 rounded-xl transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>How to Use</span>
          </button>
          <button
            onClick={() => setOnboardingOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Re-run Onboarding</span>
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm"
          >
            {isEditing ? 'Cancel Editing' : 'Edit Baseline'}
          </button>
        </div>
      </div>

      {/* Editing Form */}
      {isEditing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-neutral-900 border border-emerald-500/40 space-y-4">
          <h3 className="text-sm font-bold text-white">Update Bio-Metrics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Target Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Avg Sleep (Hours)</label>
              <input
                type="number"
                step="0.5"
                value={averageSleepHours}
                onChange={(e) => setAverageSleepHours(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Grid of Profile Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Physiology & Training */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
            <Target className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Training &amp; Physical Baseline
            </h3>
          </div>

          <div className="divide-y divide-neutral-800/80 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Primary Objective</span>
              <span className="font-semibold text-white capitalize">{user.goal.replace('_', ' ')}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Experience Tier</span>
              <span className="font-semibold text-emerald-400 capitalize">{user.experienceLevel}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Height / Current Weight</span>
              <span className="font-mono text-neutral-200">{user.heightCm} cm / {user.weightKg} kg</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Target Weight</span>
              <span className="font-mono text-neutral-200">{user.targetWeightKg} kg</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Weekly Frequency</span>
              <span className="font-semibold text-neutral-200">{user.daysAvailablePerWeek} sessions / week</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Preferred Session Duration</span>
              <span className="font-mono text-neutral-200">{user.preferredDurationMinutes} minutes</span>
            </div>
          </div>
        </div>

        {/* Card 2: Environment & Nutrition */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
            <Utensils className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Metabolic &amp; Lifestyle Parameters
            </h3>
          </div>

          <div className="divide-y divide-neutral-800/80 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Dietary Preference</span>
              <span className="font-semibold text-white capitalize">{user.dietaryPreference}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Caloric Target</span>
              <span className="font-mono text-neutral-200">{user.targetDailyCalories} kcal</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Protein Target</span>
              <span className="font-mono text-neutral-200">{user.targetProteinG} g</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Average Sleep Baseline</span>
              <span className="font-mono text-neutral-200">{user.averageSleepHours} hours / night</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Known Joint / Injury Flags</span>
              <span className="font-medium text-amber-300">
                {user.limitationsOrInjuries.join(', ') || 'None'}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-neutral-400">Workout Location</span>
              <span className="font-semibold text-neutral-200 capitalize">{user.workoutLocation}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment List */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Available Training Gear ({user.availableEquipment.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {user.availableEquipment.map((eq) => (
            <span
              key={eq}
              className="px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 font-mono"
            >
              {eq}
            </span>
          ))}
        </div>
      </div>

      {/* App Data Controls */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white">Reset Application Data</h4>
          <p className="text-xs text-neutral-400 mt-0.5">
            Reset all workouts, nutrition logs, and habit records to pristine seed state.
          </p>
        </div>

        {showResetConfirm ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-400">Are you sure?</span>
            <button
              onClick={() => {
                resetToDefaults();
                setShowResetConfirm(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-950 hover:bg-neutral-800 text-neutral-300 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
            <span>Reset to Defaults</span>
          </button>
        )}
      </div>
    </div>
  );
};
