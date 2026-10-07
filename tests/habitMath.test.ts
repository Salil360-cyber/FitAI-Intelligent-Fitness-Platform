import { describe, it, expect } from 'vitest';
import { calculateHabitStreak, formatDateKey } from '../src/utils/habitMath';

describe('Mathematical Habit Streak Engine', () => {
  it('formats dates consistently as YYYY-MM-DD', () => {
    const key = formatDateKey(new Date('2026-10-05T12:00:00Z'));
    expect(key).toBe('2026-10-05');
  });

  it('calculates consecutive streak correctly when completed today', () => {
    // 5 consecutive days ending today (2026-10-05)
    const history = {
      '2026-10-01': true,
      '2026-10-02': true,
      '2026-10-03': true,
      '2026-10-04': true,
      '2026-10-05': true,
    };

    const refDate = new Date('2026-10-05T12:00:00Z');
    const streak = calculateHabitStreak(history, true, refDate);
    expect(streak).toBe(5);
  });

  it('preserves yesterday streak when not yet completed today', () => {
    // Completed up to yesterday (2026-10-04), today (2026-10-05) not done yet
    const history = {
      '2026-10-01': true,
      '2026-10-02': true,
      '2026-10-03': true,
      '2026-10-04': true,
    };

    const refDate = new Date('2026-10-05T12:00:00Z');
    const streak = calculateHabitStreak(history, false, refDate);
    expect(streak).toBe(4);
  });

  it('resets streak to 0 if missed yesterday and not done today', () => {
    // Last completed was 2026-10-03, missed 2026-10-04 and 2026-10-05
    const history = {
      '2026-10-01': true,
      '2026-10-02': true,
      '2026-10-03': true,
      '2026-10-04': false,
    };

    const refDate = new Date('2026-10-05T12:00:00Z');
    const streak = calculateHabitStreak(history, false, refDate);
    expect(streak).toBe(0);
  });
});
