import React from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  Dumbbell,
  Sparkles,
  TrendingUp,
  Flame,
  ShieldCheck,
  ArrowRight,
  Activity,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { login, setOnboardingOpen, setCurrentTab } = useFitness();

  const handleStart = () => {
    login('Jordan Smith', 'jordan.smith@example.com');
    setOnboardingOpen(true);
  };

  const handleDemo = () => {
    login('Alex Rivera', 'alex.rivera@example.com');
    setCurrentTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Top Header */}
      <header className="w-full border-b border-neutral-900 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Dumbbell className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            FIT<span className="text-emerald-400">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDemo}
            className="px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
          >
            Explore Live Demo
          </button>
          <button
            onClick={handleStart}
            className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Adaptive Fitness Engine</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Intelligent conditioning calibrated to your body, goals, and daily recovery.
        </h1>

        <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          FITAI fuses structured biomechanical workout planning, macronutrient fuel timing, progressive habit tracking, and 24/7 conversational coaching.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <button
            onClick={handleStart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            <span>Start Setup &amp; Onboarding</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleDemo}
            className="w-full sm:w-auto px-7 py-3 text-sm font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl transition-colors"
          >
            Explore Interactive App
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 text-left">
          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Adaptive Periodization</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Programs dynamically adjust when fatigue strikes or workouts are missed. No rigid templates; each session responds to your real recovery capacity.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Precision Nutrition</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Targeted macronutrient distribution, whole-food ingredient breakdowns, and hydration tracking configured around your dietary protocols.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Ethical AI Boundaries</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Built with rigorous medical safety boundaries. FITAI empowers performance while advising healthcare review whenever injury or acute distress arises.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-6 px-6 text-center text-xs text-neutral-500">
        FITAI · Intelligent Personal Fitness &amp; Wellness Platform · Designed for high performance and longevity.
      </footer>
    </div>
  );
};
