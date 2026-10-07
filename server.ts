import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { checkMedicalSafety } from './src/server/safety.ts';
import { adaptWorkoutPlan } from './src/server/adaptationEngine.ts';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;
app.use(express.json({ limit: '10mb' }));

// -------------------------------------------------------------
// P0-1: Express Rate Limiter for AI Proxy Endpoints
// Limit: 15 requests per minute per IP to protect quota and prevent abuse
// -------------------------------------------------------------
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15, // limit each IP to 15 requests per windowMs
  standardHeaders: true, // Return standard RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  statusCode: 429,
  message: {
    error: 'AI request limit reached. Please wait a moment before trying again.',
    code: 'RATE_LIMIT_EXCEEDED',
    retryAfterSeconds: 60,
  },
});

app.use('/api/ai/', aiRateLimiter);

// Initialize GoogleGenAI instance using recommended server-side settings
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// -------------------------------------------------------------
// AI Coach Endpoint
// -------------------------------------------------------------
app.post('/api/ai/coach', async (req: Request, res: Response) => {
  try {
    const {
      prompt,
      userProfile,
      conversationHistory,
      currentWorkout,
      workoutHistory,
      nutritionSummary,
      hydrationSummary,
      habitsSummary,
      progressSummary,
      periodizationContext,
    } = req.body;

    // P0-2: Centralized Medical Safety Screening
    const safetyCheck = checkMedicalSafety(prompt || '');
    if (!safetyCheck.isSafe) {
      return res.json({
        reply: safetyCheck.userMessage,
        safetyTriggered: true,
        category: safetyCheck.category,
        severity: safetyCheck.severity,
      });
    }

    if (ai && apiKey) {
      const systemInstruction = `You are FITAI's Senior AI Strength & Wellness Coach.

AUTHENTIC USER CONTEXT & REAL METRICS:
- Athlete Profile: ${userProfile?.name || 'Athlete'}, ${userProfile?.age || '29'}yo, ${userProfile?.gender || 'N/A'}, ${userProfile?.heightCm || 178}cm, ${userProfile?.weightKg || 76.5}kg (Target: ${userProfile?.targetWeightKg || 74}kg)
- Primary Objective: ${userProfile?.goal || 'General Fitness'} | Level: ${userProfile?.experienceLevel || 'Intermediate'} | Schedule: ${userProfile?.daysAvailablePerWeek || 4} days/week
- Dietary Protocol: ${userProfile?.dietaryPreference || 'Omnivore'} (Allergies/Exclusions: ${JSON.stringify(userProfile?.allergiesOrDislikes || [])})
- Medical & Orthopedic Flags: ${JSON.stringify(userProfile?.limitationsOrInjuries || ['None'])}
- Available Equipment: ${JSON.stringify(userProfile?.availableEquipment || ['Full Gym'])}

TODAY'S SCHEDULED SESSION:
- Session: ${currentWorkout?.title || 'Scheduled Training'} (${currentWorkout?.estimatedDurationMinutes || 45}m)
- Prescribed Exercises: ${JSON.stringify(currentWorkout?.exercises?.map((e: any) => e.name) || [])}

TODAY'S NUTRITION TELEMETRY:
- Target Calories: ${nutritionSummary?.targetCalories ?? userProfile?.targetDailyCalories ?? 2450} kcal
- Consumed Calories: ${nutritionSummary?.consumedCalories ?? 0} kcal
- Target Protein: ${nutritionSummary?.targetProtein ?? userProfile?.targetProteinG ?? 165}g | Consumed: ${nutritionSummary?.consumedProtein ?? 0}g
- Target Carbs: ${nutritionSummary?.targetCarbs ?? 260}g | Consumed: ${nutritionSummary?.consumedCarbs ?? 0}g
- Target Fat: ${nutritionSummary?.targetFat ?? 68}g | Consumed: ${nutritionSummary?.consumedFat ?? 0}g
- Meals Logged Today: ${JSON.stringify(nutritionSummary?.mealsLogged || [])}

TODAY'S HYDRATION TELEMETRY:
- Water: ${hydrationSummary?.actualWaterMl ?? 0} ml / ${hydrationSummary?.targetWaterMl ?? userProfile?.targetWaterMl ?? 3000} ml (${hydrationSummary?.pctComplete ?? 0}% completed)

HABITS & CONSISTENCY ANCHORS:
- Active Streaks: ${JSON.stringify(habitsSummary || [])}

HISTORICAL PROGRESS & ATHLETIC MILESTONES:
- Verified Personal Records: ${JSON.stringify(progressSummary?.personalRecords || [])}
- Recent Weigh-in Trajectory: ${JSON.stringify(progressSummary?.recentWeightLogs || [])}
- Recent Completed Workouts (Last 5): ${JSON.stringify(workoutHistory?.map((w: any) => ({ date: w.completedAt ? w.completedAt.split('T')[0] : (w.dayOfWeek || null), title: w.title, volumeKg: w.totalVolumeKg ?? 0, rpe: w.feltIntensity ?? null })) || [])}

PERIODIZATION & MESOCYCLE TELEMETRY:
- Program: ${periodizationContext?.programName || 'FITAI Mesocycle'} (${periodizationContext?.totalWeeks || 4}-Week Mesocycle)
- Active Week: Week ${periodizationContext?.currentWeekNumber || 1} (${(periodizationContext?.currentPhase || 'accumulation').toUpperCase()} Phase)
- Is Deload Week: ${periodizationContext?.isDeloadWeek ? 'YES' : 'NO'}
- Athlete Fatigue: ${periodizationContext?.fatigueClassification?.toUpperCase() || 'OPTIMAL'} (Score: ${periodizationContext?.fatigueScore ?? 25}/100)
- Neuromuscular Readiness: ${periodizationContext?.readinessClassification?.toUpperCase() || 'HIGH'} (Score: ${periodizationContext?.readinessScore ?? 85}/100)

CRITICAL RULES:
1. STRICT GROUNDING: You have direct access to the real metrics above. ALWAYS cite these exact numbers when asked about meals, protein, water, workouts, or weight.
2. UNRECORDED DATA: If the user asks about an unrecorded metric (e.g. body fat percentage, heart rate, blood pressure, or a meal/workout not logged above), EXPLICITLY state that you do not have that data recorded in their profile instead of guessing or hallucinating.
3. CONCISE & ACTIONABLE: Deliver structured, premium, athletic advice (2-3 short paragraphs max).
4. SCOPE: Never prescribe drugs or diagnose acute trauma.`;

      const contents = [
        ...(conversationHistory || []).slice(-4).map((msg: any) => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        })),
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({
        reply: response.text || "I've reviewed your request. Let's keep your form clean and focus on steady progression today.",
        safetyTriggered: false,
      });
    } else {
      // Grounded domain-relevant offline fallback
      const lower = (prompt || '').toLowerCase();
      let fallback = "Consistency is the foundation of progress. Focus on controlled eccentrics, solid breathing, and listening to your body's recovery signals today.";

      // Unrecorded telemetry inquiry check
      if (
        lower.includes('body fat') ||
        lower.includes('heart rate') ||
        lower.includes('blood pressure') ||
        lower.includes('vo2 max') ||
        lower.includes('glucose')
      ) {
        fallback = "I do not have that specific metric recorded in your active profile. You currently track scale weight, workout volume, macronutrient targets, and daily consistency anchors, but continuous physiological telemetry (such as body fat % or heart rate) is not currently connected.";
      }
      // Nutrition / Protein / Meals
      else if (
        lower.includes('protein') ||
        lower.includes('eat') ||
        lower.includes('calorie') ||
        lower.includes('nutrition') ||
        lower.includes('food') ||
        lower.includes('diet') ||
        lower.includes('carb') ||
        lower.includes('fat') ||
        lower.includes('meal')
      ) {
        const consumedP = nutritionSummary?.consumedProtein ?? 0;
        const targetP = nutritionSummary?.targetProtein ?? userProfile?.targetProteinG ?? 165;
        const consumedC = nutritionSummary?.consumedCalories ?? 0;
        const targetC = nutritionSummary?.targetCalories ?? userProfile?.targetDailyCalories ?? 2450;
        const mealsList = nutritionSummary?.mealsLogged?.join(', ') || 'No meals marked complete yet today.';

        fallback = `According to your active nutrition telemetry, you have logged ${consumedP}g of protein toward your ${targetP}g target (${Math.round((consumedP / targetP) * 100)}% complete) across ${consumedC} of your ${targetC} kcal daily budget.\n\nLogged meals: ${mealsList}\n\nFor your ${userProfile?.dietaryPreference || 'Omnivore'} protocol, prioritize whole-food protein sources around your training window to support muscle protein synthesis.`;
      }
      // Hydration
      else if (
        lower.includes('water') ||
        lower.includes('hydration') ||
        lower.includes('drink')
      ) {
        const actualW = hydrationSummary?.actualWaterMl ?? 0;
        const targetW = hydrationSummary?.targetWaterMl ?? userProfile?.targetWaterMl ?? 3000;
        const pct = hydrationSummary?.pctComplete ?? Math.round((actualW / targetW) * 100);

        fallback = `You have currently logged ${actualW}ml of water today out of your ${targetW}ml baseline target (${pct}% complete). Maintain regular fluid intake across the afternoon to optimize cellular recovery and avoid late-evening sleep disruptions.`;
      }
      // Workout history / PRs
      else if (
        lower.includes('history') ||
        lower.includes('pr') ||
        lower.includes('personal record') ||
        lower.includes('progress') ||
        lower.includes('volume')
      ) {
        const prList = progressSummary?.personalRecords?.join(', ') || 'PR records logged in Progress tab';
        const recentSessions = workoutHistory?.slice(0, 3).map((w: any) => {
          const dateStr = w.completedAt ? w.completedAt.split('T')[0] : (w.dayOfWeek || 'Completed session');
          return `${dateStr}: ${w.title} (${w.totalVolumeKg ?? 0}kg volume, RPE ${w.feltIntensity ?? 'N/A'})`;
        }).join('; ') || 'Recent completed sessions recorded in your History ledger.';

        fallback = `Here is your verified performance telemetry:\n- Recent Sessions: ${recentSessions}\n- Active PR Milestones: ${prList}\n- Current Weight: ${userProfile?.weightKg ?? 76.5}kg (Target: ${userProfile?.targetWeightKg ?? 74}kg)\n\nKeep progressive overload consistent and log every working set in the workout player!`;
      }
      // Periodization, mesocycle, week, phase, deload queries
      else if (
        lower.includes('mesocycle') ||
        lower.includes('periodization') ||
        lower.includes('phase') ||
        lower.includes('deload') ||
        lower.includes('accumulation') ||
        lower.includes('overload') ||
        lower.includes('peak') ||
        lower.includes('readiness') ||
        lower.includes('what week')
      ) {
        const wk = periodizationContext?.currentWeekNumber || 1;
        const total = periodizationContext?.totalWeeks || 4;
        const phase = (periodizationContext?.currentPhase || 'accumulation').toUpperCase();
        const isDeload = periodizationContext?.isDeloadWeek ? 'Active Deload (recovery prioritized)' : 'Standard training progression';
        const readiness = periodizationContext?.readinessScore ?? 85;
        const fatigue = periodizationContext?.fatigueClassification?.toUpperCase() || 'OPTIMAL';
        fallback = `You are currently in Week ${wk} of your ${total}-week mesocycle (${phase} phase).\n\n- Phase Status: ${isDeload}\n- Neuromuscular Readiness: ${readiness}/100\n- Systemic Fatigue: ${fatigue}\n\nPrescriptions are dynamically calibrated for progressive overload while keeping joint safety within deterministic clinical bounds.`;
      }
      // Fatigue, recovery, sleep queries
      else if (
        lower.includes('tired') ||
        lower.includes('fatigue') ||
        lower.includes('exhausted') ||
        lower.includes('sleep') ||
        lower.includes('sore') ||
        lower.includes('recovery')
      ) {
        const fatigue = periodizationContext?.fatigueClassification?.toUpperCase() || 'MODERATE';
        const readiness = periodizationContext?.readinessScore ?? 75;
        fallback = `Your current fatigue telemetry is ${fatigue} with a readiness score of ${readiness}/100. If fatigue is elevated today, don't force maximal loads: 1) Click 'Adapt with AI' on today's workout to automatically reduce working sets and extend rest intervals, 2) Swap today for active recovery mobility, or 3) Rest completely. Recovery is where adaptation occurs.`;
      }
      // Workout planning & what to do today
      else if (
        lower.includes('train') ||
        lower.includes('workout') ||
        lower.includes('what should i do') ||
        lower.includes('routine')
      ) {
        fallback = `Today's scheduled program is "${currentWorkout?.title || 'focused resistance training'}". The session contains ${currentWorkout?.exercises?.length || 4} exercises. Launch the interactive player to log your working sets in real-time!`;
      }

      return res.json({
        reply: fallback,
        safetyTriggered: false,
      });
    }
  } catch (error: any) {
    console.error('AI Coach error:', error);
    return res.json({
      reply: "I'm temporarily operating in offline mode. For today, prioritize your scheduled compound exercises, maintain 1-2 reps in reserve, and ensure you hit your daily hydration target.",
      safetyTriggered: false,
    });
  }
});

// -------------------------------------------------------------
// AI Adaptive Plan Adaptation Endpoint
// -------------------------------------------------------------
app.post('/api/ai/adapt-plan', async (req: Request, res: Response) => {
  try {
    const { reason, triggerType, workout, userProfile } = req.body;

    // P0-2: Centralized Medical Safety Screening for Workout Adaptation
    const safetyCheck = checkMedicalSafety(reason || '');
    if (!safetyCheck.isSafe) {
      return res.status(400).json({
        success: false,
        safetyTriggered: true,
        category: safetyCheck.category,
        severity: safetyCheck.severity,
        error: safetyCheck.userMessage,
      });
    }

    // Run core deterministic rule-governed adaptation engine
    const adaptationResult = adaptWorkoutPlan(reason, workout, userProfile, triggerType);

    // If Gemini is online, enhance notes with coach perspective
    if (ai && apiKey) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `The user requested workout adaptation for "${workout.title}".
Reason: ${reason}
Current Exercises: ${JSON.stringify(workout.exercises.map((e: any) => e.name))}
Proposed Adaptation: ${adaptationResult.modifiedTitle}
Modifications: ${JSON.stringify(adaptationResult.details)}

Provide a concise, 1-paragraph encouraging coach explanation of why these adaptations protect recovery and optimize performance today.`,
          config: {
            temperature: 0.6,
          },
        });

        if (response.text) {
          adaptationResult.adaptationNotes = response.text.trim();
        }
      } catch (geminiErr) {
        console.warn('Gemini explanation optional enhancement failed, using deterministic notes:', geminiErr);
      }
    }

    return res.json({
      success: true,
      data: {
        modifiedTitle: adaptationResult.modifiedTitle,
        adaptationNotes: adaptationResult.adaptationNotes,
        details: adaptationResult.details,
        adaptedExercises: adaptationResult.adaptedExercises,
        recommendedChanges: adaptationResult.details.map(
          (d) => `${d.trigger}: ${d.originalExerciseName} → ${d.adaptedExerciseName} (${d.adaptedSetsReps})`
        ),
      },
    });
  } catch (error) {
    console.error('Plan adaptation error:', error);
    return res.status(500).json({ error: 'Failed to adapt workout plan' });
  }
});

// -------------------------------------------------------------
// AI Insights Synthesis Endpoint
// -------------------------------------------------------------
app.post('/api/ai/insights', async (req: Request, res: Response) => {
  try {
    const { progressLogs, habits, userProfile } = req.body;

    // Safe P2: Centralized Medical Safety Screening for AI Insights
    const limitationsText = Array.isArray(userProfile?.limitationsOrInjuries)
      ? userProfile.limitationsOrInjuries.join(' ')
      : (userProfile?.limitationsOrInjuries || '');
    const notesText = Array.isArray(progressLogs)
      ? progressLogs.map((p: any) => p.notes || '').join(' ')
      : '';
    const combinedScreeningText = `${limitationsText} ${notesText}`.trim();

    const safetyCheck = checkMedicalSafety(combinedScreeningText);
    if (!safetyCheck.isSafe) {
      return res.json({
        success: true,
        safetyTriggered: true,
        insights: [
          {
            id: `ins_safety_${Date.now()}`,
            category: 'recovery',
            title: 'Medical Safety Alert',
            message:
              safetyCheck.userMessage ||
              'A potential clinical or medical red flag was detected in your profile notes. Please prioritize medical evaluation over training progression.',
            priority: 'high',
            actionableStep: 'Cease intense exertion and consult a licensed physician or physical therapist.',
          },
        ],
      });
    }

    if (ai && apiKey) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Analyze these user metrics and generate 3 concise, highly actionable wellness insights:
- Profile: Goal ${userProfile?.goal || 'General Fitness'}, Target Weight ${userProfile?.targetWeightKg || 74}kg, Current ${userProfile?.weightKg || 76.5}kg
- Recent logs: ${JSON.stringify(progressLogs?.slice(-5) || [])}
- Habits: ${JSON.stringify(habits?.map((h: any) => ({ title: h.title, streak: h.streakDays, completedToday: h.completedToday })) || [])}

Return a JSON array of objects with keys:
- id: string
- category: one of 'progress' | 'consistency' | 'recovery' | 'workout' | 'nutrition'
- title: string
- message: string (max 2 sentences)
- priority: 'low' | 'medium' | 'high'
- actionableStep: string`,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      return res.json({ success: true, insights: parsed });
    } else {
      const weeklyTarget = userProfile?.daysAvailablePerWeek || 4;
      const latestLog = Array.isArray(progressLogs) && progressLogs.length > 0 ? progressLogs[progressLogs.length - 1] : null;
      const completedWorkouts = latestLog?.workoutsCompleted ?? 0;
      const sleepHours = userProfile?.averageSleepHours || 7.5;

      return res.json({
        success: true,
        insights: [
          {
            id: 'ins_live_01',
            category: 'consistency',
            title: 'Weekly Training Cadence',
            message: `You are calibrated for ${weeklyTarget} sessions/week with ${completedWorkouts} recorded in your current cycle. Consistent progressive overload is established.`,
            priority: 'high',
            actionableStep: 'Maintain working weight progression on your compound movements.',
          },
          {
            id: 'ins_live_02',
            category: 'recovery',
            title: sleepHours >= 7 ? 'Optimal Sleep Recovery' : 'Recovery Window Deficit',
            message: `Your reported sleep baseline is ${sleepHours}h per night. Restorative slow-wave sleep drives central nervous system recovery after resistance training.`,
            priority: sleepHours >= 7 ? 'low' : 'medium',
            actionableStep: sleepHours >= 7 ? 'Maintain consistent wake/sleep cycle.' : 'Target 30 minutes earlier bedtime to support muscular hypertrophy.',
          },
          {
            id: 'ins_live_03',
            category: 'nutrition',
            title: 'Fueling & Nutrient Timing',
            message: `Calibrated daily target is ${userProfile?.targetDailyCalories || 2450} kcal with ${userProfile?.targetProteinG || 165}g protein under your ${userProfile?.dietaryPreference || 'omnivore'} protocol.`,
            priority: 'medium',
            actionableStep: 'Evenly distribute protein across meals to maximize muscle protein synthesis.',
          },
        ],
      });
    }
  } catch (error) {
    console.error('Insights generation error:', error);
    return res.status(500).json({ error: 'Failed to generate insights' });
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Serve
// -------------------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FITAI Full-Stack Server running on http://0.0.0.0:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
});
