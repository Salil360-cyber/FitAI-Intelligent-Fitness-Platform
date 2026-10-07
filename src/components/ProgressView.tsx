import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { getPhasePrescriptionRule } from '../utils/periodizationEngine';
import { ContextGuidanceTooltip } from './ContextGuidanceTooltip';
import {
  TrendingUp,
  Award,
  Calendar,
  Plus,
  Sparkles,
  Scale,
  Dumbbell,
  CheckCircle2,
  X,
} from 'lucide-react';

export const ProgressView: React.FC = () => {
  const {
    progressLogs,
    personalRecords,
    logWeight,
    addPersonalRecord,
    refreshAiInsights,
    aiInsights,
    user,
    workouts,
    periodizationProgram,
    fatigueReport,
    readinessReport,
    workoutLedger,
  } = useFitness();

  const [showLogWeightModal, setShowLogWeightModal] = useState(false);
  const [showAddPrModal, setShowAddPrModal] = useState(false);
  const [isRefreshingAi, setIsRefreshingAi] = useState(false);

  // Current periodization week & adherence
  const currentWeek =
    periodizationProgram.weeks.find((w) => w.weekNumber === periodizationProgram.currentWeekNumber) ||
    periodizationProgram.weeks[0];

  const currentRule = getPhasePrescriptionRule(
    currentWeek.phase,
    currentWeek.weekNumber,
    periodizationProgram.mesocycle.totalWeeks
  );

  const totalPlannedInMeso = periodizationProgram.weeks.reduce(
    (acc, w) => acc + w.plannedWorkouts.length,
    0
  );
  const totalCompletedInMeso = periodizationProgram.weeks.reduce(
    (acc, w) => acc + w.plannedWorkouts.filter((pw) => pw.status === 'completed').length,
    0
  );
  const mesocycleAdherencePct =
    totalPlannedInMeso > 0 ? Math.round((totalCompletedInMeso / totalPlannedInMeso) * 100) : 0;

  // Weight form
  const [newWeight, setNewWeight] = useState<number>(user.weightKg);
  const [weightNotes, setWeightNotes] = useState('');

  // PR form
  const [prExercise, setPrExercise] = useState('');
  const [prWeight, setPrWeight] = useState<number>(100);
  const [prReps, setPrReps] = useState<number>(5);
  const [prPrevious, setPrPrevious] = useState<number>(90);

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    logWeight(Number(newWeight), weightNotes);
    setShowLogWeightModal(false);
    setWeightNotes('');
  };

  const handleSavePr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prExercise.trim()) return;
    addPersonalRecord({
      exerciseName: prExercise,
      weightKg: Number(prWeight),
      reps: Number(prReps),
      previousRecordKg: prPrevious ? Number(prPrevious) : undefined,
    });
    setPrExercise('');
    setShowAddPrModal(false);
  };

  const handleRefreshInsights = async () => {
    setIsRefreshingAi(true);
    await refreshAiInsights();
    setIsRefreshingAi(false);
  };

  // SVG Chart Calculations for Weight Trend
  const minWeight = Math.min(...progressLogs.map((p) => p.weightKg), user.targetWeightKg) - 1;
  const maxWeight = Math.max(...progressLogs.map((p) => p.weightKg)) + 1;
  const chartHeight = 160;
  const chartWidth = 500;
  const points = progressLogs.map((p, idx) => {
    const x = (idx / Math.max(1, progressLogs.length - 1)) * (chartWidth - 60) + 30;
    const y =
      chartHeight -
      ((p.weightKg - minWeight) / Math.max(1, maxWeight - minWeight)) * (chartHeight - 40) -
      20;
    return { x, y, weight: p.weightKg, date: p.date };
  });

  const svgPath = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  // Total completed workouts
  const totalCompletedWorkouts = progressLogs.reduce((sum, p) => sum + p.workoutsCompleted, 0);

  // Weekly adherence metrics derived from authentic progress logs and athlete schedule
  const latestLog = progressLogs[progressLogs.length - 1];
  const weeklyWorkoutsCompleted = latestLog ? latestLog.workoutsCompleted : 0;
  const weeklyTarget = Math.max(1, user.daysAvailablePerWeek || 4);
  const weeklyAdherencePct = Math.min(100, Math.round((weeklyWorkoutsCompleted / weeklyTarget) * 100));

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Progressive Overload Telemetry</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400 tabular-nums">
              {progressLogs.length} Verified Log Entries
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Progress &amp; Athletic Performance
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            Objective body composition tracking, strength milestones, and periodized volume metrics derived strictly from your active logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefreshInsights}
            disabled={isRefreshingAi}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl transition-colors disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshingAi ? 'animate-spin' : ''}`} />
            <span>{isRefreshingAi ? 'Analyzing...' : 'Synthesize AI Insights'}</span>
          </button>
          <button
            onClick={() => setShowLogWeightModal(true)}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Log Weight</span>
          </button>
        </div>
      </div>

      {/* Periodized Mesocycle & Fatigue Telemetry Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-emerald-400 font-bold uppercase">
                {periodizationProgram.mesocycle.name}
              </span>
              <span className="text-neutral-600">·</span>
              <span className="text-neutral-400 font-medium">
                {periodizationProgram.mesocycle.totalWeeks}-Week Mesocycle
              </span>
            </div>
            <h2 className="text-base font-bold text-white mt-0.5">
              Week {periodizationProgram.currentWeekNumber} of {periodizationProgram.mesocycle.totalWeeks} · {currentWeek.phase.toUpperCase()} PHASE {currentWeek.isDeload ? '(DELOAD)' : ''}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <ContextGuidanceTooltip termId="readiness">
              <div className="px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="text-neutral-500 text-[10px] block uppercase">Readiness</span>
                <span className="text-emerald-400 font-bold">{readinessReport.score}/100 ({readinessReport.classification})</span>
              </div>
            </ContextGuidanceTooltip>
            <ContextGuidanceTooltip termId="fatigue">
              <div className="px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="text-neutral-500 text-[10px] block uppercase">Fatigue</span>
                <span className="text-neutral-300 font-bold capitalize">{fatigueReport.classification} ({fatigueReport.score}/100)</span>
              </div>
            </ContextGuidanceTooltip>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-1">
            <span className="text-neutral-500 text-[10px] block uppercase">Mesocycle Adherence</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-white tabular-nums">{mesocycleAdherencePct}%</span>
              <span className="text-neutral-400 text-xs">({totalCompletedInMeso}/{totalPlannedInMeso} sessions)</span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all"
                style={{ width: `${mesocycleAdherencePct}%` }}
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-1">
            <span className="text-neutral-500 text-[10px] block uppercase">Recent 7-Day Volume</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-white tabular-nums">
                {Math.round(fatigueReport.recentVolumeKg).toLocaleString()}
              </span>
              <span className="text-neutral-400 text-xs">kg total load</span>
            </div>
            <span className="text-[10px] text-neutral-500 font-mono block">
              Avg Session RPE: {fatigueReport.averageRecentRpe > 0 ? `${fatigueReport.averageRecentRpe.toFixed(1)}/5` : 'None logged'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-1">
            <span className="text-neutral-500 text-[10px] block uppercase">Phase Targets</span>
            <div className="text-xs text-neutral-300">
              Volume: <strong className="text-emerald-400">{currentRule.volumeMultiplier.toFixed(2)}x</strong> · Target RPE: <strong className="text-neutral-200">{currentWeek.targetRpeRange[0]}–{currentWeek.targetRpeRange[1]}</strong>
            </div>
            <span className="text-[10px] text-neutral-500 font-mono block truncate">
              {currentRule.notes}
            </span>
          </div>
        </div>
      </div>

      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <span className="text-xs text-neutral-400">Current Scale Weight</span>
          <div className="my-2">
            <span className="text-3xl font-bold font-mono text-white tabular-nums">
              {user.weightKg}
            </span>
            <span className="text-xs text-neutral-500 ml-1.5 font-mono">kg</span>
          </div>
          <span className="text-[11px] text-emerald-400 font-mono">
            Target: {user.targetWeightKg} kg ({(user.weightKg - user.targetWeightKg).toFixed(1)}kg delta)
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <span className="text-xs text-neutral-400">Cumulative Workouts</span>
          <div className="my-2">
            <span className="text-3xl font-bold font-mono text-white tabular-nums">
              {totalCompletedWorkouts}
            </span>
            <span className="text-xs text-neutral-500 ml-1.5">logged</span>
          </div>
          <span className="text-[11px] text-neutral-400">{weeklyAdherencePct}% adherence this week</span>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <span className="text-xs text-neutral-400">Personal Records (PRs)</span>
          <div className="my-2">
            <span className="text-3xl font-bold font-mono text-emerald-400 tabular-nums">
              {personalRecords.length}
            </span>
            <span className="text-xs text-neutral-500 ml-1.5">milestones</span>
          </div>
          <span className="text-[11px] text-neutral-400 font-mono">
            Latest: {personalRecords[0]?.exerciseName || 'None'}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between">
          <span className="text-xs text-neutral-400">Avg Sleep Duration</span>
          <div className="my-2">
            <span className="text-3xl font-bold font-mono text-white tabular-nums">
              {user.averageSleepHours}
            </span>
            <span className="text-xs text-neutral-500 ml-1.5 font-mono">hrs / night</span>
          </div>
          <span className={`text-[11px] ${user.averageSleepHours >= 7 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {user.averageSleepHours >= 7 ? 'Optimal recovery zone' : 'Recovery deficit'}
          </span>
        </div>
      </div>

      {/* Visualizations: Weight Trend & Weekly Adherence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weight Trajectory Chart */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Bodyweight Trajectory (kg)
              </h2>
              <span className="text-xs text-neutral-400">
                Weekly weigh-ins under consistent morning conditions
              </span>
            </div>
            <button
              onClick={() => setShowLogWeightModal(true)}
              className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Entry</span>
            </button>
          </div>

          {/* SVG Line Graph */}
          <div className="w-full overflow-x-auto py-2">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-44 overflow-visible"
            >
              {/* Subtle background grid lines */}
              <line x1="20" y1="30" x2={chartWidth - 20} y2="30" stroke="#262626" strokeDasharray="3 3" />
              <line x1="20" y1="80" x2={chartWidth - 20} y2="80" stroke="#262626" strokeDasharray="3 3" />
              <line x1="20" y1="130" x2={chartWidth - 20} y2="130" stroke="#262626" strokeDasharray="3 3" />

              {/* Trend Line */}
              <path
                d={svgPath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data points */}
              {points.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    className="fill-neutral-950 stroke-emerald-400 stroke-2 hover:r-6 transition-all"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className="fill-neutral-300 font-mono text-[10px] font-bold"
                  >
                    {pt.weight}
                  </text>
                  <text
                    x={pt.x}
                    y={chartHeight - 2}
                    textAnchor="middle"
                    className="fill-neutral-500 font-mono text-[9px]"
                  >
                    {pt.date.split('-').slice(1).join('/')}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Weekly Consistency Bar Representation */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Workout Consistency History
              </h2>
              <span className="text-xs text-neutral-400">Weekly session completion</span>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-semibold">
              {weeklyWorkoutsCompleted}/{weeklyTarget} target
            </span>
          </div>

          <div className="space-y-3.5 pt-2">
            {progressLogs.map((log) => {
              const pct = Math.min(100, Math.round((log.workoutsCompleted / user.daysAvailablePerWeek) * 100));

              return (
                <div key={log.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-neutral-300">
                      Week of {log.date}
                    </span>
                    <span className="font-mono text-neutral-400">
                      <strong className="text-white">{log.workoutsCompleted}</strong> / {user.daysAvailablePerWeek} sessions
                    </span>
                  </div>
                  <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personal Records Table */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Personal Records &amp; Max Strength</span>
            </h2>
            <span className="text-xs text-neutral-400">
              Verified top sets achieved during workouts
            </span>
          </div>

          <button
            onClick={() => setShowAddPrModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Add Personal Record</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400 font-semibold bg-neutral-950/60">
                <th className="py-3 px-4">EXERCISE</th>
                <th className="py-3 px-4">BEST LOAD</th>
                <th className="py-3 px-4">REPETITIONS</th>
                <th className="py-3 px-4">PREVIOUS RECORD</th>
                <th className="py-3 px-4 text-right">DATE LOGGED</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {personalRecords.map((pr) => (
                <tr key={pr.id} className="hover:bg-neutral-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {pr.exerciseName}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 tabular-nums">
                    {pr.weightKg} kg
                  </td>
                  <td className="py-3.5 px-4 font-mono text-neutral-300 tabular-nums">
                    {pr.reps} reps
                  </td>
                  <td className="py-3.5 px-4 font-mono text-neutral-500 tabular-nums">
                    {pr.previousRecordKg ? `${pr.previousRecordKg} kg` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-neutral-400 tabular-nums">
                    {pr.achievedDate}
                  </td>
                </tr>
              ))}

              {personalRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 text-xs">
                    No personal records logged yet. Complete your first workout or click "Add Personal Record" above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Weight Modal */}
      {showLogWeightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-sm w-full space-y-4 text-neutral-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-lg font-bold text-white">Log Current Weight</h3>
              <button
                onClick={() => setShowLogWeightModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Weight (in kilograms)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-base font-mono font-bold focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Context / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={weightNotes}
                  onChange={(e) => setWeightNotes(e.target.value)}
                  placeholder="e.g. Fasted morning weigh-in"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowLogWeightModal(false)}
                  className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg shadow-sm"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add PR Modal */}
      {showAddPrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-sm w-full space-y-4 text-neutral-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-lg font-bold text-white">Record New Strength PR</h3>
              <button
                onClick={() => setShowAddPrModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePr} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Exercise Name</label>
                <input
                  type="text"
                  required
                  value={prExercise}
                  onChange={(e) => setPrExercise(e.target.value)}
                  placeholder="e.g. Barbell Squat"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={prWeight}
                    onChange={(e) => setPrWeight(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Reps Completed</label>
                  <input
                    type="number"
                    required
                    value={prReps}
                    onChange={(e) => setPrReps(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Previous Record (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  value={prPrevious}
                  onChange={(e) => setPrPrevious(Number(e.target.value))}
                  placeholder="Optional"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowAddPrModal(false)}
                  className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg shadow-sm"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
