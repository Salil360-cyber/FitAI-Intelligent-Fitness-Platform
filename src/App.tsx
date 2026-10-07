import React from 'react';
import { FitnessProvider, useFitness } from './context/FitnessContext';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { WorkoutEngineView } from './components/WorkoutEngineView';
import { NutritionView } from './components/NutritionView';
import { HabitsView } from './components/HabitsView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { AICoachView } from './components/AICoachView';
import { HowToUseView } from './components/HowToUseView';
import { OnboardingModal } from './components/OnboardingModal';
import { ActiveWorkoutPlayer } from './components/ActiveWorkoutPlayer';
import { LandingPage } from './components/LandingPage';

const AppContent: React.FC = () => {
  const {
    isAuthenticated,
    currentTab,
    onboardingOpen,
    setOnboardingOpen,
  } = useFitness();

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      <Header />

      <main className="flex-1 pb-16">
        {currentTab === 'dashboard' && <DashboardView />}
        {currentTab === 'workouts' && <WorkoutEngineView />}
        {currentTab === 'nutrition' && <NutritionView />}
        {currentTab === 'habits' && <HabitsView />}
        {currentTab === 'progress' && <ProgressView />}
        {currentTab === 'profile' && <ProfileView />}
        {currentTab === 'coach' && <AICoachView />}
        {currentTab === 'help' && <HowToUseView />}
      </main>

      {/* Global Modals */}
      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
      <ActiveWorkoutPlayer />
    </div>
  );
};

export default function App() {
  return (
    <FitnessProvider>
      <AppContent />
    </FitnessProvider>
  );
}
