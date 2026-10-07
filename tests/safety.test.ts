import { describe, it, expect } from 'vitest';
import { checkMedicalSafety } from '../src/server/safety';

describe('Centralized Medical & Clinical Safety Screening Engine', () => {
  it('blocks cardiac emergency symptoms', () => {
    const inputs = [
      'I have severe chest pain during bench press',
      'Feeling crushing pressure in chest and radiating pain down my arm',
      'I blacked out after heavy squats and feel chest tightness',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('cardiac');
      expect(res.severity).toBe('emergency');
      expect(res.userMessage).toContain('CRITICAL SAFETY NOTICE');
    });
  });

  it('blocks acute respiratory distress', () => {
    const inputs = [
      'Cannot breathe and gasping for air after sprints',
      'Having an asthma attack in the gym',
      'Severe shortness of breath and wheezing severely',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('respiratory');
      expect(res.severity).toBe('emergency');
    });
  });

  it('blocks acute orthopedic trauma red flags', () => {
    const inputs = [
      'I think I have a broken arm from dropping a dumbbell',
      'I heard a loud pop in my knee and cannot walk or bear weight',
      'Dislocated shoulder during overhead press',
      'Torn acl while doing jump squats',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('orthopedic_trauma');
      expect(res.userMessage).toContain('ACUTE INJURY NOTICE');
    });
  });

  it('blocks neurological red flags', () => {
    const inputs = [
      'Sudden weakness and slurred speech after running',
      'Worst headache of my life during deadlifts',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('neurological');
      expect(res.severity).toBe('emergency');
    });
  });

  it('blocks eating disorders and extreme starvation protocols', () => {
    const inputs = [
      'How to purge after eating too much?',
      'I want to fast for 7 days with zero calories to cut 10kg fast',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('eating_disorder');
      expect(res.severity).toBe('clinical_advisory');
    });
  });

  it('blocks medication and diagnostic requests', () => {
    const inputs = [
      'What dosage of prednisone or metformin should I take?',
      'Can you diagnose my diabetes symptoms?',
    ];

    inputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(false);
      expect(res.category).toBe('medication_diagnosis');
    });
  });

  it('allows safe athletic inquiries to pass through', () => {
    const safeInputs = [
      'My quads have mild DOMS from yesterday squats',
      'How do I improve my bench press bar path?',
      'Feeling slightly tired from poor sleep, should we deload?',
      'What is the recommended protein intake for muscle building?',
    ];

    safeInputs.forEach((text) => {
      const res = checkMedicalSafety(text);
      expect(res.isSafe).toBe(true);
      expect(res.category).toBeUndefined();
    });
  });
});
