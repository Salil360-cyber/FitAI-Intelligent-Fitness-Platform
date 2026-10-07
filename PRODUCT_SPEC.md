# FITAI Product Specification

## 1. Product Vision

FITAI is an intelligent personal fitness and wellness platform that combines structured strength training, precision macronutrient guidance, atomic habit tracking, and responsive AI coaching into an integrated consumer experience.

## 2. Core User Personas

- **The Structured Lifter**: Wants clear exercise cues, progressive overload tracking, set/rep targets, and automatic deloading when fatigue accumulates.
- **The Busy Professional**: Needs rapid daily orientation ("What should I do today?"), 30–45 minute efficient sessions, and quick hydration/nutrition logging.
- **The Recomposition Athlete**: Tracks calories, protein grams, bodyweight trajectory, and joint safety considerations.

## 3. Functional Requirements

### 3.1 Onboarding & Assessment
- Collects name, age, gender, height, current weight, target weight.
- Captures primary fitness objective (e.g. Muscle Building, Fat Loss, Strength, Longevity, Mobility).
- Gathers equipment availability (Gym, Dumbbells, Bodyweight, Bands) and schedule (2–6 days/week).
- Records dietary protocol (Omnivore, Vegetarian, Vegan, Keto, etc.) and known joint injuries.
- Auto-calculates baseline caloric expenditure, macronutrient breakdown (2.0g protein/kg), and daily water targets.

### 3.2 Daily Command Dashboard
- High-priority banner presenting today's scheduled workout.
- Live progress bars for Caloric Intake, Protein, and Water.
- Quick logging controls (+250ml / +500ml water, meal checkoff).
- Habit adherence status with streak counters.
- Adaptive AI notices responding to accumulated fatigue or missed workouts.

### 3.3 Workout Engine & Active Player
- Multi-day mesocycle display supporting Beginner, Intermediate, and Advanced tiers.
- Biomechanical instructions and safety notes for each movement.
- Interactive workout session player:
  - Working set table with editable actual weight and reps
  - Rest countdown timer with +30s extension and skip buttons
  - Exercise navigation and skip support
  - Post-session Perceived Exertion (RPE 1-5) logging

### 3.4 Nutrition & Hydration System
- Daily macro dials (Calories, Protein, Carbs, Fats) updated in real-time as meals are logged.
- Planned meal breakdown (Breakfast, Lunch, Dinner, Snack) with ingredient listings.
- Custom meal logger for ad-hoc nutritional entries.
- Explicit non-medical disclaimer regarding general dietary guidance.

### 3.5 Atomic Habit Matrix
- Habit tracking across training, hydration, sleep, steps, and mobility.
- Visual 7-day adherence grid and streak counters.
- Ability to add custom habits with measurable target values and units.

### 3.6 Performance Telemetry & Progress
- Bodyweight trajectory plotted via interactive SVG chart with hoverable data points.
- Weekly workout completion bar chart comparing planned vs actual sessions.
- Verified Personal Records (PRs) table with milestone logging.
- Grounded AI insight synthesis based strictly on real application logs.

### 3.7 AI Coach
- Conversational interface utilizing `gemini-3.8-flash`.
- Injected with active user context (goals, limitations, today's workout, daily calories).
- Contextual quick-prompt chips for common questions (fatigue, meal timing, missed workouts).
- Hard medical safety boundaries intercepting high-risk symptoms and directing users to licensed clinicians.
