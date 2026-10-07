import { describe, it, expect } from 'vitest';
import {
  createPeriodizationProgram,
  generateMesocycleWeeks,
  getPhasePrescriptionRule,
  sanitizePrescriptionSets,
} from '../src/utils/periodizationEngine';
import {
  evaluateExerciseOverload,
  evaluateWorkoutOverload,
  applyOverloadDirectives,
} from '../src/utils/overloadEngine';
import {
  calculateAthleteFatigue,
  calculateAthleteReadiness,
} from '../src/utils/fatigueEngine';
import {
  executeWeekTransition,
  canAdvanceWeek,
} from '../src/utils/weekTransitionEngine';
import { WorkoutLedgerEntry, Exercise, Workout, UserProfile } from '../src/types/fitness';
import { DEFAULT_USER_PROFILE, INITIAL_WORKOUTS } from '../src/utils/initialData';

describe('Periodization Engine (Phase 4 Real Multi-Week Periodization)', () => {
  // -------------------------------------------------------------------------
  // 1. Program Generation Tests
  // -------------------------------------------------------------------------
  describe('Program & Mesocycle Generation', () => {
    it('generates a valid 4-week mesocycle with correct phase sequence', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      expect(program.weeks.length).toBe(4);
      expect(program.currentWeekNumber).toBe(1);
      expect(program.status).toBe('active');

      expect(program.weeks[0].phase).toBe('accumulation');
      expect(program.weeks[1].phase).toBe('overload');
      expect(program.weeks[2].phase).toBe('peak');
      expect(program.weeks[3].phase).toBe('deload');
      expect(program.weeks[3].isDeload).toBe(true);
    });

    it('generates a valid 6-week mesocycle', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 6);
      expect(program.weeks.length).toBe(6);
      expect(program.mesocycle.totalWeeks).toBe(6);
      expect(program.weeks[0].phase).toBe('accumulation');
      expect(program.weeks[1].phase).toBe('accumulation');
      expect(program.weeks[2].phase).toBe('overload');
      expect(program.weeks[3].phase).toBe('overload');
      expect(program.weeks[4].phase).toBe('peak');
      expect(program.weeks[5].phase).toBe('deload');
      expect(program.weeks[5].isDeload).toBe(true);
    });

    it('generates a valid 8-week undulating mesocycle with mid-block deload', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 8);
      expect(program.weeks.length).toBe(8);
      expect(program.weeks[3].isDeload).toBe(true); // Week 4 mid-block deload
      expect(program.weeks[7].isDeload).toBe(true); // Week 8 supercompensation deload
    });

    it('preserves user goal and experience level in program attributes', () => {
      const profile: Partial<UserProfile> = {
        ...DEFAULT_USER_PROFILE,
        goal: 'strength',
        experienceLevel: 'advanced',
      };
      const program = createPeriodizationProgram(profile, 4);
      expect(program.goal).toBe('strength');
      expect(program.experienceLevel).toBe('advanced');
      expect(program.name).toContain('STRENGTH');
    });

    it('hydrates workouts with phase-appropriate volume multipliers', () => {
      const accumRule = getPhasePrescriptionRule('accumulation', 1, 4);
      const overloadRule = getPhasePrescriptionRule('overload', 2, 4);
      const deloadRule = getPhasePrescriptionRule('deload', 4, 4);

      expect(accumRule.volumeMultiplier).toBe(1.0);
      expect(overloadRule.volumeMultiplier).toBeGreaterThan(1.0);
      expect(deloadRule.volumeMultiplier).toBe(0.6);
      expect(deloadRule.intensityMultiplier).toBe(0.85);
    });

    it('ensures Week 4 deload has reduced sets and loads across workouts', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      const w1Workout = program.weeks[0].plannedWorkouts[0];
      const w4Workout = program.weeks[3].plannedWorkouts[0];

      expect(w4Workout.title).toContain('Deload');
      const w1TotalSets = w1Workout.exercises.reduce((acc, e) => acc + e.sets.length, 0);
      const w4TotalSets = w4Workout.exercises.reduce((acc, e) => acc + e.sets.length, 0);
      expect(w4TotalSets).toBeLessThanOrEqual(w1TotalSets);
    });

    it('sanitizes prescription sets preventing negative weights, 0 reps, and NaN', () => {
      const dirtySets = [
        { setNumber: 1, targetReps: -5, targetWeightKg: -20, completed: false },
        { setNumber: 2, targetReps: 0, targetWeightKg: NaN, completed: false },
        { setNumber: 3, targetReps: 12, targetWeightKg: 40.234, completed: false },
      ];
      const clean = sanitizePrescriptionSets(dirtySets as any, 10);

      expect(clean[0].targetReps).toBeGreaterThanOrEqual(1);
      expect(clean[0].targetWeightKg).toBe(0);
      expect(clean[1].targetReps).toBe(10); // fallback
      expect(clean[1].targetWeightKg).toBe(undefined);
      expect(clean[2].targetWeightKg).toBe(40.2);
    });
  });

  // -------------------------------------------------------------------------
  // 2. Progressive Overload Engine Tests
  // -------------------------------------------------------------------------
  describe('Progressive Overload Engine', () => {
    const sampleExercise: Exercise = {
      id: 'ex_bench',
      name: 'Barbell Bench Press',
      targetMuscle: 'Chest',
      equipment: 'Barbell',
      difficulty: 'intermediate',
      restPeriodSeconds: 90,
      instructions: [],
      safetyNotes: '',
      completed: false,
      sets: [
        { setNumber: 1, targetReps: 8, targetWeightKg: 80, completed: false },
        { setNumber: 2, targetReps: 8, targetWeightKg: 80, completed: false },
        { setNumber: 3, targetReps: 8, targetWeightKg: 80, completed: false },
      ],
    };

    const perfectHistoryEntry: WorkoutLedgerEntry = {
      id: 'ledg_01',
      workoutId: 'wk_01',
      title: 'Upper Strength',
      completedAt: '2026-10-01T10:00:00.000Z',
      date: '2026-10-01',
      feltIntensity: 2, // low exertion
      totalVolumeKg: 1920,
      exercises: [
        {
          ...sampleExercise,
          completed: true,
          sets: [
            { setNumber: 1, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
            { setNumber: 2, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
            { setNumber: 3, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
          ],
        },
      ],
    };

    it('increases upper-body compound load by +2.5kg when sets completed with low RPE', () => {
      const directive = evaluateExerciseOverload({
        exercise: sampleExercise,
        recentLedgerEntries: [perfectHistoryEntry],
      });

      expect(directive.action).toBe('increase_load');
      expect(directive.loadDeltaKg).toBe(2.5);
      expect(directive.repsDelta).toBe(0);
    });

    it('increases lower-body compound load safely (+2.5kg to +5kg)', () => {
      const squatExercise: Exercise = {
        id: 'ex_squat',
        name: 'Barbell Back Squat',
        targetMuscle: 'Quadriceps',
        equipment: 'Barbell',
        difficulty: 'intermediate',
        restPeriodSeconds: 120,
        instructions: [],
        safetyNotes: '',
        completed: false,
        sets: [{ setNumber: 1, targetReps: 5, targetWeightKg: 100, completed: false }],
      };

      const squatHistory: WorkoutLedgerEntry = {
        ...perfectHistoryEntry,
        exercises: [
          {
            ...squatExercise,
            completed: true,
            sets: [{ setNumber: 1, targetReps: 5, targetWeightKg: 100, actualReps: 5, actualWeightKg: 100, completed: true }],
          },
        ],
      };

      const directive = evaluateExerciseOverload({
        exercise: squatExercise,
        recentLedgerEntries: [squatHistory],
      });

      expect(directive.action).toBe('increase_load');
      expect(directive.loadDeltaKg).toBe(5.0); // RPE 2 enables full 5kg jump
      expect(directive.loadDeltaKg).toBeLessThanOrEqual(5.0);
    });

    it('maintains load when required sets were incomplete in previous session', () => {
      const incompleteHistory: WorkoutLedgerEntry = {
        ...perfectHistoryEntry,
        exercises: [
          {
            ...sampleExercise,
            completed: false,
            sets: [
              { setNumber: 1, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: true },
              { setNumber: 2, targetReps: 8, targetWeightKg: 80, actualReps: 8, actualWeightKg: 80, completed: false }, // failed
            ],
          },
        ],
      };

      const directive = evaluateExerciseOverload({
        exercise: sampleExercise,
        recentLedgerEntries: [incompleteHistory],
      });

      expect(directive.action).toBe('maintain');
      expect(directive.loadDeltaKg).toBe(0);
    });

    it('maintains load when previous session was logged at high RPE (4 or 5)', () => {
      const highRpeHistory: WorkoutLedgerEntry = {
        ...perfectHistoryEntry,
        feltIntensity: 4, // high exertion
      };

      const directive = evaluateExerciseOverload({
        exercise: sampleExercise,
        recentLedgerEntries: [highRpeHistory],
      });

      expect(directive.action).toBe('maintain');
      expect(directive.loadDeltaKg).toBe(0);
    });

    it('suppresses progression when systemic fatigue is high', () => {
      const directive = evaluateExerciseOverload({
        exercise: sampleExercise,
        recentLedgerEntries: [perfectHistoryEntry],
        fatigueClassification: 'high',
      });

      expect(directive.action).toBe('maintain');
      expect(directive.loadDeltaKg).toBe(0);
    });

    it('reduces load when systemic fatigue is critical', () => {
      const directive = evaluateExerciseOverload({
        exercise: sampleExercise,
        recentLedgerEntries: [perfectHistoryEntry],
        fatigueClassification: 'critical',
      });

      expect(directive.action).toBe('reduce_fatigue');
      expect(directive.loadDeltaKg).toBeLessThan(0);
    });

    it('prioritizes repetition progression for isolation exercises', () => {
      const lateralRaise: Exercise = {
        id: 'ex_lat_raise',
        name: 'Dumbbell Lateral Raise',
        targetMuscle: 'Lateral Deltoid',
        equipment: 'Dumbbells',
        difficulty: 'beginner',
        restPeriodSeconds: 60,
        instructions: [],
        safetyNotes: '',
        completed: false,
        sets: [
          { setNumber: 1, targetReps: 12, targetWeightKg: 10, completed: false },
          { setNumber: 2, targetReps: 12, targetWeightKg: 10, completed: false },
        ],
      };

      const isoHistory: WorkoutLedgerEntry = {
        ...perfectHistoryEntry,
        exercises: [
          {
            ...lateralRaise,
            completed: true,
            sets: [
              { setNumber: 1, targetReps: 12, targetWeightKg: 10, actualReps: 12, actualWeightKg: 10, completed: true },
              { setNumber: 2, targetReps: 12, targetWeightKg: 10, actualReps: 12, actualWeightKg: 10, completed: true },
            ],
          },
        ],
      };

      const directive = evaluateExerciseOverload({
        exercise: lateralRaise,
        recentLedgerEntries: [isoHistory],
      });

      expect(directive.action).toBe('increase_reps');
      expect(directive.repsDelta).toBe(1);
      expect(directive.loadDeltaKg).toBe(0);
    });

    it('applies overload directives cleanly to an exercise array', () => {
      const directives = [
        {
          exerciseId: sampleExercise.id,
          exerciseName: sampleExercise.name,
          action: 'increase_load' as const,
          loadDeltaKg: 2.5,
          repsDelta: 0,
          rationale: 'Overload test',
        },
      ];

      const progressed = applyOverloadDirectives([sampleExercise], directives);
      expect(progressed[0].sets[0].targetWeightKg).toBe(82.5);
      expect(progressed[0].sets[0].targetReps).toBe(8);
      expect(progressed[0].completed).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // 3. Fatigue & Readiness Engine Tests
  // -------------------------------------------------------------------------
  describe('Fatigue & Readiness Engine', () => {
    it('returns low fatigue and safe status when ledger is empty', () => {
      const result = calculateAthleteFatigue([], DEFAULT_USER_PROFILE);
      expect(result.score).toBeLessThanOrEqual(35);
      expect(result.classification).toBe('low');
      expect(result.insufficientData).toBe(true);
      expect(result.recommendedAdjustment).toBe('none');
    });

    it('calculates bounded fatigue score between 0 and 100', () => {
      const now = new Date();
      const mockLedger: WorkoutLedgerEntry[] = [
        {
          id: 'l1',
          workoutId: 'w1',
          title: 'Session 1',
          completedAt: now.toISOString(),
          date: now.toISOString().split('T')[0],
          feltIntensity: 5,
          totalVolumeKg: 4000,
          exercises: [],
        },
      ];

      const result = calculateAthleteFatigue(mockLedger, DEFAULT_USER_PROFILE);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('detects high exertion density and escalates fatigue', () => {
      const now = new Date();
      const heavyLedger: WorkoutLedgerEntry[] = [
        {
          id: 'l1',
          workoutId: 'w1',
          title: 'Heavy 1',
          completedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
          date: '2026-10-04',
          feltIntensity: 5,
          totalVolumeKg: 3500,
          exercises: [],
        },
        {
          id: 'l2',
          workoutId: 'w2',
          title: 'Heavy 2',
          completedAt: now.toISOString(),
          date: '2026-10-05',
          feltIntensity: 4,
          totalVolumeKg: 3500,
          exercises: [],
        },
      ];

      const result = calculateAthleteFatigue(heavyLedger, {
        ...DEFAULT_USER_PROFILE,
        averageSleepHours: 5.5, // poor sleep
        stressLevel: 'high',
      });

      expect(result.highExertionSessionsCount).toBe(2);
      expect(result.score).toBeGreaterThan(50);
      expect(['moderate', 'high', 'critical']).toContain(result.classification);
    });

    it('evaluates readiness accurately based on sleep, stress, and hydration', () => {
      const optimal = calculateAthleteReadiness(
        { averageSleepHours: 8.5, stressLevel: 'low' },
        { actualWaterMl: 3000, targetWaterMl: 3000 }
      );
      expect(optimal.score).toBeGreaterThanOrEqual(80);
      expect(optimal.classification).toBe('optimal');

      const depleted = calculateAthleteReadiness(
        { averageSleepHours: 5.0, stressLevel: 'high' },
        { actualWaterMl: 500, targetWaterMl: 3000 },
        5.0 // recent high RPE
      );
      expect(depleted.score).toBeLessThan(60);
      expect(['compromised', 'severely_depleted']).toContain(depleted.classification);
    });
  });

  // -------------------------------------------------------------------------
  // 4. Week Transition Engine Tests
  // -------------------------------------------------------------------------
  describe('Week Transition Engine', () => {
    it('verifies canAdvanceWeek accurately checks planned vs completed sessions', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      expect(canAdvanceWeek(program).ready).toBe(false);

      // Mark all week 1 workouts completed
      program.weeks[0].plannedWorkouts.forEach((w) => (w.status = 'completed'));
      expect(canAdvanceWeek(program).ready).toBe(true);
      expect(canAdvanceWeek(program).allDone).toBe(true);
    });

    it('prevents week advancement when uncompleted workouts exist and forceAdvance is false', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);

      const transition = executeWeekTransition({
        program,
        ledger: [],
        forceAdvance: false,
      });

      expect(transition.nextWeekNumber).toBe(1);
      expect(transition.updatedProgram.currentWeekNumber).toBe(1);
      expect(transition.updatedProgram.weeks[0].status).toBe('active');
      expect(transition.isMesocycleComplete).toBe(false);
      expect(transition.overloadDirectives.length).toBe(0);
      expect(transition.transitionReason).toContain('cannot advance');
    });

    it('remains strictly idempotent across repeated un-advanced transition calls without mutating program or skipping sessions', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);

      // Call transition 10 times consecutively with incomplete workouts and forceAdvance: false
      let currentProg = program;
      for (let i = 0; i < 10; i++) {
        const result = executeWeekTransition({
          program: currentProg,
          ledger: [],
          forceAdvance: false,
        });
        expect(result.nextWeekNumber).toBe(1);
        expect(result.updatedProgram.currentWeekNumber).toBe(1);
        expect(result.updatedProgram.weeks[0].status).toBe('active');
        // Ensure no workout was marked completed or skipped
        expect(result.updatedProgram.weeks[0].plannedWorkouts.every((w) => w.status === 'scheduled')).toBe(true);
        currentProg = result.updatedProgram;
      }

      expect(currentProg.currentWeekNumber).toBe(1);
    });

    it('advances from Week 1 to Week 2 with overload and marks Week 1 completed', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      program.weeks[0].plannedWorkouts.forEach((w) => (w.status = 'completed'));

      const transition = executeWeekTransition({
        program,
        ledger: [],
        userProfile: DEFAULT_USER_PROFILE,
      });

      expect(transition.nextWeekNumber).toBe(2);
      expect(transition.isMesocycleComplete).toBe(false);
      expect(transition.updatedProgram.currentWeekNumber).toBe(2);
      expect(transition.updatedProgram.weeks[0].status).toBe('completed');
      expect(transition.updatedProgram.weeks[1].status).toBe('active');
    });

    it('transitions into scheduled deload at Week 4', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      program.currentWeekNumber = 3;
      program.weeks[2].plannedWorkouts.forEach((w) => (w.status = 'completed'));

      const transition = executeWeekTransition({
        program,
        ledger: [],
        userProfile: DEFAULT_USER_PROFILE,
      });

      expect(transition.nextWeekNumber).toBe(4);
      expect(transition.isDeloadStarting).toBe(true);
      expect(transition.updatedProgram.weeks[3].isDeload).toBe(true);
    });

    it('completes mesocycle at Week 4 and resets to Week 1 baseline', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      program.currentWeekNumber = 4;
      program.weeks[3].plannedWorkouts.forEach((w) => (w.status = 'completed'));

      const transition = executeWeekTransition({
        program,
        ledger: [],
        userProfile: DEFAULT_USER_PROFILE,
      });

      expect(transition.isMesocycleComplete).toBe(true);
      expect(transition.nextWeekNumber).toBe(1);
      expect(transition.updatedProgram.currentWeekNumber).toBe(1);
      expect(transition.updatedProgram.weeks[0].status).toBe('active');
    });

    it('accounts for skipped sessions on forced calendar transition without deleting them', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      // Only 1 of 4 workouts completed
      program.weeks[0].plannedWorkouts[0].status = 'completed';

      const transition = executeWeekTransition({
        program,
        ledger: [],
        forceAdvance: true,
      });

      expect(transition.nextWeekNumber).toBe(2);
      const week1 = transition.updatedProgram.weeks[0];
      expect(week1.status).toBe('completed');
      expect(week1.plannedWorkouts[0].status).toBe('completed');
      expect(week1.plannedWorkouts[1].status).toBe('skipped'); // Accounted for, not deleted
    });

    it('triggers DETRAINING_RESET when prolonged inactivity (>14 days) is detected', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      const oldDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(); // 20 days ago
      const staleLedger: WorkoutLedgerEntry[] = [
        {
          id: 'l_old',
          workoutId: 'w1',
          title: 'Old session',
          completedAt: oldDate,
          date: oldDate.split('T')[0],
          feltIntensity: 3,
          totalVolumeKg: 2000,
          exercises: [],
        },
      ];

      const transition = executeWeekTransition({
        program,
        ledger: staleLedger,
        forceAdvance: true,
      });

      expect(transition.isDetrainingReset).toBe(true);
      expect(transition.transitionReason).toContain('Detraining reset');
    });
  });

  // -------------------------------------------------------------------------
  // 5. Ledger Immutability & Architectural Isolation Tests
  // -------------------------------------------------------------------------
  describe('Ledger Immutability & Architectural Integrity', () => {
    it('guarantees periodization and week transitions never mutate WorkoutLedgerEntry records', () => {
      const pristineDate = '2026-10-01T08:00:00.000Z';
      const immutableEntry: WorkoutLedgerEntry = {
        id: 'ledg_immut_01',
        workoutId: 'wk_01',
        title: 'Original Title',
        completedAt: pristineDate,
        date: '2026-10-01',
        feltIntensity: 2,
        totalVolumeKg: 2500,
        exercises: [
          {
            id: 'ex_1',
            name: 'Incline Bench Press',
            targetMuscle: 'Chest',
            equipment: 'Barbell',
            difficulty: 'intermediate',
            restPeriodSeconds: 90,
            instructions: [],
            safetyNotes: '',
            completed: true,
            sets: [{ setNumber: 1, targetReps: 8, targetWeightKg: 60, actualReps: 8, actualWeightKg: 60, completed: true }],
          },
        ],
      };

      const ledgerSnapshot = JSON.stringify([immutableEntry]);

      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      program.weeks[0].plannedWorkouts.forEach((w) => (w.status = 'completed'));

      executeWeekTransition({
        program,
        ledger: [immutableEntry],
        userProfile: DEFAULT_USER_PROFILE,
      });

      // Verify deep ledger snapshot remains strictly unchanged
      expect(JSON.stringify([immutableEntry])).toBe(ledgerSnapshot);
      expect(immutableEntry.totalVolumeKg).toBe(2500);
      expect(immutableEntry.title).toBe('Original Title');
    });
  });
});
