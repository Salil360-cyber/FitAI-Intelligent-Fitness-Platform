# FITAI — Developer & Contributor Guide

## 1. Quick Start

### Prerequisites
- **Node.js**: Version 18.x or 20.x+
- **npm** or **bun**: Package manager

### Setup Steps
```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/fitai.git
cd fitai

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env and insert your GEMINI_API_KEY (optional; offline mode operates without it)

# 4. Start the development server
npm run dev
```
The application will start on **http://localhost:3000**.

---

## 2. Available Scripts

The project includes standard scripts defined in `package.json`:

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `tsx server.ts` | Launches the Express server and Vite development server on port 3000 |
| `npm test` | `vitest run` | Runs all 75 Vitest unit and integration tests across 9 suites |
| `npm run lint` | `tsc --noEmit` | Executes TypeScript type-checking across the entire codebase |
| `npm run build` | `vite build` | Compiles the production client bundle into `dist/` |
| `npm start` | `node server.ts` | Runs the full-stack server entry point in production mode |

---

## 3. Project Directory Structure

```
├── .env.example              # Clean environment template (no secrets)
├── .gitignore                # Production ignore rules
├── index.html                # HTML entry point with metadata
├── metadata.json             # AI Studio & applet metadata
├── package.json              # Dependencies and scripts
├── server.ts                 # Full-stack Express backend & Gemini API proxy
├── tsconfig.json             # TypeScript compiler configuration
├── vite.config.ts            # Vite bundler configuration
│
├── docs/                     # Comprehensive architecture and spec docs
│   ├── AI_ARCHITECTURE.md
│   ├── DATA_MODEL.md
│   ├── DEVELOPMENT_GUIDE.md
│   ├── PRODUCT_SPEC.md
│   ├── PROJECT_OVERVIEW.md
│   ├── SECURITY.md
│   ├── SYSTEM_ARCHITECTURE.md
│   └── screenshots/
│
├── src/                      # Client source code
│   ├── App.tsx               # Primary application orchestrator
│   ├── main.tsx              # React DOM render entry
│   ├── index.css             # Tailwind CSS styles
│   ├── components/           # UI components and view controllers
│   ├── context/              # FitnessContext reactive store
│   ├── server/               # Server-side safety and adaptation engines
│   ├── types/                # TypeScript type definitions
│   └── utils/                # Deterministic sports science engines
│
└── tests/                    # Automated Vitest test suites (75 tests)
```

---

## 4. Coding Standards & Principles
1. **Deterministic Separation**: All workout mathematics, periodization phases, fatigue indices, and ACWR bounds must remain in pure TypeScript utilities under `src/utils/`. Do **not** delegate arithmetic or progression bounds to LLM generation.
2. **Medical Precedence**: Safety checks (`src/server/safety.ts`) take precedence over workout adaptations. Never bypass safety filters.
3. **Immutable Ledger Integrity**: Workout completions must append to `workoutLedger` without mutating past historical entries.
4. **Beginner Clarity**: All user-facing controls and technical terms must maintain accessible explanations or tooltips.
