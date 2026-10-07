import React, { useState, useEffect } from 'react';
import { useFitness } from '../context/FitnessContext';
import { Exercise, Workout } from '../types/fitness';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Check,
  ChevronRight,
  Flame,
  ShieldAlert,
  Clock,
  Dumbbell,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const ActiveWorkoutPlayer: React.FC = () => {
  const {
    activeWorkoutPlayerOpen,
    setActiveWorkoutPlayerOpen,
    activeWorkout,
    completeWorkout,
    updateExerciseSet,
    user,
  } = useFitness();

  const [activeExerciseIndex, setActiveExerciseIndex] = useState<number>(0);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState<number | null>(null);
  const [isResting, setIsResting] = useState<boolean>(false);
  const [feltIntensity, setFeltIntensity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [showFinishModal, setShowFinishModal] = useState<boolean>(false);
  const [isFinishing, setIsFinishing] = useState<boolean>(false);

  // Timer countdown
  useEffect(() => {
    let interval: any = null;
    if (isResting && restSecondsRemaining !== null && restSecondsRemaining > 0) {
      interval = setInterval(() => {
        setRestSecondsRemaining((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
      }, 1000);
    } else if (restSecondsRemaining === 0 && isResting) {
      setIsResting(false);
      setRestSecondsRemaining(null);
    }
    return () => clearInterval(interval);
  }, [isResting, restSecondsRemaining]);

  if (!activeWorkoutPlayerOpen || !activeWorkout) return null;

  const currentExercise = activeWorkout.exercises[activeExerciseIndex] || activeWorkout.exercises[0];
  const allExercisesCompleted = activeWorkout.exercises.every((ex) =>
    ex.sets.every((s) => s.completed)
  );

  const totalSessionVolume = activeWorkout.exercises.reduce((sum, ex) => {
    return (
      sum +
      ex.sets.reduce((setSum, s) => {
        const w = s.actualWeightKg ?? s.targetWeightKg ?? 0;
        const r = s.actualReps ?? s.targetReps ?? 0;
        return setSum + (s.completed ? w * r : 0);
      }, 0)
    );
  }, 0);

  const totalCompletedSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSets = activeWorkout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  const currentExerciseAdaptation = activeWorkout.adaptationDetails?.find(
    (d) =>
      d.adaptedExerciseName.toLowerCase() === currentExercise.name.toLowerCase() ||
      d.originalExerciseName.toLowerCase() === currentExercise.name.toLowerCase()
  );

  const startRestTimer = (seconds: number) => {
    setRestSecondsRemaining(seconds);
    setIsResting(true);
  };

  const handleToggleSet = (setNumber: number, currentCompleted: boolean) => {
    const nextCompleted = !currentCompleted;
    updateExerciseSet(activeWorkout.id, currentExercise.id, setNumber, {
      completed: nextCompleted,
    });

    if (nextCompleted) {
      // Trigger rest timer
      startRestTimer(currentExercise.restPeriodSeconds || 60);
    }
  };

  const handleUpdateSetData = (setNumber: number, field: 'actualReps' | 'actualWeightKg', val: number) => {
    updateExerciseSet(activeWorkout.id, currentExercise.id, setNumber, {
      [field]: val,
    });
  };

  const handleFinish = () => {
    if (isFinishing) return;
    setIsFinishing(true);
    completeWorkout(activeWorkout.id, feltIntensity);
    setShowFinishModal(false);
    setIsFinishing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-neutral-100">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="text-emerald-400 font-mono text-[11px] font-semibold">
                  Workout → Exercise {activeExerciseIndex + 1}/{activeWorkout.exercises.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeWorkout.dayOfWeek} Session</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeWorkout.estimatedDurationMinutes} mins</span>
                {Boolean(activeWorkout.adaptationDetails?.length) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      AI Adapted Session
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {activeWorkout.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFinishModal(true)}
              className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm"
            >
              Finish Workout
            </button>
            <button
              onClick={() => setActiveWorkoutPlayerOpen(false)}
              className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rest Timer Banner */}
        {isResting && restSecondsRemaining !== null && (
          <div className="bg-emerald-950/60 border-b border-emerald-500/30 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-300">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Resting between sets:</span>
              <span className="font-mono font-bold text-sm text-emerald-200 tabular-nums">
                {Math.floor(restSecondsRemaining / 60)}:
                {(restSecondsRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRestSecondsRemaining((prev) => (prev ? prev + 30 : 30))}
                className="px-2.5 py-1 rounded bg-neutral-900 border border-emerald-500/40 hover:bg-neutral-800 text-neutral-200"
              >
                +30s
              </button>
              <button
                onClick={() => {
                  setIsResting(false);
                  setRestSecondsRemaining(null);
                }}
                className="px-2.5 py-1 rounded bg-emerald-500 text-neutral-950 font-medium hover:bg-emerald-400"
              >
                Skip Rest
              </button>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Exercise Sidebar */}
          <div className="md:col-span-4 border-r border-neutral-800 bg-neutral-950/40 overflow-y-auto p-4 space-y-2">
            <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
              Exercises ({activeWorkout.exercises.length})
            </div>
            {activeWorkout.exercises.map((ex, idx) => {
              const isSelected = idx === activeExerciseIndex;
              const allSetsDone = ex.sets.every((s) => s.completed);
              const completedSetsCount = ex.sets.filter((s) => s.completed).length;

              return (
                <button
                  key={ex.id}
                  onClick={() => setActiveExerciseIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-neutral-800/80 border-emerald-500/50 shadow-sm'
                      : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-200 truncate">
                      {idx + 1}. {ex.name}
                    </span>
                    {allSetsDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <span className="text-[11px] font-mono text-neutral-400 tabular-nums">
                        {completedSetsCount}/{ex.sets.length}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-1 truncate">
                    {ex.targetMuscle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main Exercise Detail & Logging */}
          <div className="md:col-span-8 p-6 overflow-y-auto space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-emerald-400 font-medium">
                    Exercise {activeExerciseIndex + 1} of {activeWorkout.exercises.length}
                  </div>
                  <h3 className="text-xl font-bold text-white mt-0.5">
                    {currentExercise.name}
                  </h3>
                </div>
                <span className="text-xs font-mono text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-md border border-neutral-700">
                  {currentExercise.equipment}
                </span>
              </div>

              {currentExerciseAdaptation && (
                <div className="mt-3 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-neutral-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Adaptive Adjustment: {currentExerciseAdaptation.trigger}</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Original: {currentExerciseAdaptation.originalExerciseName}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    {currentExerciseAdaptation.reason}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] font-mono pt-1.5 border-t border-emerald-500/20 text-neutral-400 gap-1">
                    <span>
                      Prescribed: <strong className="text-emerald-300">{currentExerciseAdaptation.adaptedSetsReps}</strong>
                    </span>
                    <span className="text-emerald-400/90 text-[10px]">
                      Safeguard: {currentExerciseAdaptation.safetyCheck}
                    </span>
                  </div>
                </div>
              )}

              {currentExercise.safetyNotes && (
                <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>{currentExercise.safetyNotes}</span>
                </div>
              )}
            </div>

            {/* Set Tracking Table */}
            <div>
              <div className="text-xs font-semibold text-neutral-300 mb-2 flex items-center justify-between">
                <span>Working Sets</span>
                <span className="text-neutral-400 text-[11px] font-mono">
                  {currentExercise.sets.filter((s) => s.completed).length}/{currentExercise.sets.length} sets completed · Rest: {currentExercise.restPeriodSeconds}s
                </span>
              </div>

              {/* Beginner Helper Tip */}
              <div className="mb-3 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400 flex items-center justify-between">
                <span>💡 <strong>How to log:</strong> Enter the weight and reps you actually performed, then tap the checkmark when done.</span>
                <span className="text-emerald-400 font-mono text-[10px] hidden sm:inline">Automatic rest timer</span>
              </div>

              <div className="border border-neutral-800 rounded-xl overflow-hidden bg-neutral-950">
                <div className="grid grid-cols-12 text-[11px] font-semibold text-neutral-400 bg-neutral-900/80 px-4 py-2.5 border-b border-neutral-800">
                  <span className="col-span-2">SET</span>
                  <span className="col-span-3">TARGET</span>
                  <span className="col-span-3">WEIGHT (KG)</span>
                  <span className="col-span-2">REPS</span>
                  <span className="col-span-2 text-right">LOG</span>
                </div>

                <div className="divide-y divide-neutral-900">
                  {currentExercise.sets.map((set) => (
                    <div
                      key={set.setNumber}
                      className={`grid grid-cols-12 items-center px-4 py-3 text-xs transition-colors ${
                        set.completed ? 'bg-emerald-950/20' : 'hover:bg-neutral-900/30'
                      }`}
                    >
                      <span className="col-span-2 font-mono font-bold text-neutral-300">
                        {set.setNumber}
                      </span>
                      <span className="col-span-3 font-mono text-neutral-400">
                        {set.targetReps} reps {set.targetWeightKg ? `@ ${set.targetWeightKg}kg` : ''}
                      </span>
                      <div className="col-span-3 pr-2">
                        <input
                          type="number"
                          step="0.5"
                          defaultValue={set.actualWeightKg ?? set.targetWeightKg ?? 0}
                          onChange={(e) =>
                            handleUpdateSetData(set.setNumber, 'actualWeightKg', Number(e.target.value))
                          }
                          className="w-16 bg-neutral-900 border border-neutral-800 rounded px-2 py-1 font-mono text-center tabular-nums focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-2 pr-2">
                        <input
                          type="number"
                          defaultValue={set.actualReps ?? set.targetReps}
                          onChange={(e) =>
                            handleUpdateSetData(set.setNumber, 'actualReps', Number(e.target.value))
                          }
                          className="w-14 bg-neutral-900 border border-neutral-800 rounded px-2 py-1 font-mono text-center tabular-nums focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleSet(set.setNumber, set.completed)}
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors ${
                            set.completed
                              ? 'bg-emerald-500 text-neutral-950'
                              : 'border border-neutral-700 bg-neutral-900 hover:border-emerald-500/70 text-neutral-400'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Technique Instructions */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <span className="text-xs font-semibold text-neutral-300 block">Execution Cues</span>
              <ul className="space-y-1.5 text-xs text-neutral-400">
                {currentExercise.instructions.map((inst, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">·</span>
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
              <button
                type="button"
                disabled={activeExerciseIndex === 0}
                onClick={() => setActiveExerciseIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-neutral-800 transition-colors"
              >
                Previous Exercise
              </button>

              {activeExerciseIndex < activeWorkout.exercises.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveExerciseIndex((prev) => prev + 1)}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg transition-colors border border-neutral-700"
                >
                  Next Exercise
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFinishModal(true)}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm"
                >
                  Complete Workout
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Finish Confirmation & Intensity Modal */}
        {showFinishModal && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl max-w-md w-full text-center space-y-4 shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white">Log Workout Completion</h4>
              <p className="text-xs text-neutral-400">
                Rate your perceived exertion (RPE) to help FITAI automatically adapt next week's recovery parameters.
              </p>

              {/* Volume & Sets Telemetry */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-left">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-neutral-500 block">Total Volume</span>
                  <span className="text-base font-bold font-mono text-emerald-400 tabular-nums">
                    {totalSessionVolume.toLocaleString()} kg
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-neutral-500 block">Sets Completed</span>
                  <span className="text-base font-bold font-mono text-white tabular-nums">
                    {totalCompletedSets} / {totalSets}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <div className="text-xs font-semibold text-neutral-300 mb-2">Perceived Exertion (1 = Light, 5 = Max Effort)</div>
                <div className="flex justify-center gap-2">
                  {([1, 2, 3, 4, 5] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFeltIntensity(level)}
                      className={`w-10 h-10 rounded-xl font-bold font-mono text-sm border transition-all ${
                        feltIntensity === level
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 p-2 rounded-lg bg-neutral-950 border border-neutral-800/80 text-[11px] text-neutral-400 text-center">
                  {feltIntensity >= 4 && (
                    <span className="text-amber-300">
                      ⚡ High exertion selected. FITAI will schedule a recovery deload (-15% volume) for your next session.
                    </span>
                  )}
                  {feltIntensity === 3 && (
                    <span className="text-emerald-400">
                      🎯 Target exertion (RIR ~2). Progression parameters will be maintained.
                    </span>
                  )}
                  {feltIntensity <= 2 && (
                    <span className="text-sky-300">
                      🚀 Light exertion selected. FITAI will schedule progressive overload intensification for your next session.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowFinishModal(false)}
                  className="flex-1 py-2 text-xs font-medium text-neutral-400 hover:text-white border border-neutral-800 rounded-lg hover:bg-neutral-800"
                >
                  Return to Workout
                </button>
                <button
                  type="button"
                  disabled={isFinishing}
                  onClick={handleFinish}
                  className="flex-1 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg shadow-sm disabled:opacity-50 transition-opacity"
                >
                  {isFinishing ? 'Logging Session...' : 'Save & Log Progress'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
