# FITAI
## Intelligent AI-Powered Fitness & Wellness Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Gemini_AI-3.8_Flash-8E75B2.svg?logo=google)](https://ai.google.dev/)
[![Tests](https://img.shields.io/badge/Tests-75%2F75%20Passing-brightgreen.svg?logo=vitest)](https://vitest.dev/)
[![Build](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()

> **How this was built:** with AI assistance. AI tools (such as Claude, ChatGPT or Gemini) helped with the code, tests and documentation. Author: Salil Gokhale.

> **FITAI** is a full-stack, sports-science grounded fitness engineering platform designed to deliver athletic conditioning calibrated to a user's biology, real performance telemetry, and daily recovery status.

---

## 🌟 Executive Summary & Portfolio Highlights

- **Pure Mathematical Rigor**: Workout progressions, set calculations, acute-to-chronic workload ratios (ACWR), and periodization phases are **deterministic TypeScript algorithms**—not hallucinated LLM arithmetic.
- **24/7 AI Strength & Wellness Coach**: Powered by Google Gemini 3.8 Flash, grounded directly in the athlete's real workout ledger, fatigue scores, and injury limitations.
- **Clinical Safety Precedence**: Automated 5-category medical screening (cardiac, orthopedic, trauma, eating disorders, pharmaceuticals) with joint-sparing exercise substitutions.
- **Beginner-Ready UX**: Includes an 8-step interactive "How to Use" guide, comprehensive fitness terminology dictionary, contextual `?` tooltips for sports science terms (RPE, ACWR, Deload), and smart empty states.
- **Tested & Production Verified**: **75 / 75 Vitest tests passing** across 9 comprehensive test suites, TypeScript clean (`tsc --noEmit`), and production build passing.

---

## 📌 Problem & Solution

| The Traditional Fitness App Problem | The FITAI Engineering Solution |
|---|---|
| **Static Routines**: Programs don't adapt when a user misses workouts, leading to volume dumping or abandonment. | **Adaptive Workout Engine**: Automatically consolidates missed sessions into an Express 25-minute split (2 compounds, 2 sets each) without volume dumping. |
| **Hallucinatory "AI" Programs**: Generic LLMs invent unsafe weights or impossible jumps in volume. | **Separation of Concerns**: Mathematical micro-loading (+2.5kg / +5%) and ACWR safety bounds are computed deterministically; the AI only educates and motives. |
| **Cryptic Jargon**: Beginners are overwhelmed by terms like ACWR, RPE, Mesocycle, and Deload. | **Beginner-First Clarity**: Interactive contextual guidance tooltips and an 8-step visual walkthrough explain every metric in plain English. |
| **Neglected Orthopedic Safety**: Generic apps prescribe overhead presses even when the user has shoulder impingement. | **Orthopedic Safeguards**: The engine automatically substitutes high-shear movements (e.g. overhead pressing -> 30° neutral grip dumbbell floor press with 15% load de-escalation). |

---

## 🏗️ System Architecture

```
User Action / Logging
         │
         ▼
FitnessContext (Reactive State)
         ├──> Periodization Engine (4 / 6 / 8-Week Mesocycles)
         ├──> Progressive Overload Engine (Telemetry-Derived Micro-Loading)
         ├──> Fatigue & ACWR Engine (7-Day Acute vs 28-Day Chronic Workload)
         ├──> Immutable Workout Ledger (Unchangeable Receipt History)
         └──> Nutrition Rollover & Habit Streak Engine
         │
         ▼
Node.js / Express Proxy Backend
         ├──> Clinical Medical Safety Screen (Pre-Execution Regex Guard)
         ├──> Rate Limiting Gateway (15 requests / minute sliding window)
         └──> Google Gemini 3.8 Flash SDK (Athlete Context Injected)
```

---

## 🚀 Key Features

### 1. Multi-Week Periodization Engine (`src/utils/periodizationEngine.ts`)
- Implements structured **4, 6, and 8-week mesocycles**.
- Deterministic phase sequence: **Accumulation $\to$ Intensification $\to$ Realization $\to$ Deload**.
- Controls volume multipliers (0.65x to 1.15x), intensity multipliers (0.70x to 1.05x), and target RPE ranges.
- Features an idempotent **Week Transition Guard** (`src/utils/weekTransitionEngine.ts`) that prevents premature advancement when workouts remain incomplete, while supporting calendar force-advancement and detraining resets (>14 days inactivity).

### 2. Progressive Overload & Workout Ledger (`src/utils/overloadEngine.ts`, `src/utils/workoutLedger.ts`)
- Calculates progressions strictly from verified `WorkoutLedgerEntry` receipts.
- Caps compound lifts at conservative micro-loads ($\le 2.5\text{kg}$ or $\le 5\%$) and isolation movements at repetition increases ($\le 15$ reps).
- Enforces strict numeric bounds preventing negative weights, `NaN`, or `Infinity`.

### 3. Fatigue, Readiness & ACWR Analysis (`src/utils/fatigueEngine.ts`)
- Calculates 7-day acute workload and 28-day chronic workload.
- Implements the **Acute-to-Chronic Workload Ratio (ACWR)** with a defensive ceiling capped at 2.5 to flag injury risk.
- Classifies fatigue into 4 validated tiers: Low (0–35), Moderate (36–65), High (66–85), and Critical (86–100).
- Combines sleep quality, workout frequency, and high-RPE density into a comprehensive 0–100 Readiness Score.

### 4. Active Workout Player (`src/components/ActiveWorkoutPlayer.tsx`)
- Progress breadcrumb tracking (`Workout → Exercise X of Y`).
- Biomechanical execution cues and joint-sparing safety instructions.
- Real-time logging of actual weight (kg) and actual reps.
- Automated rest timer countdown (+30s and skip controls).
- Post-workout completion modal with tonnage calculation and 1–5 RPE rating.

### 5. Conversational AI Coach (`server.ts`, `src/components/AICoachView.tsx`)
- Powered by **Gemini 3.8 Flash**.
- Injected with real athlete data (profile, recent ledger receipts, fatigue score, ACWR).
- Sliding-window rate limiter (15 requests/min per IP).
- Complete offline grounded fallback providing contextual answers even without an API key.

### 6. Beginner-Friendly UX & Fitness Dictionary (`src/components/HowToUseView.tsx`)
- 8-step visual walkthrough of the entire FITAI lifecycle.
- Plain-English definitions for RPE, progressive overload, fatigue, readiness, ACWR, mesocycles, accumulation, realization, deload, volume, and PRs.
- Interactive `?` tooltips throughout the Dashboard and Progress screens.

---

## 🧪 Verification & Test Results

```bash
✓ tests/securityAndIntegrity.test.ts  (13 tests)
✓ tests/periodizationEngine.test.ts    (28 tests)
✓ tests/safety.test.ts                 (7 tests)
✓ tests/adaptationEngine.test.ts       (5 tests)
✓ tests/beginnerUx.test.ts             (5 tests)
✓ tests/workoutLedger.test.ts          (5 tests)
✓ tests/ketoSync.test.ts               (5 tests)
✓ tests/nutritionRollover.test.ts      (3 tests)
✓ tests/habitMath.test.ts              (4 tests)

Test Files:  9 passed (9)
Tests:       75 passed (75)
Duration:    2.94s
```

- **TypeScript Compiler Check**: `tsc --noEmit` exited cleanly with **0 errors**.
- **Production Build Check**: `vite build` generated a fully optimized, production-ready bundle.

---

## 💻 Tech Stack

- **Frontend**: React 19, TypeScript 5.6, Vite 6, Tailwind CSS 4, Lucide React icons
- **Backend / API**: Node.js, Express, tsx
- **AI / LLM SDK**: `@google/genai` (Google Gemini 3.8 Flash)
- **Testing**: Vitest
- **State & Storage**: React Context API, LocalStorage persistence

---

## 🛠️ How to Run Locally

### 1. Clone & Install
```bash
git clone https://github.com/<your-username>/fitai.git
cd fitai
npm install
```
*(A small `.npmrc` file in the repo sets `legacy-peer-deps=true`, so a plain `npm install` works.)*

### 2. Configure Environment
```bash
cp .env.example .env
```
*(Optional: Add your `GEMINI_API_KEY` in `.env`. FITAI runs in offline grounded fallback mode without one!)*

### 3. Start Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 4. Run Test Suite
```bash
npm test
```

### 5. Check TypeScript & Build
```bash
npm run lint
npm run build
```

---

## 🔒 Security & Data Safeguards

1. **No Client-Side Secrets**: All Gemini SDK interactions occur on the Express backend (`server.ts`).
2. **Clinical Screening**: High-risk medical symptoms (cardiac distress, trauma, eating disorders) are intercepted before invoking AI models.
3. **Strict Git Ignore Rules**: `.gitignore` ensures all `.env*` files (except `.env.example`) and local build artifacts are never committed.
4. **Defensive Math**: All formulas handle zero-division, negative numbers, and `NaN` gracefully.

---

## 📖 Extended Documentation

- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [AI Architecture & Safety](docs/AI_ARCHITECTURE.md)
- [Data Model & Schemas](docs/DATA_MODEL.md)
- [Security Architecture](docs/SECURITY.md)
- [Product Specification](docs/PRODUCT_SPEC.md)
- [Developer Guide](docs/DEVELOPMENT_GUIDE.md)
- [Screenshots](docs/screenshots/README.md)

---

## 📄 License
MIT License. Open for educational, portfolio, and sports engineering development.
