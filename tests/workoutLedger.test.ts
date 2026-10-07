import { describe, it, expect } from 'vitest';
import { Workout, WorkoutLedgerEntry } from '../src/types/fitness';
import { migrateLegacyWorkoutsToLedger } from '../src/utils/workoutLedger';

describe('Immutable Workout History Ledger', () => {
  const sampleWorkout: Workout = {
    id: 'wk_01',
    title: 'Upper Body Strength',
    dayOfWeek: 'Monday',
    targetMuscles: ['Chest', 'Triceps'],
    estimatedDurationMinutes: 45,
    difficulty: 'intermediate',
    equipment: ['Barbells', 'Benches'],
    notes: 'Keep elbows tucked.',
    safetyNotes: 'Warm up rotator cuffs.',
    status: 'scheduled',
    exercises: [
      {
        id: 'ex_01',
        name: 'Barbell Bench Press',
        targetMuscle: 'Chest',
        equipment: 'Barbell',
        difficulty: 'intermediate',
        restPeriodSeconds: 90,
        instructions: ['Retract scapula', 'Lower bar with control'],
        safetyNotes: 'Keep wrists straight',
        completed: false,
        sets: [
          { setNumber: 1, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
          { setNumber: 2, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
          { setNumber: 3, targetReps: 8, targetWeightKg: 80, actualReps: 7, actualWeightKg: 80, completed: true },
        ],
      },
    ],
  };

  it('calculates total volume correctly from actual completed sets', () => {
    let volumeKg = 0;
    sampleWorkout.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        const weight = s.actualWeightKg ?? s.targetWeightKg ?? 0;
        const reps = s.actualReps ?? s.targetReps ?? 0;
        volumeKg += weight * reps;
      });
    });

    // 80*8 + 80*8 + 80*7 = 640 + 640 + 560 = 1840 kg
    expect(volumeKg).toBe(1840);
  });

  it('creates an immutable append-only ledger entry with snapshot of exercises', () => {
    const now = '2026-10-05T10:30:00.000Z';
    const today = now.split('T')[0];

    const ledger: WorkoutLedgerEntry[] = [];

    const entry1: WorkoutLedgerEntry = {
      id: `ledger_${Date.now()}_${sampleWorkout.id}`,
      workoutId: sampleWorkout.id,
      title: sampleWorkout.title,
      dayOfWeek: sampleWorkout.dayOfWeek,
      completedAt: now,
      date: today,
      feltIntensity: 2,
      totalVolumeKg: 1840,
      exercises: JSON.parse(JSON.stringify(sampleWorkout.exercises)),
      notes: sampleWorkout.notes,
    };

    ledger.push(entry1);
    expect(ledger.length).toBe(1);
    expect(ledger[0].title).toBe('Upper Body Strength');
    expect(ledger[0].feltIntensity).toBe(2);
    expect(ledger[0].totalVolumeKg).toBe(1840);
    expect(ledger[0].date).toBe('2026-10-05');

    // Mutating template workout must NOT mutate past ledger entry
    sampleWorkout.title = 'Mutated Future Template';
    sampleWorkout.exercises[0].sets[0].actualWeightKg = 999;

    expect(ledger[0].title).toBe('Upper Body Strength');
    expect(ledger[0].exercises[0].sets[0].actualWeightKg).toBe(80);

    // Appending a second workout
    const entry2: WorkoutLedgerEntry = {
      id: `ledger_${Date.now() + 1}_wk_02`,
      workoutId: 'wk_02',
      title: 'Lower Body Power',
      completedAt: '2026-10-06T11:00:00.000Z',
      date: '2026-10-06',
      feltIntensity: 4,
      totalVolumeKg: 2500,
      exercises: [],
    };

    ledger.push(entry2);
    expect(ledger.length).toBe(2);
    expect(ledger[0].workoutId).toBe('wk_01');
    expect(ledger[1].workoutId).toBe('wk_02');
  });

  describe('Legacy Workout Ledger Migration', () => {
    const legacyWorkouts: Workout[] = [
      {
        id: 'legacy_01',
        title: 'Completed Chest Day',
        dayOfWeek: 'Monday',
        targetMuscles: ['Chest'],
        estimatedDurationMinutes: 45,
        difficulty: 'intermediate',
        equipment: ['Barbell'],
        notes: 'Great pump',
        safetyNotes: '',
        status: 'completed',
        completedAt: '2026-10-01T10:00:00.000Z',
        feltIntensity: 4,
        totalVolumeKg: 2400,
        exercises: [
          {
            id: 'ex_c1',
            name: 'Bench Press',
            targetMuscle: 'Chest',
            equipment: 'Barbell',
            difficulty: 'intermediate',
            restPeriodSeconds: 90,
            instructions: [],
            safetyNotes: '',
            completed: true,
            sets: [
              { setNumber: 1, targetReps: 10, targetWeightKg: 80, actualReps: 10, actualWeightKg: 80, completed: true },
            ],
          },
        ],
      },
      {
        id: 'legacy_02',
        title: 'Skipped Leg Day',
        dayOfWeek: 'Tuesday',
        targetMuscles: ['Quads'],
        estimatedDurationMinutes: 50,
        difficulty: 'intermediate',
        equipment: ['Barbell'],
        notes: 'Skipped due to time',
        safetyNotes: '',
        status: 'skipped',
        exercises: [],
      },
      {
        id: 'legacy_03',
        title: 'Scheduled Arm Day',
        dayOfWeek: 'Wednesday',
        targetMuscles: ['Biceps'],
        estimatedDurationMinutes: 30,
        difficulty: 'intermediate',
        equipment: ['Dumbbells'],
        notes: 'Planned workout',
        safetyNotes: '',
        status: 'scheduled',
        exercises: [],
      },
    ];

    it('migrates only genuinely completed workouts and ignores skipped/scheduled ones', () => {
      const migrated = migrateLegacyWorkoutsToLedger(legacyWorkouts);

      expect(migrated.length).toBe(1);
      expect(migrated[0].workoutId).toBe('legacy_01');
      expect(migrated[0].title).toBe('Completed Chest Day');
      expect(migrated[0].completedAt).toBe('2026-10-01T10:00:00.000Z');
      expect(migrated[0].date).toBe('2026-10-01');
      expect(migrated[0].feltIntensity).toBe(4);
      expect(migrated[0].totalVolumeKg).toBe(2400);
      expect(migrated[0].notes).toBe('Great pump');
    });

    it('generates unique IDs and is idempotent across repeated calls', () => {
      const run1 = migrateLegacyWorkoutsToLedger(legacyWorkouts);
      const run2 = migrateLegacyWorkoutsToLedger(legacyWorkouts);

      expect(run1.length).toBe(1);
      expect(run2.length).toBe(1);
      expect(run1[0].id).toBe(run2[0].id);
      expect(run1[0].id).toMatch(/^migrated_ledger_legacy_01_/);
    });

    it('does not mutate legacy workout objects during migration', () => {
      const originalCopy = JSON.parse(JSON.stringify(legacyWorkouts));
      const migrated = migrateLegacyWorkoutsToLedger(legacyWorkouts);

      // Mutating migrated ledger entry must not touch legacy array
      migrated[0].title = 'Altered in Ledger';
      migrated[0].exercises[0].sets[0].actualWeightKg = 999;

      expect(legacyWorkouts[0].title).toBe(originalCopy[0].title);
      expect(legacyWorkouts[0].exercises[0].sets[0].actualWeightKg).toBe(80);
    });
  });
});
