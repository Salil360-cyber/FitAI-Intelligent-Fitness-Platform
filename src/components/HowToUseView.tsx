import React, { useState } from 'react';
import {
  HelpCircle,
  X,
  ChevronRight,
  BookOpen,
  Dumbbell,
  Play,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Flame,
  Activity,
  ShieldCheck,
  Info,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useFitness, NavigationTab } from '../context/FitnessContext';

export interface FitnessGlossaryTerm {
  id: string;
  term: string;
  shortDesc: string;
  simpleExplanation: string;
  practicalExample: string;
  category: 'training' | 'recovery' | 'periodization' | 'safety';
}

export const FITNESS_TERMS: FitnessGlossaryTerm[] = [
  {
    id: 'rpe',
    term: 'RPE (Rate of Perceived Exertion)',
    shortDesc: 'A 1 to 10 scale of how hard a set feels.',
    simpleExplanation:
      'RPE tells FITAI how challenging your exercise was. 10 is absolute maximum effort (could not do 1 more rep). 7 to 8 is a good working set where you could have done 2 or 3 more reps with good form.',
    practicalExample:
      'If you lift 20kg for 10 reps and feel like you could do 2 more reps before giving up, that is an RPE of 8.',
    category: 'training',
  },
  {
    id: 'progressive-overload',
    term: 'Progressive Overload',
    shortDesc: 'Gradually making exercises slightly more challenging over time.',
    simpleExplanation:
      'Your muscles adapt to the work you give them. To keep gaining strength or endurance, you gradually add a tiny bit of weight (+1 to 2.5kg) or an extra repetition once you master your current level.',
    practicalExample:
      'Instead of lifting 20kg forever, FITAI will recommend 22.5kg or 11 reps once your body is ready.',
    category: 'training',
  },
  {
    id: 'fatigue',
    term: 'Fatigue Score (0–100)',
    shortDesc: 'An estimate of how much stress recent workouts placed on your body.',
    simpleExplanation:
      'Every workout creates temporary fatigue in your muscles and nervous system. A score of 0–35 means you are fresh. 36–65 is normal training fatigue. Above 66 means you need more rest or sleep.',
    practicalExample:
      'If you complete 4 intense sessions in 4 days, your fatigue will rise. FITAI watches this to keep you from burning out.',
    category: 'recovery',
  },
  {
    id: 'readiness',
    term: 'Readiness Score (0–100)',
    shortDesc: 'How prepared your body is to perform and progress today.',
    simpleExplanation:
      'Readiness combines your sleep hours, recent workout stress, and recovery. High readiness (70–100) means green light for heavy lifts. Lower readiness suggests taking it easy or doing active recovery.',
    practicalExample:
      'If your readiness is 85/100, FITAI might suggest progressing weights. If it drops to 45/100, it may recommend a lighter session.',
    category: 'recovery',
  },
  {
    id: 'acwr',
    term: 'ACWR (Acute-to-Chronic Workload Ratio)',
    shortDesc: 'A sports science safety metric comparing this week’s workload to your last month.',
    simpleExplanation:
      'Acute is the training you did in the last 7 days. Chronic is your average over the last 28 days. A ratio between 0.8 and 1.3 is the "sweet spot" where you build fitness safely without sudden spikes.',
    practicalExample:
      'Suddenly doubling your training volume in one week creates a risky spike. ACWR helps FITAI catch this before injury occurs.',
    category: 'safety',
  },
  {
    id: 'periodization',
    term: 'Periodization & Mesocycle',
    shortDesc: 'A planned multi-week training cycle that rotates between phases.',
    simpleExplanation:
      'Instead of doing the exact same workout forever, training is structured in 4, 6, or 8-week blocks called "mesocycles". Each week has a specific purpose so your body continually adapts without hitting a plateau.',
    practicalExample:
      'Weeks 1–2 build volume, Week 3 builds strength, and Week 4 is a light deload so you return stronger.',
    category: 'periodization',
  },
  {
    id: 'accumulation',
    term: 'Accumulation Phase',
    shortDesc: 'The opening phase where you build volume and work capacity.',
    simpleExplanation:
      'The initial weeks of your training program. Focus is on higher repetitions, learning movement patterns, and building muscle stamina with moderate weight (RPE 6–7).',
    practicalExample:
      'Sets of 10–12 reps with comfortable rest to get your muscles accustomed to the routine.',
    category: 'periodization',
  },
  {
    id: 'intensification',
    term: 'Intensification Phase',
    shortDesc: 'The mid-cycle phase where weight increases and reps drop slightly.',
    simpleExplanation:
      'Once your body has adapted to the volume, FITAI increases the load and challenges your strength at RPE 7.5–8.5.',
    practicalExample:
      'Dropping from 10 reps to 6–8 reps with heavier dumbbells.',
    category: 'periodization',
  },
  {
    id: 'realization',
    term: 'Peak / Realization Phase',
    shortDesc: 'The peak performance week testing maximum strength or conditioning.',
    simpleExplanation:
      'The highest intensity week of your mesocycle. You demonstrate the strength you built over preceding weeks with top working sets (RPE 8.5–9).',
    practicalExample:
      'Setting personal records or lifting your heaviest target weights of the month.',
    category: 'periodization',
  },
  {
    id: 'deload',
    term: 'Deload Week',
    shortDesc: 'A scheduled easy week that lets your joints, nervous system, and muscles recover.',
    simpleExplanation:
      'During a deload, FITAI cuts the volume by 30–50% and reduces weights. This allows built-up fatigue to dissipate while preserving your strength gains.',
    practicalExample:
      'Doing 2 sets instead of 3 with 20% lighter weight so you feel refreshed for the next cycle.',
    category: 'periodization',
  },
  {
    id: 'training-volume',
    term: 'Training Volume (kg)',
    shortDesc: 'Total work done calculated as: Weight × Repetitions × Sets.',
    simpleExplanation:
      'Volume is a mathematical measure of your workout tonnage. Lifting 50kg for 10 reps across 3 sets equals 1,500 kg of volume.',
    practicalExample:
      'Tracking volume over months shows that you are doing more productive athletic work over time.',
    category: 'training',
  },
  {
    id: 'pr',
    term: 'PR (Personal Record)',
    shortDesc: 'The highest weight or volume you have achieved for an exercise.',
    simpleExplanation:
      'Whenever you lift a new heaviest weight for a set or achieve a milestone, FITAI records it in your athletic trophy cabinet on the Progress tab.',
    practicalExample:
      'If your previous best bench press was 30kg and you lift 32.5kg today, that is a new PR!',
    category: 'training',
  },
  {
    id: 'workout-ledger',
    term: 'Immutable Workout Ledger',
    shortDesc: 'A permanent, tamper-proof history of every completed session.',
    simpleExplanation:
      'Like an accountant’s balance sheet, FITAI stores every rep, set, and RPE you log permanently. The system uses this exact telemetry to calibrate your future workouts without guesswork.',
    practicalExample:
      'Every time you click "Finish Workout", an unchangeable receipt is added to your permanent athletic record.',
    category: 'safety',
  },
];

export const HowToUseView: React.FC = () => {
  const { setCurrentTab, startWorkout, workouts, setOnboardingOpen } = useFitness();
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [activeStepTab, setActiveStepTab] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const todayWorkout = workouts[0] || null;

  const steps = [
    {
      num: 1,
      title: 'Complete Your Profile',
      tagline: 'Teach FITAI your goals, equipment, and injuries',
      desc: 'Set your baseline measurements, choose your primary goal (e.g., hypertrophy, strength, fat loss), choose your available equipment, and note any joint limitations.',
      why: 'FITAI uses this exact profile to prescribe appropriate weights and filter out exercises that could aggravate joint issues.',
      actionLabel: 'Open Profile',
      actionTab: 'profile' as NavigationTab,
      items: [
        'Select your real equipment (dumbbells, barbells, or bodyweight).',
        'Add any injuries (e.g., shoulder impingement) so FITAI automatically applies safety substitutions.',
        'Review your daily calorie and protein targets.',
      ],
    },
    {
      num: 2,
      title: "Open Today's Workout",
      tagline: 'Find your prescribed training session',
      desc: 'From the Dashboard or Workouts tab, review today’s scheduled session. You will see target exercises, sets, reps, and estimated time.',
      why: 'No guessing what to do in the gym. Every movement is tailored to your current week of training.',
      actionLabel: "Start Today's Workout",
      actionTab: 'workouts' as NavigationTab,
      items: [
        'Check the workout difficulty and estimated duration (e.g. 45 mins).',
        'Inspect the exercise list and required equipment.',
        'Click "Start Session" or "Launch Player" when ready to train.',
      ],
    },
    {
      num: 3,
      title: 'Perform & Log Each Set',
      tagline: 'Record your real weights and reps in the live player',
      desc: 'When you do an exercise, enter what you actually completed. Tap the checkmark icon when the set is done to start the built-in rest timer.',
      why: 'FITAI uses your actual completed weights and reps to calculate progressive overload for your next session.',
      actionLabel: 'Launch Workout Player',
      actionTab: 'workouts' as NavigationTab,
      items: [
        'Perform the exercise following the form cues provided.',
        'Type your actual weight (kg) and actual reps.',
        'Click the checkmark to mark the set complete.',
        'Use the rest timer countdown between sets.',
      ],
    },
    {
      num: 4,
      title: 'Finish & Rate Your Exertion',
      tagline: 'Log your session and give feedback',
      desc: 'When you finish all exercises, click "Finish Workout". Select your perceived exertion (RPE 1 = very light, 3 = balanced target, 5 = maximum exhaustion).',
      why: 'If you select high fatigue, FITAI automatically schedules a lighter recovery session. If you felt great, it will suggest progressive overload.',
      actionLabel: 'View Workout Architecture',
      actionTab: 'workouts' as NavigationTab,
      items: [
        'Review your total session volume tonnage.',
        'Choose your perceived effort level on the 1–5 scale.',
        'Click "Save & Log Progress" to seal your workout receipt.',
      ],
    },
    {
      num: 5,
      title: 'Check Your Progress',
      tagline: 'Track consistency, volume, PRs, and fatigue',
      desc: 'Visit the Progress tab to review your training history, workout adherence percentage, personal records, and fatigue balance.',
      why: 'Visual proof of your improvement keeps you motivated and verifies that you are safely gaining strength over time.',
      actionLabel: 'View Progress',
      actionTab: 'progress' as NavigationTab,
      items: [
        'Check your mesocycle adherence percentage.',
        'Track your recent body weight logs.',
        'Review your personal records trophy wall.',
      ],
    },
    {
      num: 6,
      title: 'Consult Your AI Coach',
      tagline: 'Get 24/7 personalized answers grounded in your data',
      desc: 'The AI Coach is not a generic chatbot. It reads your actual workout history, fatigue score, sleep hours, and injury limitations to give tailored advice.',
      why: 'Ask about exercise form, nutrition timing, recovery adjustments, or what to do if you missed yesterday’s workout.',
      actionLabel: 'Ask AI Coach',
      actionTab: 'coach' as NavigationTab,
      items: [
        'Ask "What should I focus on today?"',
        'Ask "I am feeling tired today, what should I modify?"',
        'Ask "Explain my current training phase."',
      ],
    },
    {
      num: 7,
      title: 'Log Nutrition & Hydration',
      tagline: 'Fuel your recovery with balanced macros',
      desc: 'Visit the Nutrition tab to check your daily calorie target and protein breakdown. Tap completed meals or add custom foods.',
      why: 'Muscle repair and athletic progress require adequate protein and hydration. Track both with zero friction.',
      actionLabel: 'View Nutrition',
      actionTab: 'nutrition' as NavigationTab,
      items: [
        'Use the quick +250ml or +500ml water buttons.',
        'Check off meals as you eat them throughout the day.',
        'Switch dietary protocols (Balanced, High Protein, Keto, Plant-Based).',
      ],
    },
    {
      num: 8,
      title: 'Maintain Daily Consistency',
      tagline: 'Small atomic habits compound into big results',
      desc: 'Open the Habits tab to track daily wellness anchors like mobility work, 7+ hours of sleep, and hydration.',
      why: 'Streaks help you build lifelong fitness discipline. Check off today’s habits with a single tap.',
      actionLabel: 'View Habits',
      actionTab: 'habits' as NavigationTab,
      items: [
        'Tap the checkmark for each completed daily habit.',
        'Watch your 7-day adherence matrix fill up.',
        'Keep your streak alive day by day.',
      ],
    },
  ];

  const filteredTerms = FITNESS_TERMS.filter((t) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.term.toLowerCase().includes(q) ||
      t.shortDesc.toLowerCase().includes(q) ||
      t.simpleExplanation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-950 border border-neutral-800 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Beginner-Friendly Operating Guide</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              How to Use FITAI 👋
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Welcome! Whether you have never lifted weights before or are an experienced athlete,
              FITAI does the planning, math, and safety monitoring for you. Follow these simple steps
              to achieve your fitness goals.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {todayWorkout && (
              <button
                onClick={() => startWorkout(todayWorkout.id)}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Today's Workout</span>
              </button>
            )}
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs border border-neutral-700 transition-colors"
            >
              <span>Go to Dashboard</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Primary Workflow Grid: 8 Guided Steps */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              The 8-Step FITAI Workflow
            </h2>
            <p className="text-xs text-neutral-400">
              Click any step to read clear instructions and jump directly to that screen.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 self-start sm:self-auto">
            Zero Guesswork
          </span>
        </div>

        {/* Step Selector Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {steps.map((st) => (
            <button
              key={st.num}
              onClick={() => setActiveStepTab(st.num)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 border ${
                activeStepTab === st.num
                  ? 'bg-emerald-500 text-neutral-950 border-emerald-400 font-bold shadow-sm'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full text-[10px] font-mono flex items-center justify-center ${
                  activeStepTab === st.num ? 'bg-neutral-950 text-emerald-400' : 'bg-neutral-800 text-neutral-300'
                }`}
              >
                {st.num}
              </span>
              <span>{st.title}</span>
            </button>
          ))}
        </div>

        {/* Active Step Detailed Card */}
        {(() => {
          const currentStep = steps.find((s) => s.num === activeStepTab) || steps[0];
          return (
            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                    <span>STEP {currentStep.num} OF {steps.length}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-neutral-300">{currentStep.tagline}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {currentStep.title}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  {currentStep.num === 1 ? (
                    <button
                      onClick={() => setOnboardingOpen(true)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white transition-colors"
                    >
                      Run Guided Setup
                    </button>
                  ) : null}
                  <button
                    onClick={() => {
                      if (currentStep.actionTab === 'workouts' && todayWorkout && currentStep.num === 3) {
                        startWorkout(todayWorkout.id);
                      } else {
                        setCurrentTab(currentStep.actionTab);
                      }
                    }}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-sm transition-colors"
                  >
                    <span>{currentStep.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-3">
                  <h4 className="font-semibold text-neutral-200 uppercase tracking-wider text-[11px]">
                    What to do
                  </h4>
                  <p className="text-neutral-300 leading-relaxed text-sm">
                    {currentStep.desc}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {currentStep.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-neutral-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-emerald-400 text-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Why this matters</span>
                    </div>
                    <p className="text-neutral-300 mt-2 leading-relaxed text-xs">
                      {currentStep.why}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-900 flex items-center justify-between text-neutral-400 text-[11px]">
                    <span>Need extra help on this step?</span>
                    <button
                      onClick={() => setCurrentTab('coach')}
                      className="text-emerald-400 font-semibold hover:underline"
                    >
                      Ask AI Coach →
                    </button>
                  </div>
                </div>
              </div>

              {/* Step Navigation footer */}
              <div className="flex items-center justify-between pt-4 border-t border-neutral-800 text-xs">
                <button
                  type="button"
                  disabled={currentStep.num === 1}
                  onClick={() => setActiveStepTab(currentStep.num - 1)}
                  className="px-4 py-2 rounded-lg text-neutral-400 hover:text-white disabled:opacity-30 hover:bg-neutral-800 transition-colors"
                >
                  ← Previous Step
                </button>
                <div className="font-mono text-neutral-500 text-[11px]">
                  Step {currentStep.num} of {steps.length}
                </div>
                <button
                  type="button"
                  disabled={currentStep.num === steps.length}
                  onClick={() => setActiveStepTab(currentStep.num + 1)}
                  className="px-4 py-2 rounded-lg text-emerald-400 hover:text-emerald-300 disabled:opacity-30 hover:bg-neutral-800 transition-colors font-medium"
                >
                  Next Step →
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Fitness Terms & Vocabulary Glossary */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>What Does This Mean? (Beginner Fitness Dictionary)</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Clear, simple explanations for sports science concepts used in FITAI.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              placeholder="Search terms (e.g. RPE, Deload)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-1.5 text-xs text-neutral-200 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Dictionary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTerms.map((item) => {
            const isExpanded = selectedTermId === item.id;
            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 flex flex-col justify-between hover:border-neutral-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{item.term}</h3>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 border border-neutral-700 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-300/90 font-medium mt-1">
                    {item.shortDesc}
                  </p>
                  <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                    {item.simpleExplanation}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-800/80 space-y-2">
                  <div className="text-[11px] text-neutral-400 bg-neutral-950 p-2.5 rounded-xl border border-neutral-800">
                    <strong className="text-neutral-200">Example: </strong>
                    <span>{item.practicalExample}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredTerms.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs">
            No terms found matching "{searchQuery}". Try searching for RPE, Deload, Fatigue, or Volume.
          </div>
        )}
      </div>

      {/* Safety & Medical Disclaimers */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-400 space-y-2">
        <div className="flex items-center gap-2 text-white font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Safety &amp; Clinical Guardrails in FITAI</span>
        </div>
        <p className="leading-relaxed text-neutral-300">
          FITAI is engineered with built-in orthopedic safety logic. If you report pain or orthopedic
          injuries in your profile, the system automatically substitutes high-risk exercises (for example,
          swapping overhead presses for joint-friendly neutral floor presses if you have shoulder impingement).
        </p>
        <p className="leading-relaxed text-neutral-400 text-[11px]">
          Always warm up thoroughly, prioritize clean movement technique over heavy loads, and consult a physician
          if you experience sharp joint pain, dizziness, or chest discomfort.
        </p>
      </div>
    </div>
  );
};
