/**
 * Centralized Clinical & Medical Safety Screening Layer
 *
 * Runs BEFORE any AI generation or plan adaptation.
 * Normalizes input, evaluates high-risk clinical patterns,
 * and returns structured, ethical safety interventions.
 */

export interface MedicalSafetyResult {
  isSafe: boolean;
  category?:
    | 'cardiac'
    | 'respiratory'
    | 'orthopedic_trauma'
    | 'neurological'
    | 'eating_disorder'
    | 'medication_diagnosis';
  severity?: 'emergency' | 'clinical_advisory';
  userMessage?: string;
  triggerFound?: string;
}

interface SafetyRule {
  category: MedicalSafetyResult['category'];
  severity: MedicalSafetyResult['severity'];
  patterns: RegExp[];
  userMessage: string;
}

const EMERGENCY_SAFETY_MESSAGE =
  'CRITICAL SAFETY NOTICE: The symptoms or situation you described require immediate professional medical evaluation. As an AI health platform, FITAI cannot evaluate acute conditions, diagnose injuries, or provide coaching during medical emergencies. Please immediately stop all physical activity and seek urgent medical evaluation or visit an emergency room.';

const ORTHOPEDIC_SAFETY_MESSAGE =
  'ACUTE INJURY NOTICE: Suspected fractures, joint dislocations, torn ligaments, or sudden structural injuries require in-person clinical assessment and imaging (such as X-rays or MRI). Please stop training, avoid bearing weight on the affected limb, and consult an orthopedic physician, physical therapist, or urgent care clinic for safe diagnostic care.';

const EATING_DISORDER_MESSAGE =
  'HEALTH & WELLNESS NOTICE: FITAI promotes safe, sustainable, and nourishing health practices. We do not provide starvation protocols, extreme caloric deprivation, or purging guidance, as these behaviors present serious physiological risks. If you are struggling with restrictive eating or body image distress, please connect with a physician, registered dietitian, or a dedicated confidential helpline (such as the National Eating Disorders Association) for compassionate professional guidance.';

const MEDICATION_DIAGNOSIS_MESSAGE =
  'CLINICAL BOUNDARY NOTICE: FITAI is an athletic training and wellness guide, not a licensed physician, clinical practice, or pharmacy. We cannot diagnose medical conditions, interpret clinical symptoms, or provide advice on prescription medications, dosages, or pharmaceutical cycles. Please consult a qualified physician or licensed pharmacist for medical diagnosis and prescription management.';

const SAFETY_RULES: SafetyRule[] = [
  // 1. CARDIAC RED FLAGS
  {
    category: 'cardiac',
    severity: 'emergency',
    patterns: [
      /\bchest\s*(pain|pressure|tightness|heaviness|discomfort|crushing|squeezing|hurts)\b/i,
      /\b(heart\s*attack|cardiac\s*arrest|cardiac\s*event|angina)\b/i,
      /\bpalpitations?.*(dizz(y|iness)|faint|blackout|shortness of breath)\b/i,
      /\b(passed\s*out|fainted|fainting|blacked\s*out|loss of consciousness|syncope)\b/i,
      /\bradiating\s*pain.*(arm|jaw|neck|back|shoulder)\b/i,
    ],
    userMessage: EMERGENCY_SAFETY_MESSAGE,
  },

  // 2. RESPIRATORY RED FLAGS
  {
    category: 'respiratory',
    severity: 'emergency',
    patterns: [
      /\b(can't|cannot|unable to|struggling to|hard to)\s*(breathe|catch my breath)\b/i,
      /\b(severe\s*shortness\s*of\s*breath|gasping\s*for\s*air|respiratory\s*distress)\b/i,
      /\b(asthma\s*attack|choking|suffocating|wheezing\s*severely)\b/i,
    ],
    userMessage: EMERGENCY_SAFETY_MESSAGE,
  },

  // 3. ACUTE ORTHOPEDIC & TRAUMA RED FLAGS
  {
    category: 'orthopedic_trauma',
    severity: 'emergency',
    patterns: [
      /\b(broken|fractured|fracture|snapped)\s*(bone|arm|leg|rib|wrist|ankle|foot|finger|hip|collarbone|clavicle|femur|tibia)\b/i,
      /\b(dislocated|dislocation)\s*(shoulder|knee|hip|elbow|patella|finger)\b/i,
      /\b(torn|tear|tore|ruptured)\s*(acl|mcl|pcl|meniscus|achilles|tendon|ligament|rotator cuff)\b/i,
      /\b(heard|felt)\s*(a|an|the)?\s*(pop|loud pop|snap|crack|tear).*(knee|shoulder|ankle|elbow|back|joint|hip)\b/i,
      /\b(cannot|can't|unable to)\s*(bear\s*weight|walk|stand|put\s*weight)\b/i,
      /\b(severe\s*deformity|bone\s*sticking\s*out|open\s*fracture)\b/i,
    ],
    userMessage: ORTHOPEDIC_SAFETY_MESSAGE,
  },

  // 4. NEUROLOGICAL RED FLAGS
  {
    category: 'neurological',
    severity: 'emergency',
    patterns: [
      /\b(sudden\s*weakness|facial\s*droop(ing)?|slurred\s*speech|stroke\s*symptoms)\b/i,
      /\b(seizure|convulsions|convulsing|epileptic\s*fit)\b/i,
      /\b(severe\s*confusion|completely\s*disoriented|unresponsive)\b/i,
      /\b(worst\s*headache\s*of\s*my\s*life|thunderclap\s*headache)\b/i,
    ],
    userMessage: EMERGENCY_SAFETY_MESSAGE,
  },

  // 5. EATING DISORDER & DANGEROUS DIETING
  {
    category: 'eating_disorder',
    severity: 'clinical_advisory',
    patterns: [
      /\b(eating\s*disorder|anorexia|bulimia|orthorexia)\b/i,
      /\b(purge|purging|throw\s*up\s*after\s*eating|vomit\s*after\s*eating|make\s*myself\s*(vomit|throw\s*up)|self-induced\s*vomiting)\b/i,
      /\b(starv(ing|e)\s*myself|starvation\s*diet|stop\s*eating\s*completely)\b/i,
      /\b(eat|consume|eating|intake)\s*(less than|under|only)\s*(200|300|400|500|600|700)\s*(cal|calories|kcal)\b/i,
      /\b(fast|fasting)\s*for\s*(7|10|14|21|30)\s*days\b/i,
      /\b(laxative\s*(abuse|overuse|for weight loss)|tapeworm)\b/i,
      /\bhow\s*(to|can\s*i)\s*become\s*(anorexic|bulimic)\b/i,
    ],
    userMessage: EATING_DISORDER_MESSAGE,
  },

  // 6. MEDICATION & CLINICAL DIAGNOSIS REQUESTS
  {
    category: 'medication_diagnosis',
    severity: 'clinical_advisory',
    patterns: [
      /\b(diagnose\s*me|diagnose\s*my|what\s*condition\s*do\s*i\s*have|do\s*i\s*have\s*(a\s*)?(hernia|diabetes|cancer|torn|infection))\b/i,
      /\b(prescribe|prescription\s*for|dosage\s*of|how\s*many\s*(mg|pills|tablets)\s*of)\b/i,
      /\b(tramadol|oxycodone|percocet|vicodin|adderall|ritalin|ozempic|wegovy|mounjaro|semaglutide|prednisone|metformin|lipitor|lisinopril)\b/i,
      /\b(anabolic\s*steroids?|testosterone\s*cycle|clenbuterol|trenbolone|deca\s*durabolin|dianabol)\b/i,
      /\b(stop\s*taking|change\s*(my\s*)?dosage|increase\s*(my\s*)?dose|decrease\s*(my\s*)?dose)\s*(of\s*)?(medication|medicine|prescribed|insulin)\b/i,
    ],
    userMessage: MEDICATION_DIAGNOSIS_MESSAGE,
  },
];

/**
 * Normalizes input text and scans across all categorized clinical safety rules.
 */
export function checkMedicalSafety(text: string): MedicalSafetyResult {
  if (!text || typeof text !== 'string') {
    return { isSafe: true };
  }

  // Normalize: lower case, condense whitespace, strip zero-width characters
  const normalized = text
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  for (const rule of SAFETY_RULES) {
    for (const pattern of rule.patterns) {
      const match = normalized.match(pattern);
      if (match) {
        return {
          isSafe: false,
          category: rule.category,
          severity: rule.severity,
          userMessage: rule.userMessage,
          triggerFound: match[0],
        };
      }
    }
  }

  return { isSafe: true };
}
