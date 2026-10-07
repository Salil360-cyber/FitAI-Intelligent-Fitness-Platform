import { WorkoutLedgerEntry, Exercise, ExerciseSet } from '../types/fitness';
import { OverloadDirective, FatigueClassification, RecoveryClassification } from '../types/periodization';

export interface OverloadEvaluationParams {
  exercise: Exercise;
  recentLedgerEntries: WorkoutLedgerEntry[];
  fatigueClassification?: FatigueClassification;
  recoveryClassification?: RecoveryClassification;
  isDeloadWeek?: boolean;
}

/**
 * Determines whether an exercise targets lower body compound movements.
 */
function isLowerBodyCompound(exerciseName: string, targetMuscle: string): boolean {
  const name = exerciseName.toLowerCase();
  const muscle = targetMuscle.toLowerCase();
  return (
    name.includes('squat') ||
    name.includes('deadlift') ||
    name.includes('leg press') ||
    name.includes('lunge') ||
    name.includes('romanian') ||
    muscle.includes('quad') ||
    muscle.includes('hamstring') ||
    muscle.includes('glute')
  );
}

/**
 * Determines whether an exercise is an isolation movement.
 */
function isIsolationMovement(exerciseName: string): boolean {
  const name = exerciseName.toLowerCase();
  return (
    name.includes('lateral raise') ||
    name.includes('curl') ||
    name.includes('pushdown') ||
    name.includes('extension') ||
    name.includes('fly') ||
    name.includes('raise') ||
    name.includes('calf') ||
    name.includes('shrug')
  );
}

/**
 * Pure, deterministic progressive overload engine.
 * Computes safe, bounded micro-progressions or maintenance directives
 * based on verified historical ledger telemetry and current systemic fatigue.
 */
export function evaluateExerciseOverload(params: OverloadEvaluationParams): OverloadDirective {
  const {
    exercise,
    recentLedgerEntries,
    fatigueClassification = 'low',
    recoveryClassification = 'optimal',
    isDeloadWeek = false,
  } = params;

  // Rule 1: Scheduled deload week suppresses all progressive overload
  if (isDeloadWeek) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: 'Scheduled recovery deload microcycle active. Overload suppressed.',
    };
  }

  // Rule 2: Critical fatigue or severely depleted recovery commands fatigue reduction
  if (fatigueClassification === 'critical' || recoveryClassification === 'severely_depleted') {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'reduce_fatigue',
      loadDeltaKg: -2.5,
      repsDelta: 0,
      rationale: 'Critical fatigue or severely depleted recovery detected. Load reduced to protect athlete.',
    };
  }

  // Rule 3: High fatigue or compromised recovery freezes progression
  if (fatigueClassification === 'high' || recoveryClassification === 'compromised') {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: 'High fatigue or compromised recovery. Overload suppressed to allow consolidation.',
    };
  }

  // Find most recent ledger execution for this exercise
  let historicalExercise: Exercise | null = null;
  let historicalFeltIntensity: number = 3;

  for (const entry of recentLedgerEntries) {
    const found = entry.exercises?.find(
      (e) => e.name.toLowerCase() === exercise.name.toLowerCase() || e.id === exercise.id
    );
    if (found) {
      historicalExercise = found;
      historicalFeltIntensity = entry.feltIntensity || 3;
      break;
    }
  }

  // If no prior execution found in ledger, maintain current prescription baseline
  if (!historicalExercise || !historicalExercise.sets || historicalExercise.sets.length === 0) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: 'Initial baseline session. Maintain current prescription.',
    };
  }

  // Rule 4: Verify set completion. All prescribed sets must have been completed.
  const sets = historicalExercise.sets;
  const completedSets = sets.filter((s) => s.completed);
  const allSetsCompleted = completedSets.length >= sets.length;

  if (!allSetsCompleted) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: `Only ${completedSets.length}/${sets.length} sets completed in previous session. Maintain current load.`,
    };
  }

  // Rule 5: High felt intensity (RPE 4 or 5) suppresses overload
  if (historicalFeltIntensity >= 4) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: `Previous session exertion was high (RPE ${historicalFeltIntensity}/5). Consolidate before progressing.`,
    };
  }

  // Check actual repetitions achieved vs targets
  const allRepsMet = sets.every((s) => {
    const target = s.targetReps || 8;
    const actual = s.actualReps !== undefined ? s.actualReps : target;
    return actual >= target;
  });

  if (!allRepsMet) {
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'maintain',
      loadDeltaKg: 0,
      repsDelta: 0,
      rationale: 'Target repetitions were not fully achieved in previous session. Maintain load.',
    };
  }

  // Determine movement classification for safe bounded increments
  const isLower = isLowerBodyCompound(exercise.name, exercise.targetMuscle);
  const isIso = isIsolationMovement(exercise.name);

  // Isolation exercises: progress reps first (up to 15 reps), then small load jump (+1kg)
  if (isIso) {
    const currentMaxReps = Math.max(...exercise.sets.map((s) => s.targetReps || 10));
    if (currentMaxReps < 15) {
      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        action: 'increase_reps',
        loadDeltaKg: 0,
        repsDelta: 1,
        rationale: 'Isolation movement: progressing repetitions (+1 rep/set) within hypertrophy bracket.',
      };
    } else {
      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        action: 'increase_load',
        loadDeltaKg: 1.0,
        repsDelta: -3, // reset to lower rep bracket (e.g. 15 -> 12)
        rationale: 'Top of rep bracket reached. Increasing load by +1.0kg and resetting rep baseline.',
      };
    }
  }

  // Lower Body Compound: +2.5kg to +5.0kg max jump
  if (isLower) {
    const loadJump = historicalFeltIntensity <= 2 ? 5.0 : 2.5;
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      action: 'increase_load',
      loadDeltaKg: loadJump,
      repsDelta: 0,
      rationale: `Lower body compound overload: +${loadJump}kg based on RPE ${historicalFeltIntensity} and full set completion.`,
    };
  }

  // Upper Body Compound: +2.5kg max jump
  return {
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    action: 'increase_load',
    loadDeltaKg: 2.5,
    repsDelta: 0,
    rationale: `Upper body compound overload: +2.5kg based on RPE ${historicalFeltIntensity} and full set completion.`,
  };
}

/**
 * Evaluates overload for an entire workout against the ledger.
 */
export function evaluateWorkoutOverload(
  exercises: Exercise[],
  recentLedgerEntries: WorkoutLedgerEntry[],
  fatigueClassification: FatigueClassification = 'low',
  recoveryClassification: RecoveryClassification = 'optimal',
  isDeloadWeek = false
): OverloadDirective[] {
  return exercises.map((ex) =>
    evaluateExerciseOverload({
      exercise: ex,
      recentLedgerEntries,
      fatigueClassification,
      recoveryClassification,
      isDeloadWeek,
    })
  );
}

/**
 * Applies overload directives safely to an array of exercises.
 * Guarantees numeric sanity: no negative loads, minimum 1 rep, rounded weights.
 */
export function applyOverloadDirectives(
  exercises: Exercise[],
  directives: OverloadDirective[]
): Exercise[] {
  return exercises.map((ex) => {
    const directive = directives.find((d) => d.exerciseId === ex.id || d.exerciseName.toLowerCase() === ex.name.toLowerCase());
    if (!directive || (directive.loadDeltaKg === 0 && directive.repsDelta === 0)) {
      return ex;
    }

    const updatedSets = ex.sets.map((s) => {
      let nextReps = s.targetReps + directive.repsDelta;
      if (!Number.isFinite(nextReps) || nextReps < 1) nextReps = Math.max(1, s.targetReps);

      let nextWeight = s.targetWeightKg;
      if (nextWeight !== undefined && nextWeight !== null) {
        nextWeight = Math.max(0, Math.round((nextWeight + directive.loadDeltaKg) * 10) / 10);
      }

      return {
        ...s,
        targetReps: nextReps,
        targetWeightKg: nextWeight,
        completed: false,
        actualReps: undefined,
        actualWeightKg: undefined,
      };
    });

    return {
      ...ex,
      sets: updatedSets,
      completed: false,
    };
  });
}
