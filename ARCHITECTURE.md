# FITAI Architecture Specification

## 1. Architectural Principles

FITAI follows a decoupled, full-stack client-server architecture built on React 19 and Express with Vite.

```
┌────────────────────────────────────────────────────────┐
│                      Client Layer                      │
│                                                        │
│  [TopBar] ── [Dashboard] ── [WorkoutEngine] ── [Coach] │
│       │             │              │             │     │
│       └─────────────┼──────────────┴─────────────┘     │
│                     ▼                                  │
│             FitnessContext & Storage                   │
└─────────────────────────┬──────────────────────────────┘
                          │ HTTP REST / JSON
                          ▼
┌────────────────────────────────────────────────────────┐
│                   Server / API Layer                   │
│                                                        │
│  [server.ts]                                           │
│    ├── /api/ai/coach                                   │
│    ├── /api/ai/adapt-plan                              │
│    └── /api/ai/insights                                │
│    └── Vite Middleware Mode / Static Handler           │
└─────────────────────────┬──────────────────────────────┘
                          │
                          ▼
┌────────────────────────────────────────────────────────┐
│                 Gemini AI Engine Layer                 │
│                                                        │
│  @google/genai SDK (gemini-3.8-flash)                  │
│    ├── Telemetry Headers: 'aistudio-build'             │
│    ├── System Safety Boundaries                        │
│    └── Structured JSON Schemas                         │
└────────────────────────────────────────────────────────┘
```

## 2. Component Structure

- `src/App.tsx`: Top-level composition and layout router switching between views (`dashboard`, `workouts`, `nutrition`, `habits`, `progress`, `profile`, `coach`).
- `src/context/FitnessContext.tsx`: Single source of truth managing:
  - User biometrics and profile preferences
  - Active and scheduled workouts
  - Daily meals, macros, and hydration counters
  - Habits with weekly history matrices
  - Weight logs and personal records (PRs)
  - Conversational coach messages and AI insights
- `src/components/Header.tsx`: Complies with the 3-zone Top Bar Contract: Brand mark, clean text links, action triggers.
- `src/components/ActiveWorkoutPlayer.tsx`: Real-time session logger with rest intervals, exercise guidance, and set adjustments.
- `src/components/DashboardView.tsx`: Daily command center prioritizing "What should I do today?".
- `src/components/WorkoutEngineView.tsx`: Multi-day mesocycle view with exercise breakdown and AI adaptation triggers.
- `src/components/NutritionView.tsx`: Macronutrient balance with interactive meal completion and hydration logging.
- `src/components/HabitsView.tsx`: Habit streaks with 7-day adherence grid.
- `src/components/ProgressView.tsx`: SVG trend lines and PR logs.
- `src/components/AICoachView.tsx`: Conversational interface connecting to the Gemini backend.
- `src/components/OnboardingModal.tsx`: 6-step progressive disclosure wizard.

## 3. Server Architecture (`server.ts`)

- Runs on Node.js / Express on port 3000.
- Serves Vite middlewares in development mode (`middlewareMode: true`).
- Protects the `process.env.GEMINI_API_KEY` exclusively on the backend.
- Applies strict request sanitation and keyword-based medical symptom interception before invoking LLM generation.
