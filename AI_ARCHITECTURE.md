# FITAI AI Architecture & Prompt Engineering

## 1. Overview

The AI layer in FITAI is designed according to the `@google/genai` modern SDK specification and operates entirely server-side in `server.ts`. Client bundles never import `@google/genai` or encounter API secrets.

```
Client (React)
      │
      │ POST /api/ai/coach { prompt, userProfile, conversationHistory, currentWorkout }
      ▼
Server (Express)
      │
      ├── 1. Medical Risk Rule Engine (Keyword / Symptom Screening)
      │      └── If risk detected -> Instant Emergency Safety Response
      │
      ├── 2. Prompt & Context Synthesis
      │      └── Injects User Profile, Goals, Limitations, Workout State
      │
      ├── 3. GoogleGenAI Instance (gemini-3.8-flash)
      │      └── Telemetry Header: 'User-Agent': 'aistudio-build'
      │
      └── 4. Graceful Fallback / Resilience Handler
             └── Deterministic athletic response if API offline or rate-limited
```

## 2. Model Selection

- **Primary Model**: `gemini-3.8-flash`
  - Chosen for fast inference latency, concise responses, and strong reasoning on biomechanics and nutritional energy equations.
- **Thinking Configuration**: Standard default reasoning level suitable for rapid chat interactions and structured plan modifications.

## 3. Endpoints & Schemas

### 3.1 `/api/ai/coach`
- **Method**: `POST`
- **Inputs**:
  - `prompt`: User message string
  - `userProfile`: User object including goal, experience level, caloric targets, injuries
  - `conversationHistory`: Array of recent user/assistant turns
  - `currentWorkout`: Active or scheduled workout session
- **System Instruction**:
  - Enforces empathetic, concise, evidence-based athletic advice.
  - Prohibits medical diagnoses, medication prescriptions, or clinical promises.
  - Urges professional healthcare evaluation for acute pain or eating disorders.

### 3.2 `/api/ai/adapt-plan`
- **Method**: `POST`
- **Inputs**:
  - `reason`: User-specified reason (e.g. "Fatigued today", "Shoulder irritation")
  - `workout`: Original workout object with exercises and sets
  - `userProfile`: Biometric context
- **Output**:
  - JSON payload with `modifiedTitle`, `adaptationNotes`, and `recommendedChanges` (e.g., set volume reduction, joint-safe exercise substitutions).

### 3.3 `/api/ai/insights`
- **Method**: `POST`
- **Inputs**:
  - `progressLogs`: Recent bodyweight and workout logs
  - `habits`: Habit completion rates and streaks
  - `userProfile`: Target parameters
- **Output**:
  - Structured array of insights categorized by `consistency`, `recovery`, `nutrition`, or `progress` with concrete action steps.

## 4. Medical Guardrails & Safety Strategy

The system enforces a multi-tier safety architecture:
1. **Deterministic Rule Screening**: Checks incoming user queries for acute medical distress markers (e.g., chest pain, fainting, fractures, eating disorders) and bypasses LLM generation with immediate medical escalation.
2. **Model System Instructions**: Directs Gemini to function strictly as a fitness and conditioning guide, disallowing diagnostic or prescriptive medical language.
3. **UI Transparency**: Every view includes persistent disclaimers clarifying that all generated plans represent general fitness guidance requiring healthcare consultation for underlying conditions.
