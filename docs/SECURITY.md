# FITAI — Security Architecture & Data Safeguards

## 1. Threat Model & Boundaries
FITAI implements defensive security across five distinct layers:
1. **API Rate Limiting & Denial of Service Protection**
2. **Clinical Safety Screening & Non-Diagnostic Guardrails**
3. **Defensive Input Sanitization & Mathematical Safety**
4. **Environment Secret Protection & Zero-Client Key Leakage**
5. **Immutable Historical Data Integrity**

---

## 2. API Rate Limiting (`server.ts`)
The server enforces a sliding window rate limiter on all AI generation endpoints:
- **Rate Limit**: Maximum of **15 requests per 60 seconds** per client IP address.
- **Header Telemetry**: Rejection responses return `HTTP 429 Too Many Requests` with a human-readable retry notice.
- **Resource Protection**: Prevents abusive automated loops or runaway token usage.

---

## 3. Clinical Safety Screening
Incoming coaching requests are evaluated by the clinical safety engine in `src/server/safety.ts`.
- **Heuristic Regex Scanning**: Checks user input against high-risk token dictionaries for cardiac distress, acute joint trauma, suicidal ideation, anorexia/starvation patterns, and anabolic steroids.
- **Pre-Execution Interception**: If a red flag is matched, the backend **aborts the Gemini API call entirely**, returns an immediate clinical disclaimer, and instructs the user to seek emergency medical attention.

---

## 4. Input Sanitization & Mathematical Safety
Fitness programming equations are vulnerable to invalid numeric parameters (`NaN`, negative numbers, `Infinity`, division by zero). FITAI safeguards all numeric calculations:

```typescript
// Example: Safe ACWR Calculation in src/utils/fatigueEngine.ts
const acuteChronicRatio = chronicWorkloadKg > 0 
  ? Math.min(2.5, Math.max(0, acuteWorkloadKg / chronicWorkloadKg))
  : 1.0;

// Example: Safe Load & Rep Sanitization in src/server/adaptationEngine.ts
const safeWeight = Number.isFinite(s.targetWeightKg) && s.targetWeightKg > 0 
  ? Math.max(1, s.targetWeightKg) 
  : undefined;
const safeReps = Number.isFinite(s.targetReps) && s.targetReps > 0 
  ? Math.max(1, Math.min(30, s.targetReps)) 
  : 10;
```

---

## 5. Environment & Secret Protection
- **Zero Client-Side Keys**: The client SPA never holds the `GEMINI_API_KEY`. All Gemini SDK operations are isolated within `server.ts`.
- **Git Protection**: `.gitignore` strictly ignores `.env*` files with an exception only for the non-secret template `!.env.example`.
- **Public Template Audit**: `.env.example` contains only placeholder keys (`MY_GEMINI_API_KEY`, `MY_APP_URL`) and zero production secrets.

---

## 6. Immutable Ledger Integrity
- **Tamper Resistance**: Once a workout session is submitted via `completeWorkout()`, the session is converted into an immutable `WorkoutLedgerEntry`.
- **Historical Immutability**: Historical entries in the ledger cannot be retroactively modified or overwritten by subsequent routine adjustments, preserving genuine progress telemetry.
