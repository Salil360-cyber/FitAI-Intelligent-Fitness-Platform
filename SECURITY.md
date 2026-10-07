# FITAI Security & Privacy Policy

## 1. Credential & Key Management

- **Zero Client Leakage**: The Google Gemini API key (`process.env.GEMINI_API_KEY`) is stored strictly in server-side environment variables and is never transmitted to the browser or bundled in client-side code.
- **No Client UI for Keys**: The platform does not request or prompt end-users to enter API keys within UI forms.
- **Proxy Communication**: All AI and business operations communicate through internal server-side proxy routes (`/api/*`).

## 2. Input Validation & Sanitization

- Server endpoints enforce JSON request parsing with size limits (`10mb`).
- Numerical inputs for body metrics (weight, height, sets, reps) are sanitized and validated against safe biological ranges.
- Free-form text fields in chat and notes are stripped of unsafe executable scripts and screened for safety triggers.

## 3. Data Privacy & Local Persistence

- Active state (workouts, meals, biometrics, habit histories) resides securely within the user's browser sandbox via structured `localStorage` with version-keyed schemas.
- In production, user records can be bound to authenticated database sessions with Row-Level Security (RLS) ensuring athletes access only their own private logs.

## 4. Medical Boundary & Liability Protection

- Pre-inference screening intercepts high-risk somatic indicators (cardiac distress, bone fractures, eating disorders) and issues emergency medical notices.
- Nutritional suggestions explicitly disclaim diagnostic and treatment authority, advising consultation with certified physicians and clinical dietitians.
