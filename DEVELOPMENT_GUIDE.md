# FITAI Development & Operations Guide

## 1. Local Development Setup

### Prerequisites
- Node.js >= 20 (Node 22 recommended)
- npm >= 9

### Environment Setup
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```
Ensure `GEMINI_API_KEY` is configured in your environment or injected via AI Studio secrets.

### Starting the Server
```bash
npm run dev
```
This boots `server.ts` with `tsx`, binding Express to port 3000 and mounting Vite in middleware mode.

---

## 2. Available Scripts

- `npm run dev`: Runs the full-stack development server with hot TypeScript execution.
- `npm run build`: Executes the production Vite build, emitting bundled client assets to `dist/`.
- `npm run start`: Starts the production server serving built static assets from `dist/`.
- `npm run lint`: Validates TypeScript types across the entire project (`tsc --noEmit`).

---

## 3. Extending the Platform

### Adding a New Exercise
1. Open `src/types/fitness.ts` if adjusting data types.
2. In `src/utils/initialData.ts`, add the new exercise object to one of the workouts in `INITIAL_WORKOUTS`.
3. Include target muscle, rest period in seconds, instructions, and safety notes.

### Modifying AI Coaching System Instructions
1. Open `server.ts`.
2. Locate the `/api/ai/coach` endpoint.
3. Update `systemInstruction` with new coaching guidelines or specific biomechanical frameworks.
4. Verify tests and medical boundary triggers.

---

## 4. Testing Edge Cases & Verification Checklist

- [x] **Authentication & Onboarding**: Re-running onboarding updates baseline targets (calories, protein, water) across all views.
- [x] **Workout Player**: Starting workout opens modal; checking off a set triggers the rest countdown timer; finish button logs intensity.
- [x] **Macronutrient Tracking**: Checking meals immediately updates total calories and protein progress bars.
- [x] **Hydration**: Quick buttons (+250ml, +500ml) increment daily water and advance hydration habit streaks.
- [x] **Habit Tracker**: Toggling habit today updates streak count and 7-day adherence matrix.
- [x] **AI Coach**: Supports natural queries with fallback resilience when offline; immediately flags severe medical symptoms.
- [x] **Responsive UI**: Verified on desktop, tablet, and mobile viewports with clean navigation.
