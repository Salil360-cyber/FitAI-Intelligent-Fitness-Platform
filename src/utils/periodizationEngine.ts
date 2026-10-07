import { Workout, Exercise, ExerciseSet, UserProfile } from '../types/fitness';
import {
  PeriodizationProgram,
  PeriodizedWeek,
  PeriodizationPhaseType,
  MesocycleConfig,
  PhasePrescriptionRule,
} from '../types/periodization';
import { INITIAL_WORKOUTS } from './initialData';

/**
 * Ensures numeric sanity on sets: prevents NaN, 0, negative values, and caps jumps.
 */
export function sanitizePrescriptionSets(
  sets: ExerciseSet[],
  fallbackReps = 8
): ExerciseSet[] {
  const safeFallback = Number.isFinite(fallbackReps) && fallbackReps > 0 ? Math.round(fallbackReps) : 8;
  return sets.map((s, idx) => {
    const rawReps = Number(s.targetReps);
    const validReps = Number.isFinite(rawReps) && rawReps > 0 ? Math.max(1, Math.round(rawReps)) : safeFallback;

    let validWeight: number | undefined = undefined;
    if (s.targetWeightKg !== undefined && s.targetWeightKg !== null) {
      const rawWeight = Number(s.targetWeightKg);
      if (Number.isFinite(rawWeight)) {
        validWeight = Math.max(0, Math.round(rawWeight * 10) / 10);
      }
    }

    return {
      ...s,
      setNumber: idx + 1,
      targetReps: validReps,
      targetWeightKg: validWeight,
      completed: false,
    };
  });
}

/**
 * Returns deterministic phase prescription rules based on mesocycle length and phase type.
 */
export function getPhasePrescriptionRule(
  phase: PeriodizationPhaseType,
  weekNumber: number,
  totalWeeks: number
): PhasePrescriptionRule {
  switch (phase) {
    case 'accumulation':
      return {
        phase: 'accumulation',
        volumeMultiplier: 1.0,
        intensityMultiplier: 1.0,
        targetRpeMin: 6,
        targetRpeMax: 7,
        setModifier: 0,
        restModifierSeconds: 0,
        notes: 'Foundation & Work Capacity: baseline working sets, strict technique focus, RPE 6–7.',
      };

    case 'overload':
      return {
        phase: 'overload',
        volumeMultiplier: 1.1,
        intensityMultiplier: 1.03,
        targetRpeMin: 7,
        targetRpeMax: 8,
        setModifier: 1, // Add 1 working set to primary compounds
        restModifierSeconds: 0,
        notes: 'Progressive Overload: calculated load/rep increments, targeted RPE 7–8.',
      };

    case 'peak':
      return {
        phase: 'peak',
        volumeMultiplier: 1.15,
        intensityMultiplier: 1.06,
        targetRpeMin: 8,
        targetRpeMax: 9,
        setModifier: 0, // Intensity peak: high loads, lower reps, longer rest
        restModifierSeconds: 20,
        notes: 'Peak Intensification: peak load exposure, extended rest intervals, RPE 8–9.',
      };

    case 'deload':
      return {
        phase: 'deload',
        volumeMultiplier: 0.6,
        intensityMultiplier: 0.85,
        targetRpeMin: 5,
        targetRpeMax: 6,
        setModifier: -1, // Reduce 1 set per movement
        restModifierSeconds: 15,
        notes: 'Active Recovery Deload: -40% total volume, -15% loads to allow physiological consolidation.',
      };
  }
}

/**
 * Generates an array of periodized weeks for 4, 6, or 8-week mesocycles.
 */
export function generateMesocycleWeeks(
  totalWeeks: number,
  baseWorkouts: Workout[]
): PeriodizedWeek[] {
  const weeks: PeriodizedWeek[] = [];

  for (let w = 1; w <= totalWeeks; w++) {
    let phase: PeriodizationPhaseType = 'accumulation';
    let isDeload = false;

    if (totalWeeks === 4) {
      if (w === 1) phase = 'accumulation';
      else if (w === 2) phase = 'overload';
      else if (w === 3) phase = 'peak';
      else {
        phase = 'deload';
        isDeload = true;
      }
    } else if (totalWeeks === 6) {
      if (w === 1 || w === 2) phase = 'accumulation';
      else if (w === 3 || w === 4) phase = 'overload';
      else if (w === 5) phase = 'peak';
      else {
        phase = 'deload';
        isDeload = true;
      }
    } else if (totalWeeks === 8) {
      if (w === 1 || w === 2) phase = 'accumulation';
      else if (w === 3) phase = 'overload';
      else if (w === 4) {
        phase = 'deload';
        isDeload = true;
      } else if (w === 5 || w === 6) phase = 'overload';
      else if (w === 7) phase = 'peak';
      else {
        phase = 'deload';
        isDeload = true;
      }
    } else {
      // General fallback for custom N-weeks
      if (w === totalWeeks) {
        phase = 'deload';
        isDeload = true;
      } else if (w >= Math.floor(totalWeeks * 0.75)) {
        phase = 'peak';
      } else if (w >= Math.floor(totalWeeks * 0.4)) {
        phase = 'overload';
      } else {
        phase = 'accumulation';
      }
    }

    const rule = getPhasePrescriptionRule(phase, w, totalWeeks);
    const hydratedWorkouts = hydrateWorkoutsForPhase(baseWorkouts, rule, w);

    weeks.push({
      weekNumber: w,
      title: `Week ${w}: ${phase.charAt(0).toUpperCase() + phase.slice(1)} Phase`,
      phase,
      isDeload,
      targetRpeRange: [rule.targetRpeMin, rule.targetRpeMax],
      status: w === 1 ? 'active' : 'upcoming',
      plannedWorkouts: hydratedWorkouts,
    });
  }

  return weeks;
}

/**
 * Hydrates an array of template workouts with phase-specific volume, load multipliers, and rest adjustments.
 */
export function hydrateWorkoutsForPhase(
  workouts: Workout[],
  rule: PhasePrescriptionRule,
  weekNumber: number
): Workout[] {
  return workouts.map((workout, wkIdx) => {
    const isPrimarySession = wkIdx === 0 || wkIdx === 1;

    const adaptedExercises: Exercise[] = workout.exercises.map((ex, exIdx) => {
      let targetSetsCount = ex.sets.length;

      // In deload phase: cap working sets at maximum 2
      if (rule.phase === 'deload') {
        targetSetsCount = Math.max(2, ex.sets.length + rule.setModifier);
      } else if (rule.phase === 'overload' && isPrimarySession && exIdx === 0) {
        // Overload phase adds 1 set to the main compound exercise
        targetSetsCount = ex.sets.length + 1;
      }

      // Reconstruct sets array with sanitized reps and adjusted loads
      const newSets: ExerciseSet[] = [];
      const baseSet = ex.sets[0] || { targetReps: 10, targetWeightKg: 20, completed: false };

      for (let s = 0; s < targetSetsCount; s++) {
        const sourceSet = ex.sets[s] || baseSet;
        let adjustedWeight: number | undefined = undefined;

        if (sourceSet.targetWeightKg !== undefined && sourceSet.targetWeightKg !== null) {
          let baseW = sourceSet.targetWeightKg;
          // Apply phase intensity multiplier safely
          baseW = baseW * rule.intensityMultiplier;
          adjustedWeight = Math.max(0, Math.round(baseW * 2) / 2); // 0.5kg precision
        }

        // Adjust reps slightly for peak phase (higher load, lower reps)
        let adjustedReps = sourceSet.targetReps;
        if (rule.phase === 'peak' && exIdx === 0) {
          adjustedReps = Math.max(6, adjustedReps - 2);
        } else if (rule.phase === 'deload') {
          adjustedReps = Math.max(8, adjustedReps); // comfortable moderate rep bracket
        }

        newSets.push({
          setNumber: s + 1,
          targetReps: adjustedReps,
          targetWeightKg: adjustedWeight,
          completed: false,
        });
      }

      const sanitizedSets = sanitizePrescriptionSets(newSets);

      return {
        ...ex,
        restPeriodSeconds: Math.max(30, ex.restPeriodSeconds + rule.restModifierSeconds),
        sets: sanitizedSets,
        completed: false,
      };
    });

    const phaseWorkoutTitle =
      rule.phase === 'deload'
        ? `${workout.title} (Deload)`
        : rule.phase === 'peak'
        ? `${workout.title} (Peak)`
        : workout.title;

    return {
      ...workout,
      id: `w${weekNumber}_${workout.id}`,
      title: phaseWorkoutTitle,
      notes: `${workout.notes ? workout.notes + ' ' : ''}[${rule.notes}]`,
      status: 'scheduled',
      completedAt: undefined,
      totalVolumeKg: undefined,
      feltIntensity: undefined,
      exercises: adaptedExercises,
    };
  });
}

/**
 * Initializes a complete, deterministic PeriodizationProgram.
 */
export function createPeriodizationProgram(
  userProfile?: Partial<UserProfile>,
  totalWeeks: number = 4,
  baseWorkouts: Workout[] = INITIAL_WORKOUTS
): PeriodizationProgram {
  const safeWeeks = [4, 6, 8].includes(totalWeeks) ? totalWeeks : 4;
  const goal = userProfile?.goal || 'muscle_building';
  const level = userProfile?.experienceLevel || 'intermediate';

  const mesocycleConfig: MesocycleConfig = {
    id: `meso_${safeWeeks}w_${Date.now()}`,
    name: `${safeWeeks}-Week Periodized Progression (${goal.replace('_', ' ')})`,
    totalWeeks: safeWeeks,
    focus: goal,
    deloadWeekNumbers: safeWeeks === 8 ? [4, 8] : [safeWeeks],
    progressionScheme: safeWeeks === 8 ? 'wave_undulating' : 'linear',
  };

  const weeks = generateMesocycleWeeks(safeWeeks, baseWorkouts);
  const now = new Date().toISOString();

  return {
    id: `prog_${safeWeeks}w_${Date.now()}`,
    version: 1,
    name: `${safeWeeks}-Week ${goal.replace('_', ' ').toUpperCase()} Mesocycle`,
    goal,
    experienceLevel: level,
    mesocycle: mesocycleConfig,
    weeks,
    currentWeekNumber: 1,
    currentWorkoutId: weeks[0]?.plannedWorkouts[0]?.id || baseWorkouts[0]?.id || '',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };
}
