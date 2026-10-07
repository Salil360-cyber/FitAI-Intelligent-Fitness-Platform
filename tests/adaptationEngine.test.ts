import { describe, it, expect } from 'vitest';
import { adaptWorkoutPlan } from '../src/server/adaptationEngine';
import { Workout, UserProfile } from '../src/types/fitness';
import { DEFAULT_USER_PROFILE, INITIAL_WORKOUTS } from '../src/utils/initialData';

describe('Adaptive Workout Engine (Phase 3A Verified & Hardened)', () => {
  const healthyProfile: UserProfile = {
    ...DEFAULT_USER_PROFILE,
    limitationsOrInjuries: [],
  };

  const baseWorkout: Workout = {
    ...INITIAL_WORKOUTS[0],
    title: 'Upper Body Hypertrophy & Stability',
    notes: 'Prioritize scapular retraction.',
    exercises: [
      {
        id: 'ex_01',
        name: 'Incline Dumbbell Bench Press',
        targetMuscle: 'Upper Chest & Anterior Deltoid',
        equipment: 'Dumbbells, Incline Bench (30°)',
        difficulty: 'intermediate',
        restPeriodSeconds: 90,
        instructions: ['Set bench to 30 degrees'],
        safetyNotes: 'Keep elbows tucked',
        completed: false,
        sets: [
          { setNumber: 1, targetReps: 10, targetWeightKg: 24, completed: false },
          { setNumber: 2, targetReps: 10, targetWeightKg: 24, completed: false },
          { setNumber: 3, targetReps: 8, targetWeightKg: 26, completed: false },
        ],
      },
      {
        id: 'ex_02',
        name: 'Cable Triceps Pushdown',
        targetMuscle: 'Triceps',
        equipment: 'Cable',
        difficulty: 'beginner',
        restPeriodSeconds: 60,
        instructions: ['Lock elbows at sides'],
        safetyNotes: 'Avoid shoulder roll',
        completed: false,
        sets: [
          { setNumber: 1, targetReps: 12, targetWeightKg: 20, completed: false },
          { setNumber: 2, targetReps: 12, targetWeightKg: 20, completed: false },
        ],
      },
    ],
  };

  it('RPE 1-2 Intensification: adds conservative load to compound and reps to accessory when no injuries exist', () => {
    const result = adaptWorkoutPlan(
      'Previous session logged with low exertion (RPE 2/5)',
      baseWorkout,
      healthyProfile,
      'RPE_INTENSIFY'
    );

    expect(result.modifiedTitle).toContain('Intensified');
    // First exercise (compound) receives conservative micro-load (+2.5kg)
    const primaryEx = result.adaptedExercises[0];
    expect(primaryEx.sets[0].targetWeightKg).toBe(26.5); // 24 + 2.5
    expect(primaryEx.sets[0].targetReps).toBe(10); // reps unchanged on compound

    // Second exercise (accessory) receives rep progression (+1-2 reps)
    const accessoryEx = result.adaptedExercises[1];
    expect(accessoryEx.sets[0].targetReps).toBe(13); // 12 + 1 (conservative progression at high rep range)
    expect(accessoryEx.sets[0].targetWeightKg).toBe(20); // weight unchanged on isolation

    // Verify it is NOT deloaded
    expect(
      result.details.some(
        (d) => d.trigger.includes('Low Exertion') || d.trigger.includes('Capacity Surge')
      )
    ).toBe(true);
    expect(
      result.details.some(
        (d) => d.trigger.includes('Fatigue') || d.trigger.includes('Deload')
      )
    ).toBe(false);
  });

  it('RPE 4-5 Fatigue / Deload: reduces sets and reduces load by 15-20%', () => {
    const result = adaptWorkoutPlan(
      'Previous session logged at high exertion (RPE 5/5)',
      baseWorkout,
      healthyProfile,
      'FATIGUE_DELOAD'
    );

    expect(result.modifiedTitle).toContain('Deload');
    // Exercises lose 1 set or have load reduced
    const primaryEx = result.adaptedExercises[0];
    expect(primaryEx.sets.length).toBe(2); // Reduced from 3 to 2 sets
    expect(primaryEx.sets[0].targetWeightKg).toBeLessThan(24); // 15-20% load reduction
    expect(primaryEx.restPeriodSeconds).toBeGreaterThanOrEqual(90);
  });

  it('Missed Session: triggers Express 25-Min Split with max 2 compounds, 2 sets each, ~60s rest', () => {
    const result = adaptWorkoutPlan(
      'Missed scheduled training session',
      baseWorkout,
      healthyProfile,
      'MISSED_SESSION_EXPRESS'
    );

    expect(result.modifiedTitle).toContain('Express 25-Min Split');
    expect(result.adaptedExercises.length).toBeLessThanOrEqual(2);
    result.adaptedExercises.forEach((ex) => {
      expect(ex.sets.length).toBeLessThanOrEqual(2);
      expect(ex.restPeriodSeconds).toBe(60);
    });
  });

  it('Safety overrides intensification when orthopedic limitation is present', () => {
    const shoulderInjuredProfile: UserProfile = {
      ...DEFAULT_USER_PROFILE,
      limitationsOrInjuries: ['Left shoulder impingement', 'shoulder pain'],
    };

    const result = adaptWorkoutPlan(
      'Feeling great, ready to intensify (RPE 1)',
      baseWorkout,
      shoulderInjuredProfile,
      'RPE_INTENSIFY'
    );

    // Shoulder safety must override intensification: load is reduced or shoulder sparing is applied
    const pressingEx = result.adaptedExercises.find((e) =>
      e.name.toLowerCase().includes('press')
    );
    expect(pressingEx).toBeDefined();
    if (pressingEx) {
      expect(pressingEx.safetyNotes.toLowerCase()).toContain('shoulder');
      // Load was reduced for joint safety rather than increased
      expect(pressingEx.sets[0].targetWeightKg).toBeLessThan(24);
    }
  });

  it('Sanitizes invalid prescription values (reps <= 0, negative load, NaN)', () => {
    const corruptedWorkout: Workout = {
      ...baseWorkout,
      exercises: [
        {
          ...baseWorkout.exercises[0],
          sets: [
            { setNumber: 1, targetReps: -5, targetWeightKg: -20, completed: false },
            { setNumber: 2, targetReps: NaN, targetWeightKg: Infinity, completed: false },
          ],
        },
      ],
    };

    const result = adaptWorkoutPlan(
      'Light workout',
      corruptedWorkout,
      healthyProfile,
      'RPE_INTENSIFY'
    );

    const sets = result.adaptedExercises[0].sets;
    sets.forEach((s) => {
      expect(s.targetReps).toBeGreaterThanOrEqual(1);
      expect(Number.isFinite(s.targetReps)).toBe(true);
      if (s.targetWeightKg !== undefined) {
        expect(s.targetWeightKg).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(s.targetWeightKg)).toBe(true);
      }
    });
  });
});
