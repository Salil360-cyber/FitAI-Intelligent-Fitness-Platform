/**
 * Pure mathematical utilities for habit tracking, consecutive streaks, and adherence.
 */

export function formatDateKey(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates current active streak in consecutive calendar days.
 * - If habit is completed today, streak includes today and all contiguous past days.
 * - If habit is not completed today, streak reflects the unbroken chain up through yesterday.
 * - Any gap breaks the streak. Multiple clicks on the same day never inflate the streak.
 */
export function calculateHabitStreak(
  history: Record<string, boolean>,
  completedToday?: boolean,
  refDate: Date = new Date()
): number {
  const todayKey = formatDateKey(refDate);
  const isDoneToday =
    completedToday !== undefined ? completedToday : Boolean(history[todayKey]);

  let streak = 0;
  const cursor = new Date(refDate);

  if (isDoneToday) {
    streak = 1;
    // Step back to yesterday and walk contiguous history
    cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const key = formatDateKey(cursor);
      if (history[key]) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
  } else {
    // Today not yet complete: check if an active streak from yesterday exists
    cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const key = formatDateKey(cursor);
      if (history[key]) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
  }

  return streak;
}

/**
 * Calculates adherence rate over a specified number of days (default 7).
 */
export function calculateAdherenceRate(
  history: Record<string, boolean>,
  days: number = 7,
  refDate: Date = new Date()
): number {
  if (days <= 0) return 0;
  let completed = 0;
  const cursor = new Date(refDate);

  for (let i = 0; i < days; i++) {
    const key = formatDateKey(cursor);
    if (history[key]) completed++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return Math.round((completed / days) * 100);
}
