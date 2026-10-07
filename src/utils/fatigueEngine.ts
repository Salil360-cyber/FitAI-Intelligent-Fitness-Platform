import { WorkoutLedgerEntry, UserProfile, DailyNutrition } from '../types/fitness';
import {
  FatigueAnalysisResult,
  FatigueClassification,
  ReadinessResult,
  RecoveryClassification,
} from '../types/periodization';

/**
 * Calculates deterministic athlete fatigue based on verified Workout Ledger telemetry,
 * acute-to-chronic workload ratio (ACWR), exertion density, and lifestyle stressors.
 */
export function calculateAthleteFatigue(
  ledger: WorkoutLedgerEntry[],
  userProfile?: Partial<UserProfile>,
  refDate: Date = new Date()
): FatigueAnalysisResult {
  if (!Array.isArray(ledger) || ledger.length === 0) {
    return {
      score: 15,
      classification: 'low',
      recentVolumeKg: 0,
      averageRecentRpe: 3,
      consecutiveTrainingDays: 0,
      highExertionSessionsCount: 0,
      sleepFactor: 1.0,
      stressFactor: 1.0,
      insufficientData: true,
      recommendedAdjustment: 'none',
      summary: 'Baseline status: minimal recent training stress recorded in ledger.',
    };
  }

  const nowMs = refDate.getTime();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;
  const TWENTY_EIGHT_DAYS_MS = 28 * ONE_DAY_MS;

  // Filter sessions within acute (7 days) and chronic (28 days) windows
  const acuteSessions: WorkoutLedgerEntry[] = [];
  const chronicSessions: WorkoutLedgerEntry[] = [];

  for (const entry of ledger) {
    const entryDate = entry.completedAt ? new Date(entry.completedAt) : new Date(entry.date);
    const ageMs = nowMs - entryDate.getTime();
    if (ageMs >= 0 && ageMs <= SEVEN_DAYS_MS) {
      acuteSessions.push(entry);
    }
    if (ageMs >= 0 && ageMs <= TWENTY_EIGHT_DAYS_MS) {
      chronicSessions.push(entry);
    }
  }

  // Acute workload (last 7 days total volume)
  const acuteWorkloadKg = acuteSessions.reduce((sum, s) => sum + (s.totalVolumeKg || 0), 0);

  // High exertion sessions (RPE >= 4) in acute window
  const highExertionSessions = acuteSessions.filter((s) => (s.feltIntensity || 3) >= 4);
  const highExertionCount = highExertionSessions.length;

  // Average RPE across acute sessions
  const avgRpe =
    acuteSessions.length > 0
      ? acuteSessions.reduce((sum, s) => sum + (s.feltIntensity || 3), 0) / acuteSessions.length
      : 3.0;

  // Check consecutive training days leading up to refDate
  let consecutiveDays = 0;
  const loggedDates = new Set(
    ledger.map((s) => s.date || (s.completedAt ? s.completedAt.split('T')[0] : ''))
  );

  const cursor = new Date(refDate);
  for (let i = 0; i < 7; i++) {
    const dStr = cursor.toISOString().split('T')[0];
    if (loggedDates.has(dStr)) {
      consecutiveDays++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Chronic workload calculation (rolling 4-week weekly average)
  const chronicVolumeKg = chronicSessions.reduce((sum, s) => sum + (s.totalVolumeKg || 0), 0);
  const chronicWeeklyAvgKg = chronicVolumeKg / 4;

  let acwr: number | undefined = undefined;
  let insufficientData = false;

  // ACWR is valid only when athlete has at least 3 chronic sessions and non-zero baseline
  if (chronicSessions.length >= 3 && chronicWeeklyAvgKg > 500) {
    acwr = Math.round((acuteWorkloadKg / chronicWeeklyAvgKg) * 100) / 100;
  } else {
    insufficientData = true;
  }

  // Lifestyle modifiers
  const sleepHours = userProfile?.averageSleepHours ?? 7.5;
  const stressLevel = userProfile?.stressLevel ?? 'moderate';

  const sleepFactor = sleepHours < 6.0 ? 1.3 : sleepHours < 7.0 ? 1.15 : sleepHours >= 8.0 ? 0.9 : 1.0;
  const stressFactor = stressLevel === 'high' ? 1.25 : stressLevel === 'low' ? 0.9 : 1.0;

  // Calculate composite fatigue score (0 to 100)
  // Baseline from session frequency & volume:
  let baseScore = Math.min(40, acuteSessions.length * 9);

  // Exertion component (RPE 4/5 sessions)
  baseScore += highExertionCount * 14;

  // Consecutive days penalty
  if (consecutiveDays >= 3) {
    baseScore += (consecutiveDays - 2) * 10;
  }

  // ACWR penalty (if ACWR > 1.3)
  if (acwr !== undefined && acwr > 1.3) {
    baseScore += Math.min(25, (acwr - 1.3) * 50);
  }

  // Apply lifestyle multipliers
  let finalScore = Math.round(baseScore * sleepFactor * stressFactor);
  finalScore = Math.max(0, Math.min(100, finalScore));

  // Determine classification
  let classification: FatigueClassification = 'low';
  if (finalScore >= 86) {
    classification = 'critical';
  } else if (finalScore >= 66) {
    classification = 'high';
  } else if (finalScore >= 36) {
    classification = 'moderate';
  }

  // Recommended adjustment
  let recommendedAdjustment: 'none' | 'conservative_progression' | 'maintain' | 'proactive_deload' = 'none';
  let summary = '';

  switch (classification) {
    case 'critical':
      recommendedAdjustment = 'proactive_deload';
      summary = `Critical systemic fatigue (${finalScore}/100). Elevated high-exertion density or acute workload. Active recovery deload required.`;
      break;
    case 'high':
      recommendedAdjustment = 'maintain';
      summary = `High fatigue state (${finalScore}/100). Volume consolidation advised; overload progression paused.`;
      break;
    case 'moderate':
      recommendedAdjustment = highExertionCount >= 2 ? 'conservative_progression' : 'none';
      summary = `Moderate fatigue (${finalScore}/100). Stable workload tolerance; progress with standard microcycle rules.`;
      break;
    case 'low':
      recommendedAdjustment = 'none';
      summary = `Low systemic fatigue (${finalScore}/100). Favorable readiness for progressive overload.`;
      break;
  }

  return {
    score: finalScore,
    classification,
    recentVolumeKg: Math.round(acuteWorkloadKg),
    averageRecentRpe: Math.round(avgRpe * 10) / 10,
    consecutiveTrainingDays: consecutiveDays,
    highExertionSessionsCount: highExertionCount,
    sleepFactor,
    stressFactor,
    acwr,
    insufficientData,
    recommendedAdjustment,
    summary,
  };
}

/**
 * Calculates athlete readiness (0 to 100) combining sleep, hydration, and acute stress.
 */
export function calculateAthleteReadiness(
  userProfile?: Partial<UserProfile>,
  dailyNutrition?: Partial<DailyNutrition>,
  recentAvgRpe: number = 3
): ReadinessResult {
  const sleepHours = userProfile?.averageSleepHours ?? 7.5;
  const stress = userProfile?.stressLevel ?? 'moderate';

  const actualWater = dailyNutrition?.actualWaterMl ?? 0;
  const targetWater = dailyNutrition?.targetWaterMl ?? userProfile?.targetWaterMl ?? 3000;
  const hydrationPct = targetWater > 0 ? Math.min(100, Math.round((actualWater / targetWater) * 100)) : 100;

  // Sleep score (0 to 40 pts)
  let sleepPts = 30;
  if (sleepHours >= 8) sleepPts = 40;
  else if (sleepHours >= 7) sleepPts = 34;
  else if (sleepHours >= 6) sleepPts = 24;
  else sleepPts = 12;

  // Stress score (0 to 25 pts)
  let stressPts = 18;
  if (stress === 'low') stressPts = 25;
  else if (stress === 'moderate') stressPts = 18;
  else stressPts = 10;

  // Hydration score (0 to 20 pts)
  const hydrationPts = Math.round((hydrationPct / 100) * 20);

  // RPE penalty (0 to 15 pts)
  let rpePts = 15;
  if (recentAvgRpe >= 4.5) rpePts = 5;
  else if (recentAvgRpe >= 3.8) rpePts = 10;

  const totalScore = Math.max(0, Math.min(100, sleepPts + stressPts + hydrationPts + rpePts));

  let classification: RecoveryClassification = 'optimal';
  if (totalScore < 40) classification = 'severely_depleted';
  else if (totalScore < 60) classification = 'compromised';
  else if (totalScore < 75) classification = 'adequate';

  let summary = '';
  switch (classification) {
    case 'optimal':
      summary = `Optimal readiness (${totalScore}/100). Prime condition for peak overload and high work capacity.`;
      break;
    case 'adequate':
      summary = `Adequate readiness (${totalScore}/100). Solid baseline for scheduled training volume.`;
      break;
    case 'compromised':
      summary = `Compromised readiness (${totalScore}/100). Manage intensity and ensure adequate rest intervals.`;
      break;
    case 'severely_depleted':
      summary = `Severely depleted readiness (${totalScore}/100). Active recovery or restorative session advised.`;
      break;
  }

  return {
    score: totalScore,
    classification,
    sleepHours,
    stressLevel: stress,
    hydrationPct,
    summary,
  };
}
