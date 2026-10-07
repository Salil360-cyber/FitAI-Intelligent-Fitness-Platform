import { WorkoutLedgerEntry, UserProfile, DailyNutrition } from '../types/fitness';
import {
  PeriodizationProgram,
  WeekTransitionResult,
  OverloadDirective,
} from '../types/periodization';
import { calculateAthleteFatigue, calculateAthleteReadiness } from './fatigueEngine';
import { evaluateWorkoutOverload, applyOverloadDirectives } from './overloadEngine';
import { createPeriodizationProgram } from './periodizationEngine';
import { formatDateKey } from './habitMath';

export interface WeekTransitionEvaluationOptions {
  program: PeriodizationProgram;
  ledger: WorkoutLedgerEntry[];
  userProfile?: Partial<UserProfile>;
  dailyNutrition?: Partial<DailyNutrition>;
  forceAdvance?: boolean;
  todayDateStr?: string; // YYYY-MM-DD
}

/**
 * Checks whether the current week is ready to advance.
 * Ready if:
 * 1. All planned sessions in the active week are completed, OR
 * 2. forceAdvance is true (e.g. user manually advances or 7+ calendar days elapsed).
 */
export function canAdvanceWeek(
  program: PeriodizationProgram,
  forceAdvance = false
): { ready: boolean; completedCount: number; plannedCount: number; allDone: boolean } {
  const currentWeek = program.weeks.find((w) => w.weekNumber === program.currentWeekNumber);
  if (!currentWeek) {
    return { ready: false, completedCount: 0, plannedCount: 0, allDone: false };
  }

  const planned = currentWeek.plannedWorkouts || [];
  const completed = planned.filter((w) => w.status === 'completed');
  const allDone = planned.length > 0 && completed.length >= planned.length;

  return {
    ready: allDone || forceAdvance,
    completedCount: completed.length,
    plannedCount: planned.length,
    allDone,
  };
}

/**
 * Pure deterministic state machine governing microcycle and mesocycle week transitions.
 */
export function executeWeekTransition(
  options: WeekTransitionEvaluationOptions
): WeekTransitionResult {
  const {
    program,
    ledger,
    userProfile,
    dailyNutrition,
    forceAdvance = false,
    todayDateStr = formatDateKey(),
  } = options;

  const currentWeekIdx = program.weeks.findIndex((w) => w.weekNumber === program.currentWeekNumber);
  const currentWeek = program.weeks[currentWeekIdx] || program.weeks[0];

  // 1. Fatigue & Readiness Evaluation
  const fatigueReport = calculateAthleteFatigue(ledger, userProfile, new Date());
  const readinessReport = calculateAthleteReadiness(
    userProfile,
    dailyNutrition,
    fatigueReport.averageRecentRpe
  );

  // 2. Precondition Guard: Check if week is allowed to advance
  const readinessCheck = canAdvanceWeek(program, forceAdvance);
  if (!readinessCheck.ready) {
    return {
      nextWeekNumber: program.currentWeekNumber,
      isMesocycleComplete: false,
      isDeloadStarting: false,
      isDetrainingReset: false,
      transitionReason: `Week ${program.currentWeekNumber} cannot advance: ${readinessCheck.completedCount}/${readinessCheck.plannedCount} sessions completed.`,
      overloadDirectives: [],
      fatigueReport,
      readinessReport,
      updatedProgram: program,
    };
  }

  // 3. Inactivity / Detraining Check
  let isDetrainingReset = false;
  if (ledger.length > 0) {
    const latestEntry = ledger[ledger.length - 1];
    const latestDate = latestEntry.completedAt
      ? new Date(latestEntry.completedAt).getTime()
      : new Date(latestEntry.date).getTime();
    const daysSinceLastWorkout = (Date.now() - latestDate) / (1000 * 60 * 60 * 24);

    if (daysSinceLastWorkout > 14) {
      isDetrainingReset = true;
    }
  }

  // 4. Audit current week completed vs missed sessions
  const updatedCurrentWorkouts = currentWeek.plannedWorkouts.map((w) => {
    if (w.status !== 'completed') {
      return { ...w, status: 'skipped' as const };
    }
    return w;
  });

  const updatedCurrentWeek = {
    ...currentWeek,
    status: 'completed' as const,
    completedDate: todayDateStr,
    plannedWorkouts: updatedCurrentWorkouts,
  };

  // 4. Check Mesocycle Boundary
  const isFinalWeek = program.currentWeekNumber >= program.mesocycle.totalWeeks;

  if (isFinalWeek) {
    // Mesocycle is complete! Archive and restart with progressive baseline
    const newMesocycleProgram = createPeriodizationProgram(
      userProfile,
      program.mesocycle.totalWeeks,
      program.weeks[0].plannedWorkouts.map((w) => ({
        ...w,
        status: 'scheduled',
        completedAt: undefined,
        totalVolumeKg: undefined,
      }))
    );

    return {
      nextWeekNumber: 1,
      isMesocycleComplete: true,
      isDeloadStarting: false,
      isDetrainingReset,
      transitionReason: `Mesocycle complete (${program.mesocycle.totalWeeks} weeks completed). New mesocycle baseline established.`,
      overloadDirectives: [],
      fatigueReport,
      readinessReport,
      updatedProgram: newMesocycleProgram,
    };
  }

  // 5. Normal Next Week Transition
  const nextWeekNumber = program.currentWeekNumber + 1;
  const nextWeekIdx = program.weeks.findIndex((w) => w.weekNumber === nextWeekNumber);
  const rawNextWeek = program.weeks[nextWeekIdx];

  const isDeloadStarting = rawNextWeek?.isDeload ?? false;

  // 6. Progressive Overload Directives for Next Week
  // Deload precedence hierarchy:
  // 1. Clinical safety (handled upstream)
  // 2. Critical fatigue / recovery
  // 3. Detraining reset
  // 4. Scheduled deload
  // 5. Normal progressive overload
  let allOverloadDirectives: OverloadDirective[] = [];

  const updatedNextWorkouts = rawNextWeek.plannedWorkouts.map((wk) => {
    if (isDeloadStarting || isDetrainingReset) {
      return wk;
    }

    const directives = evaluateWorkoutOverload(
      wk.exercises,
      ledger,
      fatigueReport.classification,
      readinessReport.classification,
      isDeloadStarting
    );
    allOverloadDirectives.push(...directives);

    const progressedExercises = applyOverloadDirectives(wk.exercises, directives);
    return {
      ...wk,
      exercises: progressedExercises,
      status: 'scheduled' as const,
    };
  });

  const updatedNextWeek = {
    ...rawNextWeek,
    status: 'active' as const,
    startDate: todayDateStr,
    plannedWorkouts: updatedNextWorkouts,
  };

  const updatedWeeks = program.weeks.map((w, idx) => {
    if (idx === currentWeekIdx) return updatedCurrentWeek;
    if (idx === nextWeekIdx) return updatedNextWeek;
    return w;
  });

  const transitionReason = isDetrainingReset
    ? `Detraining reset triggered due to >14 days gap. Progressive overload paused to protect athlete.`
    : isDeloadStarting
    ? `Scheduled recovery deload activated for Week ${nextWeekNumber}. Volume reduced by 40%.`
    : `Week ${currentWeek.weekNumber} completed. Advanced to Week ${nextWeekNumber} (${rawNextWeek.phase} phase).`;

  const updatedProgram: PeriodizationProgram = {
    ...program,
    weeks: updatedWeeks,
    currentWeekNumber: nextWeekNumber,
    currentWorkoutId: updatedNextWorkouts[0]?.id || '',
    updatedAt: new Date().toISOString(),
  };

  return {
    nextWeekNumber,
    isMesocycleComplete: false,
    isDeloadStarting,
    isDetrainingReset,
    transitionReason,
    overloadDirectives: allOverloadDirectives,
    fatigueReport,
    readinessReport,
    updatedProgram,
  };
}
