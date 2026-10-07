import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  Workout,
  DailyNutrition,
  Habit,
  ProgressLog,
  PersonalRecord,
  ChatMessage,
  AIInsight,
  AdaptiveSuggestion,
  ExerciseSet,
  Meal,
  WorkoutLedgerEntry,
} from '../types/fitness';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_WORKOUTS,
  INITIAL_DAILY_NUTRITION,
  INITIAL_HABITS,
  INITIAL_PROGRESS_LOGS,
  INITIAL_PERSONAL_RECORDS,
  INITIAL_AI_INSIGHTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_ADAPTIVE_SUGGESTION,
} from '../utils/initialData';
import { calculateHabitStreak, formatDateKey } from '../utils/habitMath';
import { generateMealsForDiet, calculateProtocolMacros } from '../utils/nutritionPresets';
import { checkAndPerformDailyNutritionRollover } from '../utils/nutritionRollover';
import { migrateLegacyWorkoutsToLedger } from '../utils/workoutLedger';
import {
  PeriodizationProgram,
  FatigueAnalysisResult,
  ReadinessResult,
  WeekTransitionResult,
} from '../types/periodization';
import { createPeriodizationProgram } from '../utils/periodizationEngine';
import { calculateAthleteFatigue, calculateAthleteReadiness } from '../utils/fatigueEngine';
import { executeWeekTransition } from '../utils/weekTransitionEngine';

export type NavigationTab =
  | 'dashboard'
  | 'workouts'
  | 'nutrition'
  | 'habits'
  | 'progress'
  | 'profile'
  | 'coach'
  | 'help';

interface FitnessContextType {
  user: UserProfile;
  isAuthenticated: boolean;
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  activeWorkoutPlayerOpen: boolean;
  setActiveWorkoutPlayerOpen: (open: boolean) => void;
  activeWorkout: Workout | null;
  workouts: Workout[];
  workoutLedger: WorkoutLedgerEntry[];
  nutrition: DailyNutrition;
  habits: Habit[];
  progressLogs: ProgressLog[];
  personalRecords: PersonalRecord[];
  chatMessages: ChatMessage[];
  aiInsights: AIInsight[];
  adaptiveSuggestion: AdaptiveSuggestion | null;
  isAiTyping: boolean;
  periodizationProgram: PeriodizationProgram;
  fatigueReport: FatigueAnalysisResult;
  readinessReport: ReadinessResult;

  // Actions
  login: (name?: string, email?: string) => void;
  logout: () => void;
  completeOnboarding: (profile: Partial<UserProfile>) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  startWorkout: (workoutId: string) => void;
  completeWorkout: (workoutId: string, feltIntensity?: 1 | 2 | 3 | 4 | 5) => void;
  skipWorkout: (workoutId: string) => void;
  updateExerciseSet: (
    workoutId: string,
    exerciseId: string,
    setNumber: number,
    data: Partial<ExerciseSet>
  ) => void;
  adaptWorkout: (workoutId: string, reason: string, triggerType?: string) => Promise<void>;
  logWater: (amountMl: number) => void;
  toggleMealCompleted: (mealId: string) => void;
  addCustomMeal: (meal: Omit<Meal, 'id' | 'completed'>) => void;
  toggleHabit: (habitId: string) => void;
  addHabit: (title: string, category: Habit['category'], targetValue: number, unit: string) => void;
  logWeight: (weightKg: number, notes?: string) => void;
  addPersonalRecord: (record: Omit<PersonalRecord, 'id' | 'achievedDate'>) => void;
  sendChatMessage: (text: string) => Promise<void>;
  dismissAdaptiveSuggestion: () => void;
  applyAdaptiveSuggestion: () => void;
  refreshAiInsights: () => Promise<void>;
  advancePeriodizationWeek: (force?: boolean) => WeekTransitionResult | null;
  setMesocycleDuration: (totalWeeks: 4 | 6 | 8) => void;
  resetToDefaults: () => void;
}

const FitnessContext = createContext<FitnessContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'fitai_user_v1',
  WORKOUTS: 'fitai_workouts_v1',
  WORKOUT_LEDGER: 'fitai_workout_ledger_v1',
  PERIODIZATION: 'fitai_periodization_v1',
  NUTRITION: 'fitai_nutrition_v1',
  HABITS: 'fitai_habits_v1',
  PROGRESS: 'fitai_progress_v1',
  RECORDS: 'fitai_records_v1',
  CHATS: 'fitai_chats_v1',
  INSIGHTS: 'fitai_insights_v1',
  ADAPTIVE: 'fitai_adaptive_v1',
  AUTH: 'fitai_auth_v1',
};

export const FitnessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUTH);
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false);
  const [activeWorkoutPlayerOpen, setActiveWorkoutPlayerOpen] = useState<boolean>(false);
  const [activeWorkoutId, setActiveWorkoutId] = useState<string | null>(null);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : DEFAULT_USER_PROFILE;
  });

  const [periodizationProgram, setPeriodizationProgram] = useState<PeriodizationProgram>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PERIODIZATION);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.weeks) && parsed.weeks.length > 0) {
          return parsed;
        }
      } catch {
        // Fall through
      }
    }
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    const initialUser: UserProfile = savedUser ? JSON.parse(savedUser) : DEFAULT_USER_PROFILE;
    return createPeriodizationProgram(initialUser, 4, INITIAL_WORKOUTS);
  });

  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const savedProg = localStorage.getItem(STORAGE_KEYS.PERIODIZATION);
    if (savedProg) {
      try {
        const parsed = JSON.parse(savedProg);
        const curr = parsed.weeks?.find((w: any) => w.weekNumber === parsed.currentWeekNumber);
        if (curr && Array.isArray(curr.plannedWorkouts) && curr.plannedWorkouts.length > 0) {
          return curr.plannedWorkouts;
        }
      } catch {
        // Fall through
      }
    }
    const saved = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    return saved ? JSON.parse(saved) : INITIAL_WORKOUTS;
  });

  const [workoutLedger, setWorkoutLedger] = useState<WorkoutLedgerEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WORKOUT_LEDGER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        // Corrupted JSON - proceed to check legacy workouts
      }
    }

    // Ledger is empty: inspect legacy fitai_workouts_v1 for genuinely completed workouts
    const savedWorkouts = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (savedWorkouts) {
      try {
        const parsedWorkouts = JSON.parse(savedWorkouts);
        if (Array.isArray(parsedWorkouts) && parsedWorkouts.length > 0) {
          const migrated = migrateLegacyWorkoutsToLedger(parsedWorkouts);
          if (migrated.length > 0) {
            localStorage.setItem(STORAGE_KEYS.WORKOUT_LEDGER, JSON.stringify(migrated));
            return migrated;
          }
        }
      } catch {
        return [];
      }
    }

    return [];
  });

  const [nutrition, setNutrition] = useState<DailyNutrition>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NUTRITION);
    const initialRaw: DailyNutrition = saved ? JSON.parse(saved) : INITIAL_DAILY_NUTRITION;
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    const initialUser: UserProfile = savedUser ? JSON.parse(savedUser) : DEFAULT_USER_PROFILE;
    return checkAndPerformDailyNutritionRollover(initialRaw, initialUser, formatDateKey());
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HABITS);
    const rawList: Habit[] = saved ? JSON.parse(saved) : INITIAL_HABITS;
    const todayKey = formatDateKey();
    return rawList.map((h) => {
      const isDoneToday = Boolean(h.weeklyHistory[todayKey]);
      return {
        ...h,
        completedToday: isDoneToday,
        currentValue: isDoneToday ? h.targetValue : 0,
        streakDays: calculateHabitStreak(h.weeklyHistory, isDoneToday),
      };
    });
  });

  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    return saved ? JSON.parse(saved) : INITIAL_PROGRESS_LOGS;
  });

  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
    return saved ? JSON.parse(saved) : INITIAL_PERSONAL_RECORDS;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHATS);
    return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
  });

  const [aiInsights, setAiInsights] = useState<AIInsight[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INSIGHTS);
    return saved ? JSON.parse(saved) : INITIAL_AI_INSIGHTS;
  });

  const [adaptiveSuggestion, setAdaptiveSuggestion] = useState<AdaptiveSuggestion | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ADAPTIVE);
    return saved ? JSON.parse(saved) : INITIAL_ADAPTIVE_SUGGESTION;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WORKOUT_LEDGER, JSON.stringify(workoutLedger));
  }, [workoutLedger]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(nutrition));
  }, [nutrition]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PERIODIZATION, JSON.stringify(periodizationProgram));
  }, [periodizationProgram]);

  // Automatic daily rollover listener for midnight transitions and app re-focus
  useEffect(() => {
    const checkRollover = () => {
      const todayKey = formatDateKey();
      setNutrition((prev) => checkAndPerformDailyNutritionRollover(prev, user, todayKey));
      setHabits((prev) =>
        prev.map((h) => {
          const isDoneToday = Boolean(h.weeklyHistory[todayKey]);
          return {
            ...h,
            completedToday: isDoneToday,
            currentValue: isDoneToday ? h.targetValue : 0,
            streakDays: calculateHabitStreak(h.weeklyHistory, isDoneToday),
          };
        })
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkRollover();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const interval = setInterval(checkRollover, 60000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressLogs));
  }, [progressLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(personalRecords));
  }, [personalRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(aiInsights));
  }, [aiInsights]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADAPTIVE, JSON.stringify(adaptiveSuggestion));
  }, [adaptiveSuggestion]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  const activeWorkout = workouts.find((w) => w.id === activeWorkoutId) || null;

  const fatigueReport = calculateAthleteFatigue(workoutLedger, user);
  const readinessReport = calculateAthleteReadiness(user, nutrition, fatigueReport.averageRecentRpe);

  const advancePeriodizationWeek = (force = false): WeekTransitionResult | null => {
    const result = executeWeekTransition({
      program: periodizationProgram,
      ledger: workoutLedger,
      userProfile: user,
      dailyNutrition: nutrition,
      forceAdvance: force,
    });

    setPeriodizationProgram(result.updatedProgram);
    const nextWeek = result.updatedProgram.weeks.find(
      (w) => w.weekNumber === result.updatedProgram.currentWeekNumber
    );
    if (nextWeek && nextWeek.plannedWorkouts && nextWeek.plannedWorkouts.length > 0) {
      setWorkouts(nextWeek.plannedWorkouts);
    }
    return result;
  };

  const setMesocycleDuration = (totalWeeks: 4 | 6 | 8) => {
    const newProg = createPeriodizationProgram(user, totalWeeks, INITIAL_WORKOUTS);
    setPeriodizationProgram(newProg);
    const activeWeek = newProg.weeks[0];
    if (activeWeek && activeWeek.plannedWorkouts) {
      setWorkouts(activeWeek.plannedWorkouts);
    }
  };

  const login = (name = 'Alex Rivera', email = 'alex.rivera@example.com') => {
    setIsAuthenticated(true);
    setUser((prev) => ({ ...prev, name, email }));
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const nextUser = { ...prev, ...updates };

      // Recalibrate nutritional parameters if weight, goal, or diet changed
      if (updates.weightKg !== undefined || updates.goal !== undefined || updates.dietaryPreference !== undefined) {
        // If weight or goal changed, recompute baseline calories.
        // If only dietary preference changed, strictly preserve the user's existing targetDailyCalories!
        const preserveCalories = (updates.weightKg === undefined && updates.goal === undefined)
          ? nextUser.targetDailyCalories
          : undefined;

        const macros = calculateProtocolMacros(
          nextUser.dietaryPreference,
          nextUser.weightKg,
          nextUser.goal,
          preserveCalories
        );

        nextUser.targetDailyCalories = macros.calories;
        nextUser.targetProteinG = macros.proteinG;
        nextUser.targetCarbsG = macros.carbsG;
        nextUser.targetFatG = macros.fatG;
        nextUser.targetWaterMl = macros.waterMl;

        setNutrition((prevNut) => ({
          ...prevNut,
          targetCalories: macros.calories,
          targetProtein: macros.proteinG,
          targetCarbs: macros.carbsG,
          targetFat: macros.fatG,
          targetWaterMl: macros.waterMl,
          meals: generateMealsForDiet(nextUser.dietaryPreference, macros.calories, macros.proteinG),
        }));
      }

      return nextUser;
    });
  };

  const completeOnboarding = (profileData: Partial<UserProfile>) => {
    const updated = {
      ...user,
      ...profileData,
      onboardingCompleted: true,
    };
    
    // Recalculate baseline macros and water dynamically according to goal and dietary protocol
    const macros = calculateProtocolMacros(
      updated.dietaryPreference,
      updated.weightKg,
      updated.goal
    );

    updated.targetDailyCalories = macros.calories;
    updated.targetProteinG = macros.proteinG;
    updated.targetCarbsG = macros.carbsG;
    updated.targetFatG = macros.fatG;
    updated.targetWaterMl = macros.waterMl;

    setUser(updated);
    // Regenerate daily nutrition meals to match user's chosen dietary preference & scaled protocol macros
    setNutrition({
      date: new Date().toISOString().split('T')[0],
      targetCalories: macros.calories,
      targetProtein: macros.proteinG,
      targetCarbs: macros.carbsG,
      targetFat: macros.fatG,
      targetWaterMl: macros.waterMl,
      actualWaterMl: 0,
      meals: generateMealsForDiet(updated.dietaryPreference, macros.calories, macros.proteinG),
    });

    setOnboardingOpen(false);
    setCurrentTab('dashboard');

    // Add welcoming AI message
    const welcomeMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'assistant',
      text: `Welcome to FITAI, ${updated.name}! I have generated your customized program based on your goal (${updated.goal.replace('_', ' ')}), training level (${updated.experienceLevel}), and ${updated.daysAvailablePerWeek} days/week availability. Your daily nutrition targets are calibrated to ${macros.calories} kcal, ${macros.proteinG}g protein, ${macros.carbsG}g carbs, and ${macros.fatG}g fat under your ${updated.dietaryPreference} protocol.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, welcomeMsg]);
  };

  const startWorkout = (workoutId: string) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === workoutId ? { ...w, status: 'in_progress' } : w
      )
    );
    setActiveWorkoutId(workoutId);
    setActiveWorkoutPlayerOpen(true);
  };

  const completeWorkout = (workoutId: string, feltIntensity: 1 | 2 | 3 | 4 | 5 = 3) => {
    const targetWorkout = workouts.find((w) => w.id === workoutId);
    if (!targetWorkout || targetWorkout.status === 'completed') {
      setActiveWorkoutPlayerOpen(false);
      return;
    }

    const now = new Date().toISOString();
    let computedVolumeKg = 0;

    if (targetWorkout) {
      targetWorkout.exercises.forEach((ex) => {
        ex.sets.forEach((s) => {
          const weight = s.actualWeightKg ?? s.targetWeightKg ?? 0;
          const reps = s.actualReps ?? s.targetReps ?? 0;
          computedVolumeKg += weight * reps;
        });
      });

      const totalVol = Math.round(computedVolumeKg);

      // P0-1: Append-only immutable workout history ledger entry
      const ledgerEntry: WorkoutLedgerEntry = {
        id: `ledger_${Date.now()}_${targetWorkout.id}`,
        workoutId: targetWorkout.id,
        title: targetWorkout.title,
        dayOfWeek: targetWorkout.dayOfWeek,
        completedAt: now,
        date: now.split('T')[0],
        feltIntensity,
        totalVolumeKg: totalVol,
        exercises: JSON.parse(
          JSON.stringify(
            targetWorkout.exercises.map((e) => ({
              ...e,
              completed: true,
              sets: e.sets.map((s) => ({ ...s, completed: true })),
            }))
          )
        ),
        notes: targetWorkout.notes,
        adaptationDetails: targetWorkout.adaptationDetails
          ? [...targetWorkout.adaptationDetails]
          : undefined,
      };

      setWorkoutLedger((prev) => [...prev, ledgerEntry]);
    }

    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id === workoutId) {
          return {
            ...w,
            status: 'completed',
            completedAt: now,
            feltIntensity,
            totalVolumeKg: Math.round(computedVolumeKg),
            exercises: w.exercises.map((e) => ({
              ...e,
              completed: true,
              sets: e.sets.map((s) => ({ ...s, completed: true })),
            })),
          };
        }
        return w;
      })
    );

    setPeriodizationProgram((prevProg) => {
      const weekIdx = prevProg.weeks.findIndex((w) => w.weekNumber === prevProg.currentWeekNumber);
      if (weekIdx === -1) return prevProg;

      const updatedWeek = {
        ...prevProg.weeks[weekIdx],
        plannedWorkouts: prevProg.weeks[weekIdx].plannedWorkouts.map((w) => {
          if (w.id === workoutId) {
            return {
              ...w,
              status: 'completed' as const,
              completedAt: now,
              feltIntensity,
              totalVolumeKg: Math.round(computedVolumeKg),
              exercises: w.exercises.map((e) => ({
                ...e,
                completed: true,
                sets: e.sets.map((s) => ({ ...s, completed: true })),
              })),
            };
          }
          return w;
        }),
      };

      const updatedWeeks = [...prevProg.weeks];
      updatedWeeks[weekIdx] = updatedWeek;
      return { ...prevProg, weeks: updatedWeeks, updatedAt: now };
    });

    // Adaptive closed-loop trigger for future workouts based on RPE feedback
    if (feltIntensity >= 4) {
      setAdaptiveSuggestion({
        id: `adapt_${Date.now()}`,
        triggerType: 'FATIGUE_DELOAD',
        reason: `Previous session logged at high exertion (RPE ${feltIntensity}/5) with elevated muscular/CNS fatigue`,
        recommendation: `High systemic exertion was logged in your last session (RPE ${feltIntensity}/5). The adaptive engine recommends reducing working sets by 1 per movement, lowering working loads by 15-20%, and extending rest periods to optimize recovery and prevent overtraining.`,
        actionLabel: 'Apply Recovery Deload',
        actionType: 'deload',
      });
    } else if (feltIntensity === 1 || feltIntensity === 2) {
      setAdaptiveSuggestion({
        id: `adapt_${Date.now()}`,
        triggerType: 'RPE_INTENSIFY',
        reason: `Previous session logged with low exertion (RPE ${feltIntensity}/5)`,
        recommendation: `Your last workout felt light (RPE ${feltIntensity}/5). Neuromuscular readiness is elevated. You have capacity for progressive overload: add 2.5kg micro-load to primary compound lifts or 1-2 reps to accessory movements.`,
        actionLabel: 'Intensify Next Session',
        actionType: 'intensify',
      });
    }

    // Update habit for workout with true mathematical date streak calculation
    setHabits((prev) =>
      prev.map((h) => {
        if (h.category === 'workout') {
          const today = formatDateKey();
          const nextHistory = { ...h.weeklyHistory, [today]: true };
          const streak = calculateHabitStreak(nextHistory, true);
          return {
            ...h,
            completedToday: true,
            currentValue: 1,
            streakDays: streak,
            weeklyHistory: nextHistory,
          };
        }
        return h;
      })
    );

    // Log progress with grounded metrics
    const today = formatDateKey();
    const habitRate = habits.length > 0
      ? Math.round((habits.filter((h) => h.completedToday).length / habits.length) * 100)
      : 100;
    setProgressLogs((prev) => {
      const existing = prev.find((p) => p.date === today);
      if (existing) {
        return prev.map((p) =>
          p.date === today
            ? {
                ...p,
                workoutsCompleted: p.workoutsCompleted + 1,
                habitCompletionRate: habitRate,
              }
            : p
        );
      }
      return [
        ...prev,
        {
          id: `pl_${Date.now()}`,
          date: today,
          weightKg: user.weightKg,
          workoutsCompleted: 1,
          habitCompletionRate: habitRate,
          sleepHours: user.averageSleepHours,
          energyLevel: feltIntensity >= 4 ? 6 : feltIntensity <= 2 ? 9 : 8,
        },
      ];
    });

    setActiveWorkoutPlayerOpen(false);
  };

  const skipWorkout = (workoutId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === workoutId ? { ...w, status: 'skipped' } : w))
    );

    setPeriodizationProgram((prevProg) => {
      const weekIdx = prevProg.weeks.findIndex((w) => w.weekNumber === prevProg.currentWeekNumber);
      if (weekIdx === -1) return prevProg;

      const updatedWeek = {
        ...prevProg.weeks[weekIdx],
        plannedWorkouts: prevProg.weeks[weekIdx].plannedWorkouts.map((w) =>
          w.id === workoutId ? { ...w, status: 'skipped' as const } : w
        ),
      };
      const updatedWeeks = [...prevProg.weeks];
      updatedWeeks[weekIdx] = updatedWeek;
      return { ...prevProg, weeks: updatedWeeks };
    });

    setActiveWorkoutPlayerOpen(false);

    // Adaptive closed-loop trigger for missed session
    setAdaptiveSuggestion({
      id: `adapt_${Date.now()}`,
      triggerType: 'MISSED_SESSION_EXPRESS',
      reason: `Missed scheduled training session`,
      recommendation: `A scheduled training session was missed. Rather than cramming missed volume into one day, FITAI recommends consolidating your next session into an Express 25-minute split focusing strictly on primary compound movements (2 working sets each).`,
      actionLabel: 'Apply Express Split',
      actionType: 'reschedule',
    });
  };

  const updateExerciseSet = (
    workoutId: string,
    exerciseId: string,
    setNumber: number,
    data: Partial<ExerciseSet>
  ) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w;
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const updatedSets = ex.sets.map((s) =>
              s.setNumber === setNumber ? { ...s, ...data } : s
            );
            const allSetsCompleted = updatedSets.every((s) => s.completed);
            return {
              ...ex,
              sets: updatedSets,
              completed: allSetsCompleted,
            };
          }),
        };
      })
    );

    setPeriodizationProgram((prevProg) => {
      const weekIdx = prevProg.weeks.findIndex((w) => w.weekNumber === prevProg.currentWeekNumber);
      if (weekIdx === -1) return prevProg;

      const updatedWeek = {
        ...prevProg.weeks[weekIdx],
        plannedWorkouts: prevProg.weeks[weekIdx].plannedWorkouts.map((w) => {
          if (w.id !== workoutId) return w;
          return {
            ...w,
            exercises: w.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex;
              const updatedSets = ex.sets.map((s) =>
                s.setNumber === setNumber ? { ...s, ...data } : s
              );
              return {
                ...ex,
                sets: updatedSets,
                completed: updatedSets.every((s) => s.completed),
              };
            }),
          };
        }),
      };
      const updatedWeeks = [...prevProg.weeks];
      updatedWeeks[weekIdx] = updatedWeek;
      return { ...prevProg, weeks: updatedWeeks };
    });
  };

  const adaptWorkout = async (workoutId: string, reason: string, triggerType?: string) => {
    const targetWorkout = workouts.find((w) => w.id === workoutId);
    if (!targetWorkout) return;

    try {
      const res = await fetch('/api/ai/adapt-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason,
          triggerType,
          workout: targetWorkout,
          userProfile: user,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        if (json.safetyTriggered && json.error) {
          setWorkouts((prev) =>
            prev.map((w) => {
              if (w.id === workoutId) {
                return {
                  ...w,
                  notes: `${w.notes} · SAFETY INTERVENTION: ${json.error}`,
                };
              }
              return w;
            })
          );
        }
        return;
      }

      if (json.data) {
        setWorkouts((prev) =>
          prev.map((w) => {
            if (w.id === workoutId) {
              return {
                ...w,
                title: json.data.modifiedTitle || `${w.title} (Adapted)`,
                notes: `${w.notes} · ${json.data.adaptationNotes || 'AI adapted'}`,
                exercises: json.data.adaptedExercises || w.exercises,
                adaptationDetails: json.data.details || [],
              };
            }
            return w;
          })
        );

        setPeriodizationProgram((prevProg) => {
          const weekIdx = prevProg.weeks.findIndex((w) => w.weekNumber === prevProg.currentWeekNumber);
          if (weekIdx === -1) return prevProg;

          const updatedWeek = {
            ...prevProg.weeks[weekIdx],
            plannedWorkouts: prevProg.weeks[weekIdx].plannedWorkouts.map((w) => {
              if (w.id === workoutId) {
                return {
                  ...w,
                  title: json.data.modifiedTitle || `${w.title} (Adapted)`,
                  notes: `${w.notes} · ${json.data.adaptationNotes || 'AI adapted'}`,
                  exercises: json.data.adaptedExercises || w.exercises,
                  adaptationDetails: json.data.details || [],
                };
              }
              return w;
            }),
          };
          const updatedWeeks = [...prevProg.weeks];
          updatedWeeks[weekIdx] = updatedWeek;
          return { ...prevProg, weeks: updatedWeeks };
        });
      }
    } catch (e) {
      console.error('Failed to adapt workout:', e);
    }
  };

  const logWater = (amountMl: number) => {
    if (!Number.isFinite(amountMl) || amountMl <= 0) return;
    const safeAmount = Math.min(5000, Math.round(amountMl));

    setNutrition((prev) => {
      const newWater = Math.min(prev.targetWaterMl * 2, prev.actualWaterMl + safeAmount);
      return {
        ...prev,
        actualWaterMl: newWater,
      };
    });

    setHabits((prev) =>
      prev.map((h) => {
        if (h.category === 'hydration') {
          const todayKey = formatDateKey();
          const newCurrent = h.currentValue + safeAmount;
          const completed = newCurrent >= h.targetValue;
          const nextHistory = {
            ...h.weeklyHistory,
            [todayKey]: completed,
          };
          const streak = calculateHabitStreak(nextHistory, completed);
          return {
            ...h,
            currentValue: newCurrent,
            completedToday: completed,
            streakDays: streak,
            weeklyHistory: nextHistory,
          };
        }
        return h;
      })
    );
  };

  const toggleMealCompleted = (mealId: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setNutrition((prev) => ({
      ...prev,
      meals: prev.meals.map((m) =>
        m.id === mealId
          ? {
              ...m,
              completed: !m.completed,
              completedAt: !m.completed ? nowTime : undefined,
            }
          : m
      ),
    }));
  };

  const addCustomMeal = (mealData: Omit<Meal, 'id' | 'completed'>) => {
    const newMeal: Meal = {
      ...mealData,
      id: `m_${Date.now()}`,
      completed: true,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setNutrition((prev) => ({
      ...prev,
      meals: [...prev.meals, newMeal],
    }));
  };

  const toggleHabit = (habitId: string) => {
    const today = formatDateKey();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          const nextState = !h.completedToday;
          const nextHistory = {
            ...h.weeklyHistory,
            [today]: nextState,
          };
          // True contiguous calendar streak calculation
          const streak = calculateHabitStreak(nextHistory, nextState);
          return {
            ...h,
            completedToday: nextState,
            currentValue: nextState ? h.targetValue : 0,
            streakDays: streak,
            weeklyHistory: nextHistory,
          };
        }
        return h;
      })
    );
  };

  const addHabit = (
    title: string,
    category: Habit['category'],
    targetValue: number,
    unit: string
  ) => {
    const newHabit: Habit = {
      id: `hb_${Date.now()}`,
      title,
      category,
      targetValue,
      currentValue: 0,
      unit,
      streakDays: 0,
      completedToday: false,
      weeklyHistory: {},
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const logWeight = (weightKg: number, notes?: string) => {
    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400) return;
    const safeWeight = Math.round(weightKg * 10) / 10;
    const today = new Date().toISOString().split('T')[0];
    setUser((prev) => ({ ...prev, weightKg: safeWeight }));
    setProgressLogs((prev) => {
      const idx = prev.findIndex((p) => p.date === today);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], weightKg: safeWeight, notes: notes || copy[idx].notes };
        return copy;
      }
      return [
        ...prev,
        {
          id: `pl_${Date.now()}`,
          date: today,
          weightKg: safeWeight,
          workoutsCompleted: 1,
          habitCompletionRate: 85,
          sleepHours: user.averageSleepHours,
          energyLevel: 8,
          notes,
        },
      ];
    });
  };

  const addPersonalRecord = (record: Omit<PersonalRecord, 'id' | 'achievedDate'>) => {
    if (!record.exerciseName?.trim()) return;
    const safeWeight = Number.isFinite(record.weightKg) && record.weightKg > 0 ? Math.round(record.weightKg * 10) / 10 : 0;
    const safeReps = Number.isFinite(record.reps) && record.reps > 0 ? Math.round(record.reps) : 1;
    if (safeWeight <= 0) return;

    const newPR: PersonalRecord = {
      ...record,
      exerciseName: record.exerciseName.trim(),
      weightKg: safeWeight,
      reps: safeReps,
      previousRecordKg: record.previousRecordKg && Number.isFinite(record.previousRecordKg) && record.previousRecordKg > 0
        ? Math.round(record.previousRecordKg * 10) / 10
        : undefined,
      id: `pr_${Date.now()}`,
      achievedDate: new Date().toISOString().split('T')[0],
    };
    setPersonalRecords((prev) => [newPR, ...prev]);
  };

  const sendChatMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsAiTyping(true);

    try {
      const currentWorkout = workouts[0] || null;
      const completedMeals = nutrition.meals.filter((m) => m.completed);
      const consumedCalories = completedMeals.reduce((sum, m) => sum + m.calories, 0);
      const consumedProtein = completedMeals.reduce((sum, m) => sum + m.proteinG, 0);
      const consumedCarbs = completedMeals.reduce((sum, m) => sum + m.carbsG, 0);
      const consumedFat = completedMeals.reduce((sum, m) => sum + m.fatG, 0);

      const nutritionSummary = {
        targetCalories: nutrition.targetCalories,
        consumedCalories,
        targetProtein: nutrition.targetProtein,
        consumedProtein,
        targetCarbs: nutrition.targetCarbs,
        consumedCarbs,
        targetFat: nutrition.targetFat,
        consumedFat,
        mealsLogged: completedMeals.map((m) => `${m.name} (${m.proteinG}g protein)`),
      };

      const hydrationSummary = {
        actualWaterMl: nutrition.actualWaterMl,
        targetWaterMl: nutrition.targetWaterMl,
        pctComplete: Math.round((nutrition.actualWaterMl / nutrition.targetWaterMl) * 100),
      };

      const habitsSummary = habits.map((h) => ({
        title: h.title,
        streakDays: h.streakDays,
        completedToday: h.completedToday,
      }));

      const progressSummary = {
        personalRecords: personalRecords.map((pr) => `${pr.exerciseName}: ${pr.weightKg}kg × ${pr.reps}`),
        recentWeightLogs: progressLogs.slice(-3).map((p) => `${p.date}: ${p.weightKg}kg`),
      };

      const workoutHistory = workoutLedger.length > 0
        ? workoutLedger.map((w) => ({
            ...w,
            date: w.date || (w.completedAt ? w.completedAt.split('T')[0] : (w.dayOfWeek || null)),
          }))
        : workouts
            .filter((w) => w.status === 'completed')
            .map((w) => ({
              ...w,
              date: w.completedAt ? w.completedAt.split('T')[0] : (w.dayOfWeek || null),
            }));

      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          userProfile: user,
          conversationHistory: chatMessages.slice(-6),
          currentWorkout,
          workoutHistory,
          nutritionSummary,
          hydrationSummary,
          habitsSummary,
          progressSummary,
          periodizationContext: {
            programName: periodizationProgram.name,
            totalWeeks: periodizationProgram.mesocycle.totalWeeks,
            currentWeekNumber: periodizationProgram.currentWeekNumber,
            currentPhase:
              periodizationProgram.weeks.find(
                (w) => w.weekNumber === periodizationProgram.currentWeekNumber
              )?.phase || 'accumulation',
            isDeloadWeek:
              periodizationProgram.weeks.find(
                (w) => w.weekNumber === periodizationProgram.currentWeekNumber
              )?.isDeload || false,
            fatigueClassification: fatigueReport.classification,
            fatigueScore: fatigueReport.score,
            readinessScore: readinessReport.score,
            readinessClassification: readinessReport.classification,
          },
        }),
      });

      if (response.status === 429) {
        const errorData = await response.json().catch(() => ({}));
        const rateLimitMsg: ChatMessage = {
          id: `msg_rl_${Date.now()}`,
          sender: 'assistant',
          text: errorData.error || 'AI Coach request limit reached (15 queries/min). Please wait a moment before sending another message.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, rateLimitMsg]);
        return;
      }

      if (!response.ok) {
        throw new Error('Coach request failed');
      }

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        sender: 'assistant',
        text: "I'm maintaining active tracking. For today, stick with your planned compound lifts, preserve your hydration baseline, and ensure you get adequate sleep.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsAiTyping(false);
    }
  };

  const dismissAdaptiveSuggestion = () => {
    setAdaptiveSuggestion(null);
  };

  const applyAdaptiveSuggestion = async () => {
    if (adaptiveSuggestion && workouts.length > 0) {
      const targetId = workouts[0].id;
      const trig = adaptiveSuggestion.triggerType ||
        (adaptiveSuggestion.actionType === 'intensify' ? 'RPE_INTENSIFY' :
         adaptiveSuggestion.actionType === 'reschedule' ? 'MISSED_SESSION_EXPRESS' : 'FATIGUE_DELOAD');
      await adaptWorkout(targetId, adaptiveSuggestion.reason, trig);
      setAdaptiveSuggestion(null);
    }
  };

  const refreshAiInsights = async () => {
    try {
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          progressLogs,
          habits,
          userProfile: user,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.insights && data.insights.length > 0) {
          setAiInsights(data.insights);
        }
      }
    } catch (err) {
      console.error('Insights fetch failed:', err);
    }
  };

  const resetToDefaults = () => {
    const todayKey = formatDateKey();
    setUser(DEFAULT_USER_PROFILE);
    setWorkouts(INITIAL_WORKOUTS);
    setWorkoutLedger([]);
    setNutrition(INITIAL_DAILY_NUTRITION);
    setHabits(
      INITIAL_HABITS.map((h) => {
        const isDoneToday = Boolean(h.weeklyHistory[todayKey]);
        return {
          ...h,
          completedToday: isDoneToday,
          streakDays: calculateHabitStreak(h.weeklyHistory, isDoneToday),
        };
      })
    );
    setProgressLogs(INITIAL_PROGRESS_LOGS);
    setPersonalRecords(INITIAL_PERSONAL_RECORDS);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setAiInsights(INITIAL_AI_INSIGHTS);
    setAdaptiveSuggestion(INITIAL_ADAPTIVE_SUGGESTION);
    const defaultProg = createPeriodizationProgram(DEFAULT_USER_PROFILE, 4, INITIAL_WORKOUTS);
    setPeriodizationProgram(defaultProg);
    localStorage.removeItem(STORAGE_KEYS.PERIODIZATION);
  };

  return (
    <FitnessContext.Provider
      value={{
        user,
        isAuthenticated,
        currentTab,
        setCurrentTab,
        onboardingOpen,
        setOnboardingOpen,
        activeWorkoutPlayerOpen,
        setActiveWorkoutPlayerOpen,
        activeWorkout,
        workouts,
        workoutLedger,
        nutrition,
        habits,
        progressLogs,
        personalRecords,
        chatMessages,
        aiInsights,
        adaptiveSuggestion,
        isAiTyping,
        periodizationProgram,
        fatigueReport,
        readinessReport,
        login,
        logout,
        completeOnboarding,
        updateUserProfile,
        startWorkout,
        completeWorkout,
        skipWorkout,
        updateExerciseSet,
        adaptWorkout,
        logWater,
        toggleMealCompleted,
        addCustomMeal,
        toggleHabit,
        addHabit,
        logWeight,
        addPersonalRecord,
        sendChatMessage,
        dismissAdaptiveSuggestion,
        applyAdaptiveSuggestion,
        refreshAiInsights,
        advancePeriodizationWeek,
        setMesocycleDuration,
        resetToDefaults,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  const context = useContext(FitnessContext);
  if (!context) {
    throw new Error('useFitness must be used within a FitnessProvider');
  }
  return context;
};
