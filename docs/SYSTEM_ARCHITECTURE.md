# FITAI — System Architecture

## 1. High-Level Architecture Diagram

```
                     ┌──────────────────────────────────────────────┐
                     │              FITAI Client (React SPA)        │
                     │  - DashboardView      - ActiveWorkoutPlayer  │
                     │  - WorkoutEngineView  - NutritionView        │
                     │  - ProgressView       - HabitsView           │
                     │  - ProfileView        - HowToUseView         │
                     │  - AICoachView        - OnboardingModal      │
                     └──────────────────────┬───────────────────────┘
                                            │
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │         FitnessContext (Central State)       │
                     │  - Reactive Stores    - Persistence          │
                     │  - Dispatchers        - UI State Orchestrator│
                     └──────┬───────────────┬──────────────┬────────┘
                            │               │              │
      ┌─────────────────────┘               │              └─────────────────────┐
      ▼                                     ▼                                     ▼
┌─────────────────────────┐   ┌───────────────────────────┐   ┌─────────────────────────┐
│   Periodization Engine  │   │  Fatigue & ACWR Engine    │   │ Overload & Ledger Engine│
│ - 4/6/8-Week Mesocycles │   │ - 7-Day Acute Workload    │   │ - Immutable Ledger Entry│
│ - Phase Multipliers     │   │ - 28-Day Chronic Workload │   │ - Micro-loading Logic   │
│ - Week Transition Guard │   │ - Readiness Score (0-100) │   │ - Sanitize Prescriptions│
└─────────────────────────┘   └───────────────────────────┘   └─────────────────────────┘
                                            │
                                            │ REST / JSON (Express Proxy)
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │           Node.js / Express Server           │
                     │  - /api/ai/coach (Gemini Proxy Route)        │
                     │  - /api/adapt-workout (Server Adapt Engine)  │
                     │  - Rate Limiting Middleware (Sliding Window) │
                     │  - Medical Red-Flag Clinical Screening       │
                     └──────────────────────┬───────────────────────┘
                                            │
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │          Google Gemini 3.8 Flash SDK         │
                     │  - System Prompt Injected with Athlete Data  │
                     │  - Non-Diagnostic Boundary Enforced          │
                     │  - Offline Grounded Fallback if Key Missing  │
                     └──────────────────────────────────────────────┘
```

---

## 2. Core Execution Flows

### Flow A: Training Prescription & Overload Lifecycle
```
User Selects Workout
       │
       ▼
Periodization Engine retrieves active Week & Phase Multipliers
       │ (Accumulation, Intensification, Realization, Deload)
       ▼
Active Workout Player loads Prescribed Sets, Reps, Load, RPE
       │
       ▼
User logs Actual Weight & Actual Reps for each set
       │
       ▼
User clicks "Finish Workout" & selects Perceived Exertion (1–5)
       │
       ▼
Immutable Workout Ledger receives unmodifiable receipt entry
       │
       ▼
Overload Engine evaluates recent performance:
   - If Low RPE (1-2)  -> Micro-load primary compound (+2.5kg) or reps (+1-2)
   - If High RPE (4-5) -> Apply recovery deload (-15% load / -1 set)
   - If Normal (3)     -> Maintain progression pace
```

### Flow B: Week Transition State Machine
```
Week Advance Requested (Calendar or Manual)
       │
       ▼
Week Transition Engine calls canAdvanceWeek(program, forceAdvance)
       │
       ├──> Workouts Incomplete & forceAdvance === false?
       │        └──> REJECT ADVANCE: Return unchanged state (Idempotent guard)
       │
       └──> All Completed OR forceAdvance === true?
                ├──> Check Inactivity > 14 days?
                │        └──> Trigger DETRAINING RESET (Restart Week 1 with base loads)
                │
                └──> Advance to Next Week (Apply new phase prescription rules)
```

### Flow C: AI Coaching & Medical Safety Pipeline
```
User sends message in AICoachView
       │
       ▼
Client packages Athlete Context:
   - User profile & injuries
   - Active workout & 7-day completed ledger
   - Fatigue score & classification
   - Readiness score (0-100) & ACWR
   - Calorie & macro status
       │
       ▼
POST /api/ai/coach
       │
       ▼
Clinical Safety Screen (Regex & Keyword Heuristics)
       ├──> Red Flag Detected? (Cardiac, Trauma, Starvation, Anabolic Steroids)
       │        └──> Return Emergency Medical Warning (Gemini Call Blocked)
       │
       ▼
Rate Limiter (Max 15 requests / minute per client IP)
       ├──> Rate limit exceeded?
       │        └──> Return 429 Too Many Requests
       │
       ▼
Gemini 3.8 Flash Model Invocation (or Offline Fallback if no API key)
       │
       ▼
Coaching Guidance returned to User with Contextual Action Buttons
```

---

## 3. Separation of Responsibilities

| Responsibility | Component | Nature |
|---|---|---|
| Set & Rep Calculation | `periodizationEngine.ts` | **Deterministic** |
| Progressive Overload Derivation | `overloadEngine.ts` | **Deterministic** |
| Fatigue & ACWR Derivation | `fatigueEngine.ts` | **Deterministic** |
| Week Advancement State Machine | `weekTransitionEngine.ts` | **Deterministic** |
| Clinical Contraindication Guard | `safety.ts` | **Deterministic** |
| Nutrition Rollover & Macro Math | `nutritionRollover.ts`, `nutritionPresets.ts`| **Deterministic** |
| Habit Streak Mathematics | `habitMath.ts` | **Deterministic** |
| Natural Language Dialogue & Motivation | `server.ts` (Gemini API) | **Generative AI** |
| Biomechanical Technique Advice | `server.ts` (Gemini API) | **Generative AI** |
