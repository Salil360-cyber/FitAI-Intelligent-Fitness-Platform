import React, { useState } from 'react';
import { useFitness } from '../context/FitnessContext';
import { FitnessGoal, ExperienceLevel, ActivityLevel, WorkoutLocation, DietaryPreference } from '../types/fitness';
import { Check, ArrowRight, ArrowLeft, Sparkles, X, Target, Dumbbell, ShieldAlert, Utensils, Moon } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, completeOnboarding } = useFitness();
  const [step, setStep] = useState<number>(1);
  const totalSteps = 6;

  // Form State initialized from user
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age);
  const [gender, setGender] = useState(user.gender);
  const [heightCm, setHeightCm] = useState(user.heightCm);
  const [weightKg, setWeightKg] = useState(user.weightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(user.targetWeightKg);

  const [goal, setGoal] = useState<FitnessGoal>(user.goal);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(user.experienceLevel);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(user.activityLevel);

  const [workoutLocation, setWorkoutLocation] = useState<WorkoutLocation>(user.workoutLocation);
  const [availableEquipment, setAvailableEquipment] = useState<string[]>(user.availableEquipment);
  const [preferredDurationMinutes, setPreferredDurationMinutes] = useState(user.preferredDurationMinutes);
  const [daysAvailablePerWeek, setDaysAvailablePerWeek] = useState(user.daysAvailablePerWeek);

  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>(user.dietaryPreference);
  const [allergiesText, setAllergiesText] = useState(user.allergiesOrDislikes.join(', '));

  const [averageSleepHours, setAverageSleepHours] = useState(user.averageSleepHours);
  const [stressLevel, setStressLevel] = useState(user.stressLevel);
  const [limitationsText, setLimitationsText] = useState(user.limitationsOrInjuries.join(', '));

  const [isSynthesizing, setIsSynthesizing] = useState(false);

  if (!isOpen) return null;

  const equipmentOptions = [
    'Barbells',
    'Dumbbells',
    'Cables',
    'Squat Rack',
    'Benches',
    'Kettlebells',
    'Resistance Bands',
    'Pull-up Bar',
    'Cardio Machines',
    'Bodyweight Only',
  ];

  const toggleEquipment = (item: string) => {
    setAvailableEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleFinish = () => {
    setIsSynthesizing(true);
    setTimeout(() => {
      completeOnboarding({
        name,
        age: Number(age) || 28,
        gender,
        heightCm: Number(heightCm) || 175,
        weightKg: Number(weightKg) || 75,
        targetWeightKg: Number(targetWeightKg) || 73,
        goal,
        experienceLevel,
        activityLevel,
        workoutLocation,
        availableEquipment: availableEquipment.length > 0 ? availableEquipment : ['Dumbbells', 'Bodyweight Only'],
        preferredDurationMinutes,
        daysAvailablePerWeek,
        dietaryPreference,
        allergiesOrDislikes: allergiesText ? allergiesText.split(',').map((s) => s.trim()).filter(Boolean) : [],
        averageSleepHours: Number(averageSleepHours) || 7.5,
        stressLevel,
        limitationsOrInjuries: limitationsText ? limitationsText.split(',').map((s) => s.trim()).filter(Boolean) : ['None'],
      });
      setIsSynthesizing(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6 sm:p-8 my-8 text-neutral-100">
        {/* Header & Progress */}
        <div className="flex items-center justify-between pb-5 border-b border-neutral-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step {step} of {totalSteps}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight mt-1 text-white">
              {step === 1 && 'Physical Baseline & Identity'}
              {step === 2 && 'Primary Goal & Experience'}
              {step === 3 && 'Training Location & Equipment'}
              {step === 4 && 'Weekly Availability & Schedule'}
              {step === 5 && 'Nutrition & Dietary Preferences'}
              {step === 6 && 'Sleep, Recovery & Limitations'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-neutral-800 h-1 rounded-full my-6 overflow-hidden">
          <div
            className="bg-emerald-400 h-full transition-all duration-300 ease-out"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="min-h-[320px] flex flex-col justify-between">
          {/* Step 1: Personal baseline */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Welcome to FITAI! 👋</strong> This quick 6-step setup personalizes your workouts, calculates safe starting weights, and configures your daily nutrition. You can change these anytime in your Profile.
                </span>
              </div>
              <p className="text-sm text-neutral-400">
                Let's establish your baseline bio-metrics to tailor training volume and caloric formulas.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    placeholder="e.g. Jordan Smith"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e: any) => setGender(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none text-neutral-200"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Current Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Target Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goal & Experience */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">Primary Objective</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'fat_loss', label: 'Fat Loss & Tone' },
                    { id: 'muscle_building', label: 'Muscle Building' },
                    { id: 'strength', label: 'Maximum Strength' },
                    { id: 'general_fitness', label: 'General Longevity' },
                    { id: 'endurance', label: 'Endurance & Cardio' },
                    { id: 'mobility', label: 'Mobility & Posture' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id as FitnessGoal)}
                      className={`p-3 rounded-xl border text-left transition-all text-xs font-medium ${
                        goal === g.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">Training Experience</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'beginner', label: 'Beginner', desc: '< 1 year regular training' },
                    { id: 'intermediate', label: 'Intermediate', desc: '1–3 years consistent lifting' },
                    { id: 'advanced', label: 'Advanced', desc: '3+ years structured periodization' },
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setExperienceLevel(lvl.id as ExperienceLevel)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        experienceLevel === lvl.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      <div className="text-xs font-semibold">{lvl.label}</div>
                      <div className="text-[11px] text-neutral-400 mt-1">{lvl.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">Daily Activity Level</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'sedentary', label: 'Desk / Sedentary' },
                    { id: 'lightly_active', label: 'Lightly Active' },
                    { id: 'moderately_active', label: 'Moderately Active' },
                    { id: 'very_active', label: 'Very Active / Physical' },
                  ].map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setActivityLevel(act.id as ActivityLevel)}
                      className={`p-2.5 rounded-lg border text-center text-xs transition-all ${
                        activityLevel === act.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Equipment & Location */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">Workout Environment</label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { id: 'gym', label: 'Commercial Gym' },
                    { id: 'home', label: 'Home Gym' },
                    { id: 'outdoors', label: 'Outdoors' },
                    { id: 'travel', label: 'Frequent Travel' },
                  ].map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setWorkoutLocation(loc.id as WorkoutLocation)}
                      className={`p-2.5 rounded-lg border text-center text-xs transition-all ${
                        workoutLocation === loc.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">
                  Available Equipment (Select all that apply)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {equipmentOptions.map((item) => {
                    const isSelected = availableEquipment.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleEquipment(item)}
                        className={`flex items-center justify-between p-2.5 rounded-lg border text-xs text-left transition-all ${
                          isSelected
                            ? 'border-emerald-500/70 bg-emerald-500/10 text-neutral-100 font-medium'
                            : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                        }`}
                      >
                        <span>{item}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Schedule */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">
                  Days Available Per Week: <span className="text-emerald-400 font-bold">{daysAvailablePerWeek} days</span>
                </label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5, 6].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setDaysAvailablePerWeek(days)}
                      className={`flex-1 py-3 rounded-xl border text-center text-sm font-semibold transition-all ${
                        daysAvailablePerWeek === days
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">
                  Preferred Session Duration: <span className="text-emerald-400 font-bold">{preferredDurationMinutes} minutes</span>
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[30, 45, 60, 75].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setPreferredDurationMinutes(mins)}
                      className={`py-3 rounded-xl border text-center text-xs font-medium transition-all ${
                        preferredDurationMinutes === mins
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {mins} mins
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Nutrition */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">Dietary Protocol</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'omnivore', label: 'Omnivore' },
                    { id: 'vegetarian', label: 'Vegetarian' },
                    { id: 'vegan', label: 'Vegan' },
                    { id: 'pescatarian', label: 'Pescatarian' },
                    { id: 'keto', label: 'Keto' },
                    { id: 'paleo', label: 'Paleo' },
                    { id: 'mediterranean', label: 'Mediterranean' },
                  ].map((diet) => (
                    <button
                      key={diet.id}
                      type="button"
                      onClick={() => setDietaryPreference(diet.id as DietaryPreference)}
                      className={`p-2.5 rounded-lg border text-center text-xs transition-all ${
                        dietaryPreference === diet.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-medium'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      {diet.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Food Allergies or Exclusions (comma separated)
                </label>
                <input
                  type="text"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  placeholder="e.g. Peanuts, Shellfish, Lactose"
                />
                <span className="text-[11px] text-neutral-500 mt-1 block">
                  FITAI will exclude these ingredients from your recommended meal plans.
                </span>
              </div>
            </div>
          )}

          {/* Step 6: Sleep & Limitations */}
          {step === 6 && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Avg Sleep (Hours / Night)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={averageSleepHours}
                    onChange={(e) => setAverageSleepHours(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Current Stress Level</label>
                  <select
                    value={stressLevel}
                    onChange={(e: any) => setStressLevel(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none text-neutral-200"
                  >
                    <option value="low">Low - Rested</option>
                    <option value="moderate">Moderate - Balanced</option>
                    <option value="high">High - High Demands</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Physical Limitations or Past Injuries
                </label>
                <input
                  type="text"
                  value={limitationsText}
                  onChange={(e) => setLimitationsText(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  placeholder="e.g. Left shoulder impingement, Mild lower back tightness"
                />
                <span className="text-[11px] text-neutral-500 mt-1 block">
                  The AI exercise engine automatically swaps compromising movements with joint-safe alternatives.
                </span>
              </div>

              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-400">
                <span className="text-neutral-200 font-semibold block mb-0.5">Safety &amp; Scope Note</span>
                FITAI provides adaptive strength and wellness guidance. We do not provide clinical medical diagnosis.
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-neutral-800/80 mt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
            ) : (
              <div />
            )}

            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm"
              >
                Next Step
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSynthesizing}
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                {isSynthesizing ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    Synthesizing Profile &amp; Plan...
                  </>
                ) : (
                  <>
                    Generate My Fitness Plan
                    <Sparkles className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
