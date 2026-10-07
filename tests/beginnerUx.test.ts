import { describe, it, expect } from 'vitest';
import { FITNESS_TERMS } from '../src/components/HowToUseView';
import { DEFAULT_USER_PROFILE, INITIAL_WORKOUTS, INITIAL_HABITS, INITIAL_DAILY_NUTRITION } from '../src/utils/initialData';

describe('Beginner-Friendly UX & How-To Integration', () => {
  it('includes comprehensive beginner-friendly fitness definitions for all mandatory terms', () => {
    const requiredTermKeys = [
      'rpe',
      'fatigue',
      'readiness',
      'acwr',
      'periodization',
      'accumulation',
      'intensification',
      'realization',
      'deload',
      'training-volume',
      'pr',
      'workout-ledger',
      'progressive-overload',
    ];

    const termIds = FITNESS_TERMS.map((t) => t.id);
    requiredTermKeys.forEach((key) => {
      expect(termIds).toContain(key);
    });

    // Every term must have simple, non-empty explanations and practical examples
    FITNESS_TERMS.forEach((term) => {
      expect(term.term.length).toBeGreaterThan(2);
      expect(term.shortDesc.length).toBeGreaterThan(10);
      expect(term.simpleExplanation.length).toBeGreaterThan(20);
      expect(term.practicalExample.length).toBeGreaterThan(10);
    });
  });

  it('provides safe, valid baseline user profile for first-time beginner start', () => {
    expect(DEFAULT_USER_PROFILE.name).toBeDefined();
    expect(DEFAULT_USER_PROFILE.age).toBeGreaterThan(0);
    expect(DEFAULT_USER_PROFILE.weightKg).toBeGreaterThan(0);
    expect(DEFAULT_USER_PROFILE.targetDailyCalories).toBeGreaterThan(1200);
    expect(DEFAULT_USER_PROFILE.availableEquipment.length).toBeGreaterThan(0);
    expect(DEFAULT_USER_PROFILE.daysAvailablePerWeek).toBeGreaterThanOrEqual(1);
  });

  it('ensures initial workouts contain beginner-executable exercise prescriptions with sets and reps', () => {
    expect(INITIAL_WORKOUTS.length).toBeGreaterThan(0);
    INITIAL_WORKOUTS.forEach((wk) => {
      expect(wk.exercises.length).toBeGreaterThan(0);
      wk.exercises.forEach((ex) => {
        expect(ex.sets.length).toBeGreaterThan(0);
        expect(ex.sets[0].targetReps).toBeGreaterThan(0);
        expect(ex.instructions.length).toBeGreaterThan(0);
      });
    });
  });

  it('provides valid habit consistency anchors with actionable streak counts', () => {
    expect(INITIAL_HABITS.length).toBeGreaterThan(0);
    INITIAL_HABITS.forEach((h) => {
      expect(h.title.length).toBeGreaterThan(0);
      expect(h.targetValue).toBeGreaterThan(0);
      expect(typeof h.weeklyHistory).toBe('object');
    });
  });

  it('provides initial daily nutrition structure with baseline macro values', () => {
    expect(INITIAL_DAILY_NUTRITION.targetCalories).toBeGreaterThan(1000);
    expect(INITIAL_DAILY_NUTRITION.targetProtein).toBeGreaterThan(50);
    expect(INITIAL_DAILY_NUTRITION.targetWaterMl).toBeGreaterThanOrEqual(1000);
    expect(INITIAL_DAILY_NUTRITION.meals.length).toBeGreaterThan(0);
  });
});
