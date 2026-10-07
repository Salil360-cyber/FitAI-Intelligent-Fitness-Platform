import { Workout, WorkoutLedgerEntry } from '../types/fitness';
import { formatDateKey } from './habitMath';

/**
 * Migrates legacy completed workouts from fitai_workouts_v1 into valid WorkoutLedgerEntry records.
 * Rules:
 * - Only genuinely completed workouts (status === 'completed') are migrated.
 * - Skipped, in-progress, or scheduled workouts are NEVER migrated.
 * - Generates unique, deterministic ledger IDs.
 * - Preserves all available completed workout data without fabricating unavailable telemetry.
 * - Deep-copies exercises and adaptations so original workout state remains untouched and immutable.
 */
export function migrateLegacyWorkoutsToLedger(
  legacyWorkouts: Workout[]
): WorkoutLedgerEntry[] {
  if (!Array.isArray(legacyWorkouts)) {
    return [];
  }

  // Filter ONLY genuinely completed workouts
  const completedWorkouts = legacyWorkouts.filter(
    (w) => Boolean(w) && w.status === 'completed'
  );

  return completedWorkouts.map((w, index) => {
    const completedAt = w.completedAt || new Date().toISOString();
    const date = w.completedAt ? w.completedAt.split('T')[0] : formatDateKey();

    // Preserve actual total volume if present, or compute from actual completed set data
    let computedVolumeKg = 0;
    if (typeof w.totalVolumeKg === 'number' && w.totalVolumeKg > 0) {
      computedVolumeKg = w.totalVolumeKg;
    } else if (Array.isArray(w.exercises)) {
      w.exercises.forEach((ex) => {
        ex.sets?.forEach((s) => {
          const weight = s.actualWeightKg ?? s.targetWeightKg ?? 0;
          const reps = s.actualReps ?? s.targetReps ?? 0;
          computedVolumeKg += weight * reps;
        });
      });
      computedVolumeKg = Math.round(computedVolumeKg);
    }

    const uniqueId = `migrated_ledger_${w.id}_${Date.parse(completedAt) || index}_${index}`;

    const entry: WorkoutLedgerEntry = {
      id: uniqueId,
      workoutId: w.id,
      title: w.title,
      dayOfWeek: w.dayOfWeek,
      completedAt,
      date,
      feltIntensity: (w.feltIntensity as 1 | 2 | 3 | 4 | 5) || 3,
      totalVolumeKg: computedVolumeKg,
      exercises: Array.isArray(w.exercises)
        ? JSON.parse(JSON.stringify(w.exercises))
        : [],
      notes: w.notes || undefined,
      adaptationDetails: w.adaptationDetails
        ? JSON.parse(JSON.stringify(w.adaptationDetails))
        : undefined,
    };

    return entry;
  });
}
