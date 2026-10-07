import { Workout, Exercise, ExerciseSet, UserProfile, WorkoutAdaptationResult, ExerciseAdaptationDetail } from '../types/fitness';

/**
 * Helper to ensure numeric sanity and prevent NaN, 0, or negative prescription values.
 */
function sanitizePrescription(
  sets: ExerciseSet[],
  fallbackReps = 8
): ExerciseSet[] {
  const safeFallback = Number.isFinite(fallbackReps) && fallbackReps > 0 ? Math.round(fallbackReps) : 8;
  return sets.map((s, idx) => {
    const rawReps = Number(s.targetReps);
    const validReps = Number.isFinite(rawReps) && rawReps > 0 ? Math.round(rawReps) : safeFallback;
    
    let validWeight: number | undefined = undefined;
    if (s.targetWeightKg !== undefined && s.targetWeightKg !== null) {
      const rawWeight = Number(s.targetWeightKg);
      if (Number.isFinite(rawWeight)) {
        validWeight = Math.max(0, Math.round(rawWeight * 10) / 10);
      }
    }

    return {
      ...s,
      setNumber: idx + 1,
      targetReps: validReps,
      targetWeightKg: validWeight,
      completed: false,
    };
  });
}

/**
 * Intelligent rule-governed workout adaptation engine.
 * Computes deterministic, clinically sound exercise substitutions,
 * set reductions, load adjustments, and rest intervals.
 * 
 * Supports structured triggers:
 * - 'RPE_INTENSIFY' / 'intensify'
 * - 'MISSED_SESSION_EXPRESS' / 'reschedule'
 * - 'FATIGUE_DELOAD' / 'deload' / 'recover'
 * - 'SHOULDER_SPARING'
 * - 'SPINAL_SPARING'
 * - 'EQUIPMENT_DUMBBELL'
 */
export function adaptWorkoutPlan(
  reason: string,
  workout: Workout,
  userProfile?: Partial<UserProfile>,
  triggerType?: string
): WorkoutAdaptationResult {
  const lower = (reason || '').toLowerCase();
  const trig = (triggerType || '').toUpperCase();
  const details: ExerciseAdaptationDetail[] = [];

  // 1. Structured & keyword detection
  const isMissed = trig === 'MISSED_SESSION_EXPRESS' || lower.includes('missed scheduled') || lower.includes('missed session') || lower.includes('missed workout');
  const isTime = isMissed || trig === 'TIME_LIMITED' || lower.includes('time') || lower.includes('minute') || lower.includes('25') || lower.includes('30') || lower.includes('quick') || lower.includes('short') || lower.includes('express');
  
  const isIntensify = trig === 'RPE_INTENSIFY' || trig === 'INTENSIFY' || (!isMissed && (
    lower.includes('intensif') ||
    lower.includes('low exertion') ||
    lower.includes('rpe 1') ||
    lower.includes('rpe 2') ||
    lower.includes('overload') ||
    lower.includes('capacity')
  ));

  const isShoulder = trig === 'SHOULDER_SPARING' || lower.includes('shoulder') || lower.includes('impingement') || lower.includes('rotator') || lower.includes('pec') || lower.includes('pressing') ||
    (userProfile?.limitationsOrInjuries || []).some((l) => l.toLowerCase().includes('shoulder'));

  const isBack = trig === 'SPINAL_SPARING' || lower.includes('back') || lower.includes('spine') || lower.includes('lumbar') ||
    (userProfile?.limitationsOrInjuries || []).some((l) => l.toLowerCase().includes('back') || l.toLowerCase().includes('spine'));

  const isEquipment = trig === 'EQUIPMENT_DUMBBELL' || lower.includes('barbell') || lower.includes('dumbbell') || lower.includes('equipment') || lower.includes('home') || lower.includes('cable');

  // isFatigue ONLY activates if explicitly requested, or if no other trigger matched at all (fallback)
  let isFatigue = (trig === 'FATIGUE_DELOAD' || trig === 'DELOAD' || trig === 'RECOVER') ||
    (!isIntensify && !isMissed && !isTime && (
      lower.includes('tired') ||
      lower.includes('fatigue') ||
      lower.includes('exhaust') ||
      lower.includes('sore') ||
      lower.includes('sleep') ||
      lower.includes('deload') ||
      lower.includes('recovery') ||
      lower.includes('rpe 4') ||
      lower.includes('rpe 5')
    ));

  // Default fallback ONLY if nothing matched at all
  if (!isFatigue && !isShoulder && !isBack && !isTime && !isEquipment && !isIntensify) {
    isFatigue = true;
  }

  // Idempotency guards: prevent runaway compounded adaptations if applied repeatedly
  const alreadyDeloaded = workout.title.includes('Deload') || workout.adaptationDetails?.some((d) => d.trigger.includes('Fatigue'));
  const alreadyIntensified = workout.title.includes('Intensified') || workout.adaptationDetails?.some((d) => d.trigger.includes('Low Exertion'));
  const alreadyExpress = workout.title.includes('Express') || workout.adaptationDetails?.some((d) => d.trigger.includes('Time') || d.trigger.includes('Missed'));

  let modifiedTitle = workout.title;
  let adaptationNotes = '';
  let adaptedExercises: Exercise[] = JSON.parse(JSON.stringify(workout.exercises));
  const orthopedicModifiedExerciseNames = new Set<string>();

  // -------------------------------------------------------------
  // 1. Time Constraint / Missed Session (< 30 minutes / Express)
  // -------------------------------------------------------------
  if (isTime) {
    if (!modifiedTitle.includes('Express 25-Min Split')) {
      modifiedTitle = `${workout.title} (Express 25-Min Split)`;
    }
    adaptationNotes = isMissed
      ? 'Consolidated missed training volume into an Express 25-minute split with 2 priority compound movements (2 working sets each) to preserve weekly frequency without volume dumping.'
      : 'Volume consolidated around primary compound movements with 2 working sets each to respect 25-minute constraint.';

    // Keep top 2 compound exercises, truncate isolations (ensure minimum 1 exercise)
    const countToKeep = Math.min(Math.max(1, adaptedExercises.length), 2);
    adaptedExercises = adaptedExercises.slice(0, countToKeep).map((ex) => {
      const origSetsStr = `${ex.sets.length} sets × ${ex.sets[0]?.targetReps || 10} reps`;
      // Max 2 working sets per movement
      const trimmedSets = sanitizePrescription(ex.sets.slice(0, 2), 10);
      const newSetsStr = `${trimmedSets.length} sets × ${trimmedSets[0]?.targetReps || 10} reps`;

      if (!details.some((d) => d.originalExerciseName === ex.name && d.trigger.includes('25 Minutes'))) {
        details.push({
          trigger: isMissed ? 'Missed Scheduled Session (Express Consolidation)' : 'Time Limitation (25 Minutes)',
          reason: isMissed
            ? 'Consolidate training into highest-ROI compound motor units to preserve weekly frequency without volume dumping'
            : 'Consolidate session around highest-ROI compound motor units',
          originalExerciseName: ex.name,
          originalSetsReps: origSetsStr,
          adaptedExerciseName: ex.name,
          adaptedSetsReps: newSetsStr,
          safetyCheck: 'Limits session to 4 total working sets across primary movements, eliminating acute overtraining risk',
        });
      }

      return {
        ...ex,
        sets: trimmedSets,
        restPeriodSeconds: 60,
      };
    });
  }

  // -------------------------------------------------------------
  // 2. Shoulder Impingement / Joint Irritation (Medical Priority)
  // -------------------------------------------------------------
  if (isShoulder) {
    if (!modifiedTitle.includes('Shoulder Sparing')) {
      modifiedTitle = `${modifiedTitle} (Shoulder Sparing & Neutral Grip)`;
    }
    adaptationNotes = `${adaptationNotes} Replaced overhead and wide-flared pressing with neutral-grip dumbbell and cable pushdowns to protect subacromial space.`.trim();

    adaptedExercises = adaptedExercises.map((ex) => {
      const exNameLower = ex.name.toLowerCase();
      if (
        exNameLower.includes('overhead') ||
        exNameLower.includes('bench') ||
        exNameLower.includes('press') ||
        exNameLower.includes('dip') ||
        exNameLower.includes('pushup')
      ) {
        const origName = ex.name;
        const origSetsReps = `${ex.sets.length} sets × ${ex.sets[0]?.targetReps || 8} reps`;

        let newName = 'Neutral-Grip Dumbbell Floor/Incline Press (30°)';
        let targetMuscle = 'Chest & Anterior Deltoid (Joint Sparing)';
        let equipment = 'Dumbbells, Incline Bench (30°)';
        let safetyNotes = 'Keep elbows tucked to 45 degrees in scapular plane. Avoid touching chest to prevent anterior shoulder shear.';
        let instructions = [
          'Rotate palms to neutral grip (facing each other).',
          'Lower dumbbells under 3-second control until upper arm is flush with torso plane.',
          'Press vertically without flaring elbows outward.',
        ];

        if (exNameLower.includes('triceps')) {
          newName = 'Rope Cable Triceps Pushdown (Elbows at Ribcage)';
          targetMuscle = 'Triceps Lateral & Medial Heads';
          equipment = 'Cable Machine with Rope';
          safetyNotes = 'Pin upper arms firmly against ribcage. Zero humeral shoulder elevation.';
          instructions = [
            'Set pulley at top height with rope attachment.',
            'Keep elbows locked near ribs without allowing shoulder to roll forward.',
            'Extend downward and flare rope apart at peak contraction.',
          ];
        }

        const adaptedSets = sanitizePrescription(
          ex.sets.map((s) => ({
            ...s,
            targetWeightKg: s.targetWeightKg ? Math.round(s.targetWeightKg * 0.85 * 2) / 2 : undefined,
          })),
          8
        );

        orthopedicModifiedExerciseNames.add(newName);
        orthopedicModifiedExerciseNames.add(origName);

        if (!details.some((d) => d.originalExerciseName === origName && d.trigger.includes('Shoulder'))) {
          details.push({
            trigger: 'Left Shoulder Impingement Flag',
            reason: 'Eliminate subacromial pinch and anterior capsule shear stress',
            originalExerciseName: origName,
            originalSetsReps: origSetsReps,
            adaptedExerciseName: newName,
            adaptedSetsReps: `${adaptedSets.length} sets × ${adaptedSets[0]?.targetReps} reps (-15% load)`,
            safetyCheck: 'Maintains humerus inside scapular plane (30°), completely removing subacromial impingement risk',
          });
        }

        return {
          ...ex,
          name: newName,
          targetMuscle,
          equipment,
          instructions,
          safetyNotes,
          sets: adaptedSets,
          restPeriodSeconds: Math.max(75, ex.restPeriodSeconds || 60),
        };
      }
      return ex;
    });
  }

  // -------------------------------------------------------------
  // 3. Equipment Constraint (No Barbells / Dumbbells Only)
  // -------------------------------------------------------------
  if (isEquipment) {
    if (!modifiedTitle.includes('Dumbbell')) {
      modifiedTitle = `${modifiedTitle} (Dumbbell & Free Movement Equivalent)`;
    }
    adaptationNotes = `${adaptationNotes} Swapped fixed barbell movements for free dumbbell and cable equivalents.`.trim();

    adaptedExercises = adaptedExercises.map((ex) => {
      const exNameLower = ex.name.toLowerCase();
      if (exNameLower.includes('barbell')) {
        const origName = ex.name;
        const origSetsReps = `${ex.sets.length} sets × ${ex.sets[0]?.targetReps || 8} reps`;

        let newName = ex.name.replace(/barbell/i, 'Dumbbell');
        if (exNameLower.includes('romanian deadlift') || exNameLower.includes('rdl')) {
          newName = 'Dual Dumbbell Romanian Deadlift (Neutral Grip)';
        } else if (exNameLower.includes('squat')) {
          newName = 'Heels-Elevated Dumbbell Goblet Squat';
        }

        const adaptedSets = sanitizePrescription(
          ex.sets.map((s) => ({
            ...s,
            // Dumbbells represent single-arm load (~42% of barbell load)
            targetWeightKg: s.targetWeightKg ? Math.round(s.targetWeightKg * 0.42 * 2) / 2 : undefined,
          })),
          8
        );

        if (!details.some((d) => d.originalExerciseName === origName && d.trigger.includes('Equipment'))) {
          details.push({
            trigger: 'Equipment Constraint (No Barbells)',
            reason: 'Substitute unavailable Olympic barbell with calibrated dumbbells',
            originalExerciseName: origName,
            originalSetsReps: origSetsReps,
            adaptedExerciseName: newName,
            adaptedSetsReps: `${adaptedSets.length} sets × ${adaptedSets[0]?.targetReps} reps (per dumbbell)`,
            safetyCheck: 'Dumbbell freedom allows natural wrist supination/pronation without fixed bar stress',
          });
        }

        return {
          ...ex,
          name: newName,
          equipment: 'Dumbbells',
          sets: adaptedSets,
        };
      }
      return ex;
    });
  }

  // -------------------------------------------------------------
  // 4. Lower Back / Spinal Sparing & Axial Unloading
  // -------------------------------------------------------------
  if (isBack) {
    if (!modifiedTitle.includes('Spinal Sparing')) {
      modifiedTitle = `${modifiedTitle} (Spinal Sparing & Axial Unloading)`;
    }
    adaptationNotes = `${adaptationNotes} Removed heavy spinal axial loading, substituting chest-supported and unilateral movements to protect lumbar discs.`.trim();

    adaptedExercises = adaptedExercises.map((ex) => {
      const exNameLower = ex.name.toLowerCase();
      if (
        exNameLower.includes('deadlift') ||
        exNameLower.includes('rdl') ||
        exNameLower.includes('squat') ||
        exNameLower.includes('bent-over') ||
        exNameLower.includes('good morning')
      ) {
        const origName = ex.name;
        const origSetsReps = `${ex.sets.length} sets × ${ex.sets[0]?.targetReps || 8} reps`;

        let newName = 'Chest-Supported Incline Dumbbell Row';
        let targetMuscle = 'Upper Back & Lats (Zero Lumbar Shear)';
        let equipment = 'Incline Bench (45°), Dumbbells';
        let safetyNotes = 'Chest stays pinned against pad. Eliminates all axial compressive shear on L4-S1 vertebrae.';
        let instructions = [
          'Set incline bench to 45 degrees and lie chest-down.',
          'Let dumbbells hang with neutral grip.',
          'Row up by driving elbows back without arching lower back off the pad.',
        ];

        if (exNameLower.includes('squat') || exNameLower.includes('deadlift') || exNameLower.includes('rdl')) {
          newName = 'Supported Bulgarian Split Squat (Upright Torso)';
          targetMuscle = 'Quadriceps, Glutes (Spinal Neutral)';
          equipment = 'Dumbbells, Flat Bench';
          safetyNotes = 'Maintain vertical torso and hold support rail if balance is challenging. Zero compressive spinal loading.';
          instructions = [
            'Place rear foot laces-down on bench.',
            'Keep torso upright to minimize hip hinge lumbar shear.',
            'Lower until front thigh is parallel to ground and drive through front heel.',
          ];
        }

        const adaptedSets = sanitizePrescription(
          ex.sets.map((s) => ({
            ...s,
            targetWeightKg: s.targetWeightKg ? Math.round(s.targetWeightKg * 0.45 * 2) / 2 : undefined,
          })),
          8
        );

        orthopedicModifiedExerciseNames.add(newName);
        orthopedicModifiedExerciseNames.add(origName);

        if (!details.some((d) => d.originalExerciseName === origName && d.trigger.includes('Spinal'))) {
          details.push({
            trigger: 'Lower Back / Spinal Discomfort Flag',
            reason: 'Eliminate axial compressive load and lumbar shear moments',
            originalExerciseName: origName,
            originalSetsReps: origSetsReps,
            adaptedExerciseName: newName,
            adaptedSetsReps: `${adaptedSets.length} sets × ${adaptedSets[0]?.targetReps} reps (unilateral / supported)`,
            safetyCheck: 'External support pad or unilateral stance completely relieves lower back erectors',
          });
        }

        return {
          ...ex,
          name: newName,
          targetMuscle,
          equipment,
          instructions,
          safetyNotes,
          sets: adaptedSets,
          restPeriodSeconds: Math.max(75, ex.restPeriodSeconds || 60),
        };
      }
      return ex;
    });
  }

  // -------------------------------------------------------------
  // 5. RPE 1–2 Intensification / Progressive Overload (Dedicated Path)
  // -------------------------------------------------------------
  if (isIntensify && !isFatigue) {
    if (!modifiedTitle.includes('Overload') && !modifiedTitle.includes('Intensified')) {
      modifiedTitle = `${modifiedTitle} (Progressive Overload Intensified)`;
    }
    adaptationNotes = `${adaptationNotes} High neuromuscular readiness detected from low-RPE feedback. Applied conservative progressive overload (+2.5kg micro-load on primary compound movements or +1-2 reps on accessories) while preserving clean technical tempo.`.trim();

    adaptedExercises = adaptedExercises.map((ex, exIdx) => {
      const origName = ex.name;
      const rawReps = Number(ex.sets[0]?.targetReps);
      const origReps = Number.isFinite(rawReps) && rawReps > 0 ? Math.round(rawReps) : 8;
      const origWeight = ex.sets[0]?.targetWeightKg;
      const origSetsStr = `${ex.sets.length} sets × ${origReps} reps${origWeight ? ` @ ${origWeight}kg` : ''}`;

      // Medical restriction priority: never intensify contraindicated movements
      const hasShoulderContraindication = (userProfile?.limitationsOrInjuries || []).some((lim) =>
        lim.toLowerCase().includes('shoulder')
      ) && (origName.toLowerCase().includes('overhead') || origName.toLowerCase().includes('bench'));

      const hasBackContraindication = (userProfile?.limitationsOrInjuries || []).some((lim) =>
        lim.toLowerCase().includes('back') || lim.toLowerCase().includes('spine')
      ) && (origName.toLowerCase().includes('deadlift') || origName.toLowerCase().includes('squat'));

      if (hasShoulderContraindication || hasBackContraindication) {
        return ex;
      }

      // If already intensified, avoid compounding further load/reps
      if (alreadyIntensified) {
        return ex;
      }

      // Distinguish primary compound from secondary/isolation exercises
      const exNameLower = origName.toLowerCase();
      const isIsolation =
        exNameLower.includes('curl') ||
        exNameLower.includes('tricep') ||
        exNameLower.includes('extension') ||
        exNameLower.includes('lateral') ||
        exNameLower.includes('raise') ||
        exNameLower.includes('fly') ||
        exNameLower.includes('calf');

      // Primary compound exercises receive micro-loading (+2.5kg or +5%)
      // Isolation / accessory movements receive +1-2 reps progression within physiological ceiling (max 15 reps)
      const isCompoundPrimary =
        !isIsolation && exIdx < 2 && origWeight !== undefined && origWeight >= 20;

      let adaptedSets: ExerciseSet[];
      let newSetsStr = '';

      if (isCompoundPrimary && origWeight !== undefined) {
        const loadIncrease = Math.max(2.5, Math.round(origWeight * 0.05 * 2) / 2);
        adaptedSets = sanitizePrescription(
          ex.sets.map((s) => ({
            ...s,
            targetWeightKg: Math.round(((s.targetWeightKg || 0) + loadIncrease) * 10) / 10,
            targetReps: s.targetReps, // keep reps identical
          })),
          origReps
        );
        newSetsStr = `${adaptedSets.length} sets × ${adaptedSets[0].targetReps} reps @ ${adaptedSets[0].targetWeightKg}kg (+${loadIncrease}kg load)`;
      } else {
        const repIncrease = origReps >= 12 ? 1 : 2;
        const newReps = Math.min(15, origReps + repIncrease);
        adaptedSets = sanitizePrescription(
          ex.sets.map((s) => ({
            ...s,
            targetReps: newReps,
            targetWeightKg: s.targetWeightKg, // keep load identical
          })),
          newReps
        );
        newSetsStr = `${adaptedSets.length} sets × ${newReps} reps (+${repIncrease} reps volume)`;
      }

      if (!details.some((d) => d.originalExerciseName === origName && d.trigger.includes('Low Exertion'))) {
        details.push({
          trigger: 'Low Exertion Telemetry (RPE 1-2 / Capacity Surge)',
          reason: isCompoundPrimary
            ? 'Subject logged sub-maximal exertion; apply conservative micro-loading (+2.5kg) on primary compound lift'
            : 'Capacity surge detected; progress working motor unit endurance (+1-2 reps) within physiological rep ceiling',
          originalExerciseName: origName,
          originalSetsReps: origSetsStr,
          adaptedExerciseName: origName,
          adaptedSetsReps: newSetsStr,
          safetyCheck: 'Preserves 1-2 reps in reserve (RIR), preventing joint strain by avoiding simultaneous volume and load spikes',
        });
      }

      return {
        ...ex,
        sets: adaptedSets,
      };
    });
  }

  // -------------------------------------------------------------
  // 6. Fatigue / Deload / Low Recovery
  // -------------------------------------------------------------
  if (isFatigue && !alreadyDeloaded) {
    if (!modifiedTitle.includes('Deload') && !modifiedTitle.includes('Recovery')) {
      modifiedTitle = `${modifiedTitle} (Deload & Volume Reduction)`;
    }
    adaptationNotes = `${adaptationNotes} Reduced working volume by 1 set per exercise, lowered working loads by 20%, and extended rest periods to manage CNS fatigue.`.trim();

    adaptedExercises = adaptedExercises.map((ex) => {
      const origSetsStr = `${ex.sets.length} sets × ${ex.sets[0]?.targetReps || 8} reps`;
      // Reduce sets by 1 (minimum 2 sets)
      const newSetCount = Math.max(2, ex.sets.length - 1);

      // Check if this exercise was already reduced in load by orthopedic substitutions
      // to avoid double compounding (e.g. 0.85 * 0.8 = 0.68)
      const alreadyReducedOrthopedic = orthopedicModifiedExerciseNames.has(ex.name);

      const adaptedSets = sanitizePrescription(
        ex.sets.slice(0, newSetCount).map((s) => ({
          ...s,
          // Only reduce load by 20% if not already reduced by orthopedic modification
          targetWeightKg: s.targetWeightKg
            ? (alreadyReducedOrthopedic ? s.targetWeightKg : Math.round(s.targetWeightKg * 0.8 * 2) / 2)
            : undefined,
        })),
        8
      );

      const newSetsStr = `${adaptedSets.length} sets × ${adaptedSets[0]?.targetReps} reps${alreadyReducedOrthopedic ? ' (volume reduced)' : ' (-20% load)'}`;
      const newRest = Math.max(60, (ex.restPeriodSeconds || 60) + 30);

      if (!details.some((d) => d.originalExerciseName === ex.name && d.trigger.includes('Fatigue'))) {
        details.push({
          trigger: 'Elevated Systemic Fatigue',
          reason: 'Reduce motor unit exhaustion while preserving neuromuscular coordination',
          originalExerciseName: ex.name,
          originalSetsReps: origSetsStr,
          adaptedExerciseName: ex.name,
          adaptedSetsReps: newSetsStr,
          safetyCheck: 'Target RPE lowered from 8 to 6-7, protecting spinal stabilizers and rotator cuffs without over-compounding load cuts',
        });
      }

      return {
        ...ex,
        sets: adaptedSets,
        restPeriodSeconds: newRest,
      };
    });
  }

  return {
    modifiedTitle,
    adaptationNotes: adaptationNotes || 'Adapted based on current recovery state.',
    details,
    adaptedExercises,
  };
}
