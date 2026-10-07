import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { Habit } from '../types/fitness';
import {
  Activity,
  CheckCircle2,
  Flame,
  Plus,
  Calendar,
  X,
  Sparkles,
} from 'lucide-react';

export const HabitsView: React.FC = () => {
  const { habits, toggleHabit, addHabit } = useFitness();
  const [showAddModal, setShowAddModal] = useState(false);

  // New habit form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Habit['category']>('recovery');
  const [targetValue, setTargetValue] = useState<number>(1);
  const [unit, setUnit] = useState('times');

  // Past 7 days dates array for grid
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit(title, category, Number(targetValue) || 1, unit || 'units');
    setTitle('');
    setShowAddModal(false);
  };

  const totalPossibleChecks = habits.length * 7;
  let totalCompletedChecks = 0;
  habits.forEach((h) => {
    past7Days.forEach((dateStr) => {
      if (h.weeklyHistory[dateStr]) totalCompletedChecks++;
    });
  });
  const adherenceRate = totalPossibleChecks > 0 ? Math.round((totalCompletedChecks / totalPossibleChecks) * 100) : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Behavioral Architecture</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">{adherenceRate}% 7-Day Adherence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Daily Consistency Anchors
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            Atomic routines that protect recovery, metabolic flexibility, and athletic adaptations. Consistent repetition compounds over mesocycles.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Routine Anchor</span>
        </button>
      </div>

      {/* Habits List with 7-Day Matrix */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-neutral-400 px-2">
          <span>Active Anchors ({habits.length})</span>
          <div className="hidden sm:flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-neutral-800" />
              <span>Rest / Missed</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-neutral-700/80 transition-all"
            >
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                    habit.completedToday
                      ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                      : 'border-neutral-700 bg-neutral-950 hover:border-emerald-500/70 text-neutral-400'
                  }`}
                >
                  {habit.completedToday && <CheckCircle2 className="w-4 h-4" />}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono uppercase text-emerald-400 tracking-wider">
                      {habit.category}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      Target: {habit.targetValue} {habit.unit}
                    </span>
                  </div>
                  <h3 className={`text-base font-bold text-white mt-0.5 ${habit.completedToday ? 'text-neutral-300' : ''}`}>
                    {habit.title}
                  </h3>
                </div>
              </div>

              {/* 7-Day History Grid & Streak */}
              <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-neutral-800">
                {/* Past 7 days blocks */}
                <div className="flex items-center gap-1.5">
                  {past7Days.map((dStr, idx) => {
                    const isChecked = Boolean(habit.weeklyHistory[dStr]);
                    const dayLabel = new Date(dStr).toLocaleDateString('en-US', { weekday: 'narrow' });

                    return (
                      <div key={dStr} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono transition-colors ${
                            isChecked
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-neutral-950 border border-neutral-800 text-neutral-600'
                          }`}
                          title={`${dStr}: ${isChecked ? 'Completed' : 'Not completed'}`}
                        >
                          {isChecked ? '✓' : ''}
                        </div>
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {dayLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Streak Badge */}
                <div className="text-right min-w-[70px]">
                  <div className="flex items-center justify-end gap-1">
                    <Flame className="w-4 h-4 text-emerald-400" />
                    <span className="text-base font-bold font-mono text-white tabular-nums">
                      {habit.streakDays}
                    </span>
                  </div>
                  <span className="text-[10px] text-neutral-500 block">day streak</span>
                </div>
              </div>
            </div>
          ))}

          {habits.length === 0 && (
            <div className="p-8 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-3">
              <Activity className="w-8 h-8 text-neutral-600 mx-auto" />
              <div className="text-sm font-semibold text-white">No habits created yet</div>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Build daily momentum by tracking key routines like 7+ hours sleep, hydration, and mobility.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm"
              >
                Add Your First Habit
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-md w-full space-y-4 text-neutral-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-lg font-bold text-white">New Consistency Anchor</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Routine Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 10m Post-Dinner Walk"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e: any) => setCategory(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none text-neutral-200"
                >
                  <option value="workout">Workout / Training</option>
                  <option value="hydration">Hydration</option>
                  <option value="sleep">Sleep &amp; Rest</option>
                  <option value="steps">Steps / NEAT</option>
                  <option value="nutrition">Nutrition</option>
                  <option value="stretching">Stretching &amp; Mobility</option>
                  <option value="recovery">Active Recovery</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Target Value</label>
                  <input
                    type="number"
                    value={targetValue}
                    onChange={(e) => setTargetValue(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. mins, steps, ml"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg shadow-sm"
                >
                  Create Anchor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
