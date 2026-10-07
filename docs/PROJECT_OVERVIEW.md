# FITAI — Project Overview

## 1. Executive Summary
**FITAI** is an intelligent, full-stack fitness and wellness engineering platform designed to deliver athletic conditioning calibrated to a user's physiology, real training telemetry, and daily recovery status. 

Unlike generic fitness apps that provide rigid, static PDF-like routines, FITAI combines:
1. **Deterministic Biomechanical & Sports Science Engines**: Multi-week mesocycle periodization (4, 6, and 8-week cycles), acute-to-chronic workload ratio (ACWR) safety ceilings, progressive overload algorithms, and immutable ledger record-keeping.
2. **Clinical Safety & Medical Boundary Guardrails**: Deterministic red-flag screening for cardiac, orthopedic, metabolic, and psychiatric symptoms with immediate orthopedic substitutions and clinical disclaimers.
3. **Conversational AI Coaching Grounded in Real Data**: Powered by Google Gemini 3.8 Flash with a strict fallback engine, rate limiting, and comprehensive athlete context injection.
4. **Beginner-Friendly UX**: Clear 8-step operating guides, contextual terminology tooltips (RPE, Deload, ACWR, Readiness), smart empty states, and explicit button actions.

---

## 2. Problem Statement
Most digital fitness solutions suffer from three fundamental architectural flaws:
1. **Static, Unresponsive Programming**: Workouts do not adapt when sessions are missed or when life stress creates acute fatigue, causing either burnout or abandonment.
2. **Hallucinatory "AI" Prescriptions**: Many LLM-based fitness applications allow generative models to invent exercise sets, reps, and loads unconstrained by sports science mathematics, leading to unsafe volume jumps and joint injury.
3. **High Cognitive Barrier for Beginners**: Complex sports science terms (ACWR, RPE, Mesocycle, Deload) are either dumped onto users without explanation or omitted entirely in favor of dumbed-down superficial tracking.

---

## 3. The FITAI Solution
FITAI solves this by establishing a clear separation of concerns:
- **Deterministic Math for Training Prescriptions**: Set counts, load micro-progressions (+2.5kg / +5%), rep ranges, volume multipliers, fatigue indices, and ACWR bounds are computed purely through deterministic TypeScript algorithms.
- **AI for Contextual Coaching & Synthetic Advice**: The AI Coach operates as an educator, synthesizer, and motivator grounded directly in the athlete's ledger entries, recovery status, and dietary targets.
- **Safety First Architecture**: Clinical contraindications immediately override progression logic (e.g., shoulder impingement triggers scapular-plane substitutions and a 15% load de-escalation).
- **Zero-Friction Beginner Experience**: Every technical concept has an interactive explanation tooltip, and the "How to Use" guide provides a step-by-step walkthrough.

---

## 4. Key Platform Pillars

| Pillar | Implementation | Technology |
|---|---|---|
| **Periodization Engine** | Deterministic 4, 6, and 8-week mesocycles with Accumulation, Intensification, Realization, and Deload phases | Pure TypeScript (`src/utils/periodizationEngine.ts`) |
| **Progressive Overload** | Mathematical micro-loading based on actual ledger performance (max 2.5kg compound, max 15 reps isolation) | Pure TypeScript (`src/utils/overloadEngine.ts`) |
| **Fatigue & ACWR** | 7-day acute vs. 28-day chronic workload ratio with safe 2.5 ceiling and 4-tier classification | Pure TypeScript (`src/utils/fatigueEngine.ts`) |
| **Workout Ledger** | Immutable session receipt history preventing data tampering or fabrication | Pure TypeScript (`src/utils/workoutLedger.ts`) |
| **Medical Safety Layer** | 5-category clinical screening (cardiac, orthopedic, eating disorders, pharma, trauma) | Server middleware & client guards (`src/server/safety.ts`) |
| **AI Coach** | Gemini 3.8 Flash with athlete context injection, token rate limiting, and grounded fallback | Express backend (`server.ts`) |
| **Fuel & Hydration** | Dynamic caloric rollover, macro distribution (Balanced, Keto, High Protein, Plant), and hydration logging | Pure TypeScript (`src/utils/nutritionRollover.ts`) |
| **Consistency Anchors** | Atomic habit tracking with streak mathematics and 7-day historical matrix | Pure TypeScript (`src/utils/habitMath.ts`) |

---

## 5. Verification & Reliability Status
- **75 / 75 Automated Unit & Integration Tests Passing** across 9 test suites (`vitest`).
- **TypeScript Clean**: `tsc --noEmit` validates with 0 errors.
- **Production Build Clean**: Vite compiles the full SPA bundle without warnings or errors.
- **Clinical Safety Precedence**: Zero safety regressions across all tested medical scenarios.
