import React from 'react';
import { useFitness, NavigationTab } from '../context/FitnessContext';
import { MessageSquare, Sparkles, User, Dumbbell, Flame, HelpCircle } from 'lucide-react';

export const Header: React.FC = () => {
  const { currentTab, setCurrentTab, user, setOnboardingOpen } = useFitness();

  const navLinks: { tab: NavigationTab; label: string }[] = [
    { tab: 'dashboard', label: 'Dashboard' },
    { tab: 'workouts', label: 'Workouts' },
    { tab: 'nutrition', label: 'Nutrition' },
    { tab: 'habits', label: 'Habits' },
    { tab: 'progress', label: 'Progress' },
    { tab: 'help', label: 'How to Use' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800/80 bg-neutral-950/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className="flex items-center gap-2 group text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
              <Dumbbell className="w-4 h-4" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white font-sans">
              FIT<span className="text-emerald-400">AI</span>
            </span>
          </button>
        </div>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-400">
          {navLinks.map(({ tab, label }) => {
            const isActive = currentTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setCurrentTab(tab)}
                className={`transition-colors py-1 relative whitespace-nowrap ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {label}
                {isActive && (
                  <span className="absolute -bottom-3.5 left-0 right-0 h-0.5 bg-emerald-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-2 primary actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentTab('coach')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
              currentTab === 'coach'
                ? 'bg-emerald-500 text-neutral-950 border-emerald-400 shadow-sm shadow-emerald-500/20'
                : 'bg-neutral-900 border-neutral-700 text-neutral-200 hover:bg-neutral-800 hover:border-neutral-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="whitespace-nowrap">AI Coach</span>
          </button>

          <button
            onClick={() => setCurrentTab('profile')}
            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-lg border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-800/80 transition-colors text-left"
            title="Fitness Profile"
          >
            <div className="w-6 h-6 rounded-md bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-300 text-xs font-bold">
              {user.name.charAt(0)}
            </div>
            <span className="hidden sm:inline text-xs font-medium text-neutral-300 max-w-[90px] truncate">
              {user.name.split(' ')[0]}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile subnav */}
      <div className="md:hidden flex items-center justify-around pt-3 border-t border-neutral-900 mt-2 text-xs text-neutral-400 overflow-x-auto">
        {navLinks.map(({ tab, label }) => (
          <button
            key={tab}
            onClick={() => setCurrentTab(tab)}
            className={`py-1 px-2 whitespace-nowrap ${
              currentTab === tab ? 'text-emerald-400 font-semibold' : 'hover:text-neutral-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </header>
  );
};
