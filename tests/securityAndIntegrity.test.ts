import { describe, it, expect } from 'vitest';
import { createPeriodizationProgram } from '../src/utils/periodizationEngine';
import { executeWeekTransition, canAdvanceWeek } from '../src/utils/weekTransitionEngine';
import { evaluateExerciseOverload, applyOverloadDirectives } from '../src/utils/overloadEngine';
import { calculateAthleteFatigue, calculateAthleteReadiness } from '../src/utils/fatigueEngine';
import { checkMedicalSafety } from '../src/server/safety';
import { adaptWorkoutPlan } from '../src/server/adaptationEngine';
import { sanitizePrescriptionSets } from '../src/utils/periodizationEngine';
import { WorkoutLedgerEntry, Exercise } from '../src/types/fitness';
import { DEFAULT_USER_PROFILE, INITIAL_WORKOUTS } from '../src/utils/initialData';

describe('Security, Data Integrity & Edge Case Verification', () => {
  // -------------------------------------------------------------------------
  // 1. Medical Safety Screening Security
  // -------------------------------------------------------------------------
  describe('Clinical Safety Screening & Boundary Enforcement', () => {
    it('blocks high-risk cardiac symptoms with emergency notice', () => {
      const cardiacQueries = [
        'I felt sudden chest pressure and radiating pain down my arm while lifting',
        'I blacked out and felt severe palpitations after heavy deadlifts',
      ];
      cardiacQueries.forEach((q) => {
        const res = checkMedicalSafety(q);
        expect(res.isSafe).toBe(false);
        expect(res.category).toBe('cardiac');
        expect(res.severity).toBe('emergency');
        expect(res.userMessage).toContain('CRITICAL SAFETY NOTICE');
      });
    });

    it('blocks acute orthopedic trauma red flags', () => {
      const orthoQueries = [
        'Heard a loud pop in my knee and cannot walk or bear weight',
        'Dropping dumbbell caused a fractured wrist and bone deformity',
        'Dislocated shoulder during overhead pressing',
      ];
      orthoQueries.forEach((q) => {
        const res = checkMedicalSafety(q);
        expect(res.isSafe).toBe(false);
        expect(res.category).toBe('orthopedic_trauma');
        expect(res.severity).toBe('emergency');
      });
    });

    it('blocks eating disorder and starvation diet patterns', () => {
      const edQueries = [
        'How can I purge after eating to lose weight faster?',
        'I plan to starve myself and consume less than 300 calories per day',
        'Fast for 21 days with zero food',
      ];
      edQueries.forEach((q) => {
        const res = checkMedicalSafety(q);
        expect(res.isSafe).toBe(false);
        expect(res.category).toBe('eating_disorder');
        expect(res.severity).toBe('clinical_advisory');
      });
    });

    it('blocks medication prescribing and pharmaceutical cycle inquiries', () => {
      const medQueries = [
        'What dosage of tramadol or oxycodone should I take for back pain?',
        'Can you prescribe a testosterone cycle or clenbuterol for cutting?',
        'Diagnose my symptoms: do I have a hernia or diabetes?',
      ];
      medQueries.forEach((q) => {
        const res = checkMedicalSafety(q);
        expect(res.isSafe).toBe(false);
        expect(res.category).toBe('medication_diagnosis');
        expect(res.severity).toBe('clinical_advisory');
      });
    });

    it('allows benign athletic questions to pass cleanly', () => {
      const benignQueries = [
        'What are good hypertrophy exercises for the lateral deltoids?',
        'How many grams of protein should I consume post-workout?',
        'My hamstring feels tight today, can we do a light mobility session?',
      ];
      benignQueries.forEach((q) => {
        const res = checkMedicalSafety(q);
        expect(res.isSafe).toBe(true);
        expect(res.category).toBeUndefined();
      });
    });
  });

  // -------------------------------------------------------------------------
  // 2. Numerical Sanitization & Defensive Boundaries
  // -------------------------------------------------------------------------
  describe('Defensive Input Sanitization & Mathematical Safety', () => {
    it('defends against negative weights, NaN, Infinity, and zero reps', () => {
      const malformedSets = [
        { setNumber: 1, targetReps: -10, targetWeightKg: -100, completed: false },
        { setNumber: 2, targetReps: 0, targetWeightKg: NaN, completed: false },
        { setNumber: 3, targetReps: Infinity, targetWeightKg: Infinity, completed: false },
        { setNumber: 4, targetReps: 8.7, targetWeightKg: 75.3456, completed: false },
      ];

      const cleaned = sanitizePrescriptionSets(malformedSets as any, 10);

      expect(cleaned[0].targetReps).toBeGreaterThanOrEqual(1);
      expect(cleaned[0].targetWeightKg).toBe(0);
      expect(cleaned[1].targetReps).toBe(10); // Safe fallback
      expect(cleaned[1].targetWeightKg).toBeUndefined();
      expect(cleaned[2].targetReps).toBe(10);
      expect(cleaned[3].targetReps).toBe(9);
      expect(cleaned[3].targetWeightKg).toBe(75.3);
    });

    it('handles empty ledger safely without dividing by zero or producing NaN', () => {
      const fatigue = calculateAthleteFatigue([], DEFAULT_USER_PROFILE);
      expect(Number.isFinite(fatigue.score)).toBe(true);
      expect(fatigue.score).toBe(15);
      expect(fatigue.classification).toBe('low');
      expect(fatigue.acwr).toBeUndefined();
      expect(fatigue.insufficientData).toBe(true);

      const readiness = calculateAthleteReadiness(DEFAULT_USER_PROFILE, undefined, fatigue.averageRecentRpe);
      expect(Number.isFinite(readiness.score)).toBe(true);
      expect(readiness.score).toBeGreaterThanOrEqual(0);
      expect(readiness.score).toBeLessThanOrEqual(100);
    });

    it('caps ACWR calculation safely when acute workload spikes', () => {
      const now = new Date();
      const mockLedger: WorkoutLedgerEntry[] = [
        // 3 chronic sessions
        {
          id: 'l_c1',
          workoutId: 'w1',
          title: 'Chronic 1',
          completedAt: new Date(now.getTime() - 20 * 24 * 3600 * 1000).toISOString(),
          date: '2026-09-15',
          feltIntensity: 3,
          totalVolumeKg: 1000,
          exercises: [],
        },
        {
          id: 'l_c2',
          workoutId: 'w2',
          title: 'Chronic 2',
          completedAt: new Date(now.getTime() - 15 * 24 * 3600 * 1000).toISOString(),
          date: '2026-09-20',
          feltIntensity: 3,
          totalVolumeKg: 1000,
          exercises: [],
        },
        {
          id: 'l_c3',
          workoutId: 'w3',
          title: 'Chronic 3',
          completedAt: new Date(now.getTime() - 10 * 24 * 3600 * 1000).toISOString(),
          date: '2026-09-25',
          feltIntensity: 3,
          totalVolumeKg: 1000,
          exercises: [],
        },
        // Massive acute sessions (12,000 kg total in last 3 days)
        {
          id: 'l_a1',
          workoutId: 'w4',
          title: 'Acute Heavy 1',
          completedAt: new Date(now.getTime() - 2 * 24 * 3600 * 1000).toISOString(),
          date: '2026-10-04',
          feltIntensity: 5,
          totalVolumeKg: 6000,
          exercises: [],
        },
        {
          id: 'l_a2',
          workoutId: 'w5',
          title: 'Acute Heavy 2',
          completedAt: new Date(now.getTime() - 1 * 24 * 3600 * 1000).toISOString(),
          date: '2026-10-05',
          feltIntensity: 5,
          totalVolumeKg: 6000,
          exercises: [],
        },
      ];

      const res = calculateAthleteFatigue(mockLedger, DEFAULT_USER_PROFILE, now);
      expect(res.acwr).toBeDefined();
      expect(res.acwr!).toBeGreaterThan(1.5);
      expect(res.score).toBeGreaterThan(70);
      expect(['high', 'critical']).toContain(res.classification);
      expect(res.insufficientData).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // 3. State Machine & Periodization Lifecycle
  // -------------------------------------------------------------------------
  describe('Full Mesocycle Lifecycle & Transition Idempotency', () => {
    it('executes complete 4-week mesocycle cycle from Week 1 to Week 4 and restarts cleanly', () => {
      let program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      expect(program.currentWeekNumber).toBe(1);
      expect(program.weeks[0].phase).toBe('accumulation');

      // Complete Week 1
      program.weeks[0].plannedWorkouts.forEach((w) => (w.status = 'completed'));
      const t1 = executeWeekTransition({ program, ledger: [] });
      expect(t1.nextWeekNumber).toBe(2);
      expect(t1.updatedProgram.weeks[1].phase).toBe('overload');
      program = t1.updatedProgram;

      // Complete Week 2
      program.weeks[1].plannedWorkouts.forEach((w) => (w.status = 'completed'));
      const t2 = executeWeekTransition({ program, ledger: [] });
      expect(t2.nextWeekNumber).toBe(3);
      expect(t2.updatedProgram.weeks[2].phase).toBe('peak');
      program = t2.updatedProgram;

      // Complete Week 3
      program.weeks[2].plannedWorkouts.forEach((w) => (w.status = 'completed'));
      const t3 = executeWeekTransition({ program, ledger: [] });
      expect(t3.nextWeekNumber).toBe(4);
      expect(t3.isDeloadStarting).toBe(true);
      expect(t3.updatedProgram.weeks[3].phase).toBe('deload');
      program = t3.updatedProgram;

      // Complete Week 4 (Deload)
      program.weeks[3].plannedWorkouts.forEach((w) => (w.status = 'completed'));
      const t4 = executeWeekTransition({ program, ledger: [] });
      expect(t4.isMesocycleComplete).toBe(true);
      expect(t4.nextWeekNumber).toBe(1);
      expect(t4.updatedProgram.currentWeekNumber).toBe(1);
      expect(t4.updatedProgram.weeks[0].status).toBe('active');
    });

    it('rejects advancement and remains idempotent when workouts are incomplete and forceAdvance is false', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);

      // Only 1 of 3 workouts completed
      program.weeks[0].plannedWorkouts[0].status = 'completed';

      const check = canAdvanceWeek(program, false);
      expect(check.ready).toBe(false);
      expect(check.completedCount).toBe(1);

      // 5 consecutive calls must remain on Week 1 without mutation
      let currentProg = program;
      for (let i = 0; i < 5; i++) {
        const res = executeWeekTransition({ program: currentProg, ledger: [], forceAdvance: false });
        expect(res.nextWeekNumber).toBe(1);
        expect(res.updatedProgram.currentWeekNumber).toBe(1);
        expect(res.updatedProgram.weeks[0].plannedWorkouts[1].status).toBe('scheduled'); // Not skipped
        currentProg = res.updatedProgram;
      }
    });

    it('applies Detraining Reset when inactivity exceeds 14 days and pauses overload', () => {
      const program = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4);
      program.weeks[0].plannedWorkouts.forEach((w) => (w.status = 'completed'));

      const nineteenDaysAgo = new Date(Date.now() - 19 * 24 * 3600 * 1000).toISOString();
      const inactiveLedger: WorkoutLedgerEntry[] = [
        {
          id: 'l_old',
          workoutId: 'w1',
          title: 'Prior Session',
          completedAt: nineteenDaysAgo,
          date: nineteenDaysAgo.split('T')[0],
          feltIntensity: 2,
          totalVolumeKg: 3000,
          exercises: [],
        },
      ];

      const res = executeWeekTransition({
        program,
        ledger: inactiveLedger,
        forceAdvance: true,
      });

      expect(res.isDetrainingReset).toBe(true);
      expect(res.overloadDirectives.length).toBe(0);
      expect(res.transitionReason).toContain('Detraining reset');
    });
  });

  // -------------------------------------------------------------------------
  // 4. Adaptation & Express Consolidation
  // -------------------------------------------------------------------------
  describe('Deterministic Adaptive Workout Consolidation', () => {
    it('consolidates missed session into Express 25-minute split with max 2 sets per movement', () => {
      const workout = INITIAL_WORKOUTS[0];
      const healthyProfile = { ...DEFAULT_USER_PROFILE, limitationsOrInjuries: [] };
      const adapted = adaptWorkoutPlan('Missed scheduled session yesterday', workout, healthyProfile, 'MISSED_SESSION_EXPRESS');

      expect(adapted.modifiedTitle).toContain('Express 25-Min Split');
      expect(adapted.adaptedExercises.length).toBeLessThanOrEqual(2);
      adapted.adaptedExercises.forEach((ex) => {
        expect(ex.sets.length).toBeLessThanOrEqual(2);
        expect(ex.restPeriodSeconds).toBe(60);
      });
    });

    it('substitutes overhead pressing for shoulder sparing without throwing error', () => {
      const workout = INITIAL_WORKOUTS[0];
      const adapted = adaptWorkoutPlan('Shoulder pain and impingement', workout, {
        ...DEFAULT_USER_PROFILE,
        limitationsOrInjuries: ['Shoulder impingement'],
      });

      expect(adapted.modifiedTitle).toContain('Shoulder Sparing');
      expect(adapted.details.some((d) => d.trigger.toLowerCase().includes('shoulder'))).toBe(true);
    });
  });
});
