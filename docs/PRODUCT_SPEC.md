# FITAI — Product Specification

## 1. Product Vision & Persona
FITAI is built for athletes, fitness enthusiasts, and absolute beginners who seek structured, progressive conditioning without the confusion of spreadsheet trackers or the risks of hallucinated workout routines.

### Target Personas:
1. **The Beginner / Novice Trainee**:
   - Needs: Clear step-by-step guidance, plain-English explanations of terminology (RPE, deload, volume), and structured safety guardrails that prevent injury.
   - Solution: 8-Step "How to Use" interactive guide, contextual `?` tooltips on all complex metrics, and automated rest countdowns.
2. **The Intermediate Fitness Enthusiast**:
   - Needs: Multi-week periodization, progressive overload tracking, and automatic volume adjustments when life forces missed workouts.
   - Solution: 4, 6, or 8-week mesocycle engines, Express 25-minute consolidation for missed sessions, and automatic micro-loading.
3. **The Data-Driven Athlete**:
   - Needs: Objective recovery tracking, ACWR monitoring, volume tonnage calculation, and verified personal record milestones.
   - Solution: Immutable workout ledger, fatigue scores, chronic workload tracking, and SVG trend graphs.

---

## 2. Core Functional Modules

### A. Guided Onboarding & Athlete Profiling
- 6-step guided modal establishing biometrics (height, weight, age, gender), fitness goals, experience tier, equipment availability, injury limitations, and dietary protocol.
- Safe default fallback data ensuring immediate out-of-the-box exploration without forced blocking modals for demo users.

### B. Command Dashboard
- Primary Action Banner showing the immediate next recommended step.
- Real-time telemetry badges (Mesocycle Week, Phase, Readiness Score, Fatigue Level) with interactive terminology tooltips.
- Quick hydration counters (+250ml / +500ml) and daily habit completion toggles.
- Today's prescribed workout card with direct launch capabilities.

### C. Workout Architecture & Periodization Engine
- Multi-week mesocycle planning with configurable 4, 6, or 8-week durations.
- Phase sequences (Accumulation -> Intensification -> Realization -> Deload) with dynamic volume multipliers (0.65x to 1.15x) and intensity multipliers (0.70x to 1.05x).
- Week transition guard with idempotent state checks and inactivity-based detraining resets (>14 days).

### D. Active Workout Player
- Focused training interface with exercise breadcrumbs (`Workout -> Exercise X/Y`).
- Biomechanical technique cues and joint-sparing execution notes.
- Interactive working sets table with real-time actual weight and rep inputs.
- Automated rest timer countdown (+30s / skip controls).
- Post-session completion modal with total volume tonnage and RPE exertion rating (1 to 5).

### E. Nutrition & Metabolic Fueling
- Dynamic daily calorie target and macro calculation (Protein, Carbs, Fat).
- Protocol switching: Balanced, High Protein, Ketogenic, Plant-Based, Low Carb.
- Daily food log with checkmark tracking and custom meal creation.
- Hydration baseline tracker with daily progress bar.

### F. Consistency Anchors (Habits)
- Daily habit tracking with 7-day visual consistency matrix.
- Streak calculation preserving active momentum.
- Quick add modal for custom atomic habits.

### G. Progress & Athletic Performance
- Body composition trend line with interactive SVG data points and date axis.
- Verified Personal Records (PR) trophy wall with previous record comparisons.
- Mesocycle adherence tracking and weekly session targets.

### H. 24/7 AI Strength & Wellness Coach
- Interactive conversational interface powered by Google Gemini 3.8 Flash.
- Injected with real athlete data (profile, recent ledger receipts, fatigue score, ACWR).
- Grounded offline fallback responding intelligently if offline or unkeyed.
- Suggested prompt pills for rapid consultation.

### I. "How to Use FITAI" System & Glossary
- 8-step visual walkthrough covering profile setup, starting workouts, logging sets, rating RPE, reviewing progress, using AI Coach, and nutrition.
- Beginner fitness dictionary defining RPE, progressive overload, fatigue, readiness, ACWR, mesocycles, accumulation, realization, deload, volume, PR, and immutable ledgers.
