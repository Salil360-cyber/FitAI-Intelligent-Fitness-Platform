import { Workout, FitnessGoal, ExperienceLevel, ExerciseSet } from './fitness';

export type PeriodizationPhaseType =
  | 'accumulation' // High work capacity, baseline volume, moderate intensity (RPE 6-7)
  | 'overload' // Increased volume/load, progressive overload (RPE 7-8)
  | 'peak' // Maximum planned intensity, peak microcycle stress (RPE 8-9)
  | 'deload'; // Active recovery, volume reduction -40%, load reduction -15% (RPE 5-6)

export type FatigueClassification = 'low' | 'moderate' | 'high' | 'critical';
export type RecoveryClassification = 'optimal' | 'adequate' | 'compromised' | 'severely_depleted';

export interface PhasePrescriptionRule {
  phase: PeriodizationPhaseType;
  volumeMultiplier: number; // e.g. 1.0, 1.10, 1.15, 0.60
  intensityMultiplier: number; // e.g. 1.0, 1.03, 1.06, 0.85
  targetRpeMin: number; // e.g. 6, 7, 8, 5
  targetRpeMax: number; // e.g. 7, 8, 9, 6
  setModifier: number; // e.g. 0, +1, +1, -1
  restModifierSeconds: number; // e.g. 0, 0, +15, +30
  notes: string;
}

export interface PeriodizedWeek {
  weekNumber: number; // 1-indexed (1, 2, 3, 4, etc.)
  title: string; // e.g. "Week 1: Baseline Accumulation"
  phase: PeriodizationPhaseType;
  isDeload: boolean;
  targetVolumeKg?: number;
  actualVolumeKg?: number;
  targetRpeRange: [number, number];
  status: 'upcoming' | 'active' | 'completed' | 'skipped';
  startDate?: string;
  completedDate?: string;
  plannedWorkouts: Workout[];
}

export interface MesocycleConfig {
  id: string;
  name: string;
  totalWeeks: number; // Extensible: 4, 6, 8, etc.
  focus: FitnessGoal;
  deloadWeekNumbers: number[]; // e.g. [4] for 4-week, [6] for 6-week, [4, 8] for 8-week
  progressionScheme: 'linear' | 'wave_undulating' | 'step_loading';
}

export interface PeriodizationProgram {
  id: string;
  version: number;
  name: string;
  goal: FitnessGoal;
  experienceLevel: ExperienceLevel;
  mesocycle: MesocycleConfig;
  weeks: PeriodizedWeek[];
  currentWeekNumber: number; // 1-indexed (1..totalWeeks)
  currentWorkoutId: string;
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface OverloadDirective {
  exerciseId: string;
  exerciseName: string;
  action: 'increase_load' | 'increase_reps' | 'maintain' | 'reduce_fatigue';
  loadDeltaKg: number;
  repsDelta: number;
  rationale: string;
}

export interface FatigueAnalysisResult {
  score: number; // 0 to 100
  classification: FatigueClassification;
  recentVolumeKg: number;
  averageRecentRpe: number;
  consecutiveTrainingDays: number;
  highExertionSessionsCount: number; // Sessions with RPE >= 4
  sleepFactor: number;
  stressFactor: number;
  acwr?: number;
  insufficientData: boolean;
  recommendedAdjustment: 'none' | 'conservative_progression' | 'maintain' | 'proactive_deload';
  summary: string;
}

export interface ReadinessResult {
  score: number; // 0 to 100
  classification: RecoveryClassification;
  sleepHours: number;
  stressLevel: 'low' | 'moderate' | 'high';
  hydrationPct: number;
  summary: string;
}

export interface WeekTransitionState {
  lastEvaluatedDate: string; // YYYY-MM-DD
  completedSessionCount: number;
  missedSessionCount: number;
  readinessScore: number; // 0 to 100
  fatigueClassification: FatigueClassification;
}

export interface WeekTransitionResult {
  nextWeekNumber: number;
  isMesocycleComplete: boolean;
  isDeloadStarting: boolean;
  isDetrainingReset: boolean;
  transitionReason: string;
  overloadDirectives: OverloadDirective[];
  fatigueReport: FatigueAnalysisResult;
  readinessReport: ReadinessResult;
  updatedProgram: PeriodizationProgram;
}
