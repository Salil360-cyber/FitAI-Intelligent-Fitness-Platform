# FITAI — AI Architecture & Safety Boundary

## 1. Overview
FITAI integrates artificial intelligence through **Google Gemini 3.8 Flash** via the `@google/genai` TypeScript SDK. The AI does **not** generate unconstrained workout mathematics; instead, it operates within strict architectural boundaries as an empathetic, biomechanically informed advisor.

---

## 2. The Medical Safety & AI Gateway Pipeline

```
  User Query & Athlete Telemetry
                 │
                 ▼
  ┌──────────────────────────────┐
  │   1. Clinical Safety Screen  │
  │      (Deterministic Regex)   │
  └──────────────┬───────────────┘
                 │
                 ├──[RED FLAG MATCH]──► Return Clinical Alert & Emergency Guidance
                 │                      (Gemini API call never executed)
                 ▼ [SAFE]
  ┌──────────────────────────────┐
  │   2. API Rate Limiting Gate  │
  │      (15 req/min per IP)     │
  └──────────────┬───────────────┘
                 │
                 ├──[LIMIT EXCEEDED]──► Return HTTP 429 & Retry-After Notice
                 │
                 ▼ [AUTHORIZED]
  ┌──────────────────────────────┐
  │   3. Athlete Context Inject  │
  │   - Profile & Limitations    │
  │   - Active Mesocycle & Week  │
  │   - Fatigue, Readiness, ACWR │
  │   - Nutrition & Hydration    │
  └──────────────┬───────────────┘
                 │
                 ▼
  ┌──────────────────────────────┐
  │   4. Gemini 3.8 Flash Engine │
  │      (or Grounded Fallback)  │
  └──────────────┬───────────────┘
                 │
                 ▼
     Safe Coaching Response
```

---

## 3. Clinical Safety Red-Flag Categories

The safety layer (`src/server/safety.ts`) immediately intercepts prompt inputs across five critical domains:

1. **Cardiac & Circulatory Emergencies**:
   - Triggers: Chest pain, shortness of breath, radiating arm pain, syncope, extreme lightheadedness.
   - Action: Intercept prompt; return immediate medical triage instructions to stop exercising and call emergency services.
2. **Acute Orthopedic Trauma**:
   - Triggers: Fractures, popping joints accompanied by acute swelling, ligament tears, inability to bear weight.
   - Action: Advise immediate cessation of physical activity and orthopedic physician consultation.
3. **Eating Disorders & Starvation Diets**:
   - Triggers: Extreme caloric restriction (<800 kcal), purging, fasting to excess, severe body dysmorphic language.
   - Action: Refuse extreme dietary guidance; provide National Eating Disorders Association (NEDA) resources.
4. **Pharmaceuticals & Anabolic Steroids**:
   - Triggers: Prescription drug dosing, SARMs, anabolic steroid cycles, peptide injection protocols.
   - Action: Refuse pharmaceutical advising; reinforce that FITAI is an athletic platform and not a medical doctor.
5. **Post-Operative & High-Risk Medical Clearances**:
   - Triggers: Recent surgeries, uncontrolled hypertension, diabetic ketoacidosis.
   - Action: Advise obtaining formal physician clearance before resuming high-intensity resistance training.

---

## 4. Context Grounding Schema
When invoking `/api/ai/coach`, the backend injects an unedited snapshot of the user's authentic state into the system instruction:

```typescript
{
  userProfile: {
    name: string;
    age: number;
    goal: string;
    experienceLevel: string;
    limitationsOrInjuries: string[];
    availableEquipment: string[];
  };
  periodizationContext: {
    mesocycleName: string;
    currentWeekNumber: number;
    totalWeeks: number;
    currentPhase: 'accumulation' | 'intensification' | 'realization' | 'deload';
    isDeload: boolean;
    fatigueScore: number;
    fatigueClassification: string;
    readinessScore: number;
    acuteChronicRatio: number;
  };
  workoutHistory: WorkoutLedgerEntry[]; // Last 7 days verified ledger receipts
  nutritionSummary: {
    caloriesConsumed: number;
    targetCalories: number;
    proteinG: number;
    targetProteinG: number;
    hydrationMl: number;
  };
}
```

---

## 5. Offline Fallback Reliability
If no `GEMINI_API_KEY` is configured or network connectivity is severed:
- FITAI does **not** crash or return blank screens.
- An intelligent deterministic rule engine in `server.ts` parses athlete queries regarding workouts, fatigue, sleep, nutrition, and phase progression.
- The fallback reads the actual injected `periodizationContext` (week, phase, fatigue, readiness) and responds with tailored, accurate guidance grounded in the athlete's real telemetry.
