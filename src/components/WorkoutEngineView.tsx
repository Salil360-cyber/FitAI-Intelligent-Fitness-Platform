import React, { useState, useEffect } from 'react';
import { useFitness } from '../context/FitnessContext';
import { Workout, Exercise } from '../types/fitness';
import { getPhasePrescriptionRule } from '../utils/periodizationEngine';
import {
  Dumbbell,
  Play,
  Clock,
  Sparkles,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Filter,
  ArrowRight,
  Info,
} from 'lucide-react';
import { ContextGuidanceTooltip } from './ContextGuidanceTooltip';

export const WorkoutEngineView: React.FC = () => {
  const {
    workouts,
    startWorkout,
    adaptWorkout,
    user,
    periodizationProgram,
    advancePeriodizationWeek,
    setMesocycleDuration,
    fatigueReport,
    readinessReport,
  } = useFitness();

  const [selectedWeekNumber, setSelectedWeekNumber] = useState<number>(
    periodizationProgram.currentWeekNumber
  );

  useEffect(() => {
    setSelectedWeekNumber(periodizationProgram.currentWeekNumber);
  }, [periodizationProgram.currentWeekNumber]);

  const displayedWeek =
    periodizationProgram.weeks.find((w) => w.weekNumber === selectedWeekNumber) ||
    periodizationProgram.weeks[0];
  const displayedRule = getPhasePrescriptionRule(
    displayedWeek.phase,
    displayedWeek.weekNumber,
    periodizationProgram.mesocycle.totalWeeks
  );
  const displayedWorkouts = displayedWeek ? displayedWeek.plannedWorkouts : workouts;

  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string>(
    displayedWorkouts[0]?.id || ''
  );
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(null);
  const [isAdapting, setIsAdapting] = useState(false);
  const [adaptReason, setAdaptReason] = useState<string>('');
  const [showAdaptModal, setShowAdaptModal] = useState(false);

  const activeWorkout =
    displayedWorkouts.find((w) => w.id === selectedWorkoutId) || displayedWorkouts[0] || workouts[0];

  const handleRunAdaptation = async (reason: string) => {
    setIsAdapting(true);
    await adaptWorkout(activeWorkout.id, reason);
    setIsAdapting(false);
    setShowAdaptModal(false);
    setAdaptReason('');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Periodized Mesocycle</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{user.experienceLevel} Tier</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">{user.daysAvailablePerWeek} Days / Week</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Workout Architecture
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            Calibrated for progressive overload, joint longevity, and fatigue management. Each movement includes biomechanical instructions and safety limits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAdaptModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Adapt with AI</span>
          </button>
          <button
            onClick={() => startWorkout(activeWorkout.id)}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-colors shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start Workout Player</span>
          </button>
        </div>
      </div>

      {/* Mesocycle Week Selector & Phase Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-emerald-400 font-bold uppercase">
                {periodizationProgram.mesocycle.name}
              </span>
              <span className="text-neutral-600">·</span>
              <ContextGuidanceTooltip termId="periodization">
                <span className="text-neutral-400">
                  {periodizationProgram.mesocycle.totalWeeks}-Week Mesocycle
                </span>
              </ContextGuidanceTooltip>
              <span className="text-neutral-600">·</span>
              <ContextGuidanceTooltip termId="readiness">
                <span className="text-emerald-400 font-medium">Readiness: {readinessReport.score}/100</span>
              </ContextGuidanceTooltip>
              <span className="text-neutral-600">·</span>
              <ContextGuidanceTooltip termId="fatigue">
                <span className="text-neutral-300 font-medium capitalize">Fatigue: {fatigueReport.classification}</span>
              </ContextGuidanceTooltip>
            </div>
            <div className="text-sm font-bold text-white mt-1">
              Active: Week {periodizationProgram.currentWeekNumber} of {periodizationProgram.mesocycle.totalWeeks} ({displayedWeek.phase.toUpperCase()} PHASE)
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mesocycle Duration Switcher */}
            <div className="flex items-center bg-neutral-950 p-1 rounded-xl border border-neutral-800 text-xs">
              <span className="text-neutral-500 text-[10px] font-mono px-2 uppercase">Duration:</span>
              {([4, 6, 8] as const).map((duration) => {
                const isCurrentDuration = periodizationProgram.mesocycle.totalWeeks === duration;
                return (
                  <button
                    key={duration}
                    type="button"
                    onClick={() => {
                      if (periodizationProgram.mesocycle.totalWeeks !== duration) {
                        setMesocycleDuration(duration);
                        setSelectedWeekNumber(1);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-colors ${
                      isCurrentDuration
                        ? 'bg-emerald-500 text-neutral-950 shadow-sm'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {duration}W
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                const res = advancePeriodizationWeek(true);
                if (res) setSelectedWeekNumber(res.nextWeekNumber);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-xl transition-colors"
            >
              <span>Advance Week</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Phase Prescription Telemetry Banner for Selected Week */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 text-xs font-mono">
          <div>
            <span className="text-neutral-500 text-[10px] block uppercase">Target RPE Range</span>
            <span className="text-neutral-200 font-bold">
              {displayedWeek.targetRpeRange[0]}–{displayedWeek.targetRpeRange[1]} / 10
            </span>
          </div>
          <div>
            <span className="text-neutral-500 text-[10px] block uppercase">Volume Multiplier</span>
            <span className="text-emerald-400 font-bold">
              {displayedRule.volumeMultiplier.toFixed(2)}x
            </span>
          </div>
          <div>
            <span className="text-neutral-500 text-[10px] block uppercase">Intensity Factor</span>
            <span className="text-emerald-400 font-bold">
              {displayedRule.intensityMultiplier.toFixed(2)}x
            </span>
          </div>
          <div>
            <span className="text-neutral-500 text-[10px] block uppercase">Phase Type</span>
            <span className={`font-bold capitalize ${displayedWeek.isDeload ? 'text-amber-400' : 'text-neutral-200'}`}>
              {displayedWeek.phase} {displayedWeek.isDeload ? '(Deload)' : ''}
            </span>
          </div>
        </div>

        {/* Week Tabs */}
        <div className={`grid gap-2 ${periodizationProgram.weeks.length === 8 ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8' : periodizationProgram.weeks.length === 6 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {periodizationProgram.weeks.map((wk) => {
            const isSelected = wk.weekNumber === selectedWeekNumber;
            const isCurrent = wk.weekNumber === periodizationProgram.currentWeekNumber;
            const isDeload = wk.isDeload;

            return (
              <button
                key={wk.weekNumber}
                onClick={() => {
                  setSelectedWeekNumber(wk.weekNumber);
                  if (wk.plannedWorkouts.length > 0) {
                    setSelectedWorkoutId(wk.plannedWorkouts[0].id);
                  }
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-neutral-800 border-emerald-500/60 shadow-sm'
                    : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-mono font-bold ${isCurrent ? 'text-emerald-400' : 'text-neutral-300'}`}>
                    Week {wk.weekNumber}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded">
                      Active
                    </span>
                  )}
                  {!isCurrent && isDeload && (
                    <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">
                      Deload
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-neutral-400 capitalize mt-1 truncate">
                  {wk.phase}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Split Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {displayedWorkouts.map((wk) => {
          const isSelected = wk.id === activeWorkout.id;
          const isDone = wk.status === 'completed';

          return (
            <button
              key={wk.id}
              onClick={() => setSelectedWorkoutId(wk.id)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-neutral-900 border-emerald-500/60 shadow-md shadow-emerald-500/5'
                  : 'bg-neutral-900/40 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-emerald-400 uppercase tracking-wide">
                  {wk.dayOfWeek}
                </span>
                {isDone ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                    {wk.estimatedDurationMinutes}m
                  </span>
                )}
              </div>
              <div className="text-sm font-bold text-white mt-1 truncate">
                {wk.title}
              </div>
              <div className="text-xs text-neutral-400 mt-1 truncate">
                {wk.targetMuscles.join(', ')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Workout Deep Dive */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span className="font-mono text-emerald-400">{activeWorkout.difficulty.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{activeWorkout.equipment.join(', ')}</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              {activeWorkout.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">
              {activeWorkout.exercises.length} Prescribed Movements
            </span>
          </div>
        </div>

        {/* Coach / Safety Notes Banner */}
        {(activeWorkout.notes || activeWorkout.safetyNotes) && (
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {activeWorkout.notes && (
              <div>
                <span className="font-semibold text-neutral-300 block mb-1">
                  Tactical Focus:
                </span>
                <p className="text-neutral-400 leading-relaxed">
                  {activeWorkout.notes}
                </p>
              </div>
            )}
            {activeWorkout.safetyNotes && (
              <div>
                <span className="font-semibold text-amber-300 flex items-center gap-1.5 mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  Joint &amp; Movement Safeguard:
                </span>
                <p className="text-neutral-400 leading-relaxed">
                  {activeWorkout.safetyNotes}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Clinical Adaptation Audit Table (Visible when workout has been adapted) */}
        {Boolean(activeWorkout.adaptationDetails?.length) && (
          <div className="p-5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Active Clinical Adaptation Audit ({activeWorkout.adaptationDetails?.length} Adjustments)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-emerald-400/80">Deterministic Safeguards Active</span>
            </div>

            <div className="space-y-2.5">
              {activeWorkout.adaptationDetails?.map((detail, dIdx) => (
                <div
                  key={dIdx}
                  className="p-3.5 rounded-lg bg-neutral-950/80 border border-neutral-800 text-xs space-y-1.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="font-semibold text-emerald-400 font-mono">
                      ⚡ Trigger: {detail.trigger}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Reason: {detail.reason}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] py-1 bg-neutral-900/60 px-3 rounded border border-neutral-800/80">
                    <div>
                      <span className="text-neutral-500 block">Original Prescription:</span>
                      <span className="font-mono text-neutral-300 line-through">
                        {detail.originalExerciseName} ({detail.originalSetsReps})
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-400/80 block">Adapted Prescription:</span>
                      <span className="font-mono text-emerald-300 font-semibold">
                        {detail.adaptedExerciseName} ({detail.adaptedSetsReps})
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-neutral-300 flex items-start gap-1.5 pt-0.5">
                    <span className="text-emerald-400 font-semibold shrink-0">Safety Check:</span>
                    <span>{detail.safetyCheck}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exercise List */}
        <div className="space-y-3">
          {activeWorkout.exercises.map((exercise, index) => {
            const isExpanded = expandedExerciseId === exercise.id;
            const adaptation = activeWorkout.adaptationDetails?.find(
              (d) =>
                d.adaptedExerciseName.toLowerCase() === exercise.name.toLowerCase() ||
                d.originalExerciseName.toLowerCase() === exercise.name.toLowerCase()
            );

            return (
              <div
                key={exercise.id}
                className={`border rounded-xl overflow-hidden transition-colors ${
                  adaptation
                    ? 'border-emerald-500/40 bg-neutral-950'
                    : 'border-neutral-800 bg-neutral-950'
                }`}
              >
                <div
                  onClick={() => setExpandedExerciseId(isExpanded ? null : exercise.id)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-neutral-900/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-300 flex items-center justify-center text-xs font-mono font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">
                          {exercise.name}
                        </h4>
                        {adaptation && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <Sparkles className="w-2.5 h-2.5" />
                            Adapted
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-400 mt-0.5">
                        {exercise.targetMuscle} · <span className="text-neutral-500 font-mono">{exercise.equipment}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs font-mono font-semibold text-neutral-200 tabular-nums">
                        {exercise.sets.length} sets × {exercise.sets[0]?.targetReps || 10} reps
                      </span>
                      <span className="text-[11px] text-neutral-500 font-mono block">
                        {exercise.restPeriodSeconds}s rest
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-neutral-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-neutral-800/80 bg-neutral-900/20 space-y-4">
                    {/* Working Sets Breakdown */}
                    <div>
                      <span className="text-xs font-semibold text-neutral-300 block mb-2">
                        Prescribed Sets &amp; Loads
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {exercise.sets.map((s) => (
                          <div
                            key={s.setNumber}
                            className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs flex justify-between items-center"
                          >
                            <span className="font-mono text-neutral-400">Set {s.setNumber}</span>
                            <span className="font-mono font-bold text-neutral-200">
                              {s.targetReps} reps {s.targetWeightKg ? `@ ${s.targetWeightKg}kg` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Step-by-Step Instructions */}
                    <div>
                      <span className="text-xs font-semibold text-neutral-300 block mb-1.5">
                        Biomechanical Execution Cues
                      </span>
                      <ul className="space-y-1 text-xs text-neutral-400">
                        {exercise.instructions.map((inst, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold">·</span>
                            <span>{inst}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {adaptation && (
                      <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-neutral-200 space-y-1">
                        <div className="flex items-center justify-between text-emerald-400 font-semibold">
                          <span className="flex items-center gap-1.5 font-mono">
                            <Sparkles className="w-3.5 h-3.5" />
                            Clinical Modification: {adaptation.trigger}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            Replaced: {adaptation.originalExerciseName} ({adaptation.originalSetsReps})
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-300 leading-relaxed">
                          {adaptation.reason}
                        </p>
                        <div className="text-[11px] text-emerald-300/90 pt-1 border-t border-emerald-500/20 font-mono">
                          Safeguard: {adaptation.safetyCheck}
                        </div>
                      </div>
                    )}

                    {exercise.safetyNotes && (
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{exercise.safetyNotes}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Adaptation Modal */}
      {showAdaptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-lg w-full space-y-4 text-neutral-100 shadow-2xl">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Adaptive Workout Intelligence</span>
            </div>
            <h3 className="text-lg font-bold text-white">
              Adapt {activeWorkout.title}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Tell FITAI what you need to adjust (e.g. low energy, shoulder stiffness, limited time, or missing barbell equipment).
            </p>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-neutral-300">Quick Adjustments</label>
              <div className="flex flex-wrap gap-2">
                {[
                  'Feeling tired / low recovery',
                  'Intensify session (RPE 1-2 / Progressive Overload)',
                  'Missed last workout (Express 25-min)',
                  'Left shoulder irritation',
                  'Only have 25 minutes',
                  'No barbells available (dumbbells only)',
                  'Lower back soreness',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleRunAdaptation(preset)}
                    className="px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-neutral-300 hover:border-emerald-500 hover:text-emerald-300 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Custom reason or constraint
              </label>
              <textarea
                rows={2}
                value={adaptReason}
                onChange={(e) => setAdaptReason(e.target.value)}
                placeholder="e.g. Traveling and only have resistance bands in the hotel room..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setShowAdaptModal(false)}
                className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!adaptReason.trim() || isAdapting}
                onClick={() => handleRunAdaptation(adaptReason)}
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors disabled:opacity-40"
              >
                {isAdapting ? 'Recalculating Plan...' : 'Regenerate Session'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
