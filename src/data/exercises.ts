import type {
  EquipmentTag,
  WorkoutDayType,
  WorkoutLocation,
  WorkoutSession,
  WorkoutSetEntry,
} from '../types';

export type TrainingStyle =
  | 'Science-Based Hypertrophy'
  | 'Athletic / Injury-Proof'
  | 'Circuit Conditioning'
  | 'Progressive Overload Compounds'
  | 'Low-Impact Cardio'
  | 'Mobility & Recovery';

export const STYLE_BLURB: Record<TrainingStyle, string> = {
  'Science-Based Hypertrophy':
    'Controlled tempo, full range of motion, 6–15 reps close to failure (1–3 RIR).',
  'Athletic / Injury-Proof':
    'Single-leg, anti-rotation, and carry patterns that protect knees, hips, and lower back.',
  'Circuit Conditioning':
    'Minimal rest, full-body supersets to keep heart rate up and finish in 35 minutes.',
  'Progressive Overload Compounds':
    'Multi-joint lifts; add +1 rep per session, then a small load jump at the top of the range.',
  'Low-Impact Cardio':
    'Zone-2 cardio you can talk through — joint-friendly and great for fat oxidation.',
  'Mobility & Recovery':
    'Light movement to restore range of motion and speed recovery between strength days.',
};

export interface Exercise {
  id: string;
  name: string;
  dayType: WorkoutDayType;
  style: TrainingStyle;
  muscles: string;
  equipment: string;
  locations: WorkoutLocation[];
  requiredGear: EquipmentTag[];
  defaultSets: number;
  defaultReps: number;
  defaultLoadKg: number;
  repRange: string;
  restSeconds: number;
  tempo: string;
  progressionRule: string;
  defaultMinutes: number;
  cues: string[];
  pattern: string;
}

export function exerciseVideoURL(exercise: Exercise): string {
  const q = encodeURIComponent(`${exercise.name} proper form exercise tutorial`);
  return `https://www.youtube.com/results?search_query=${q}`;
}

export function matchesEquipment(
  ex: Exercise,
  location: WorkoutLocation,
  ownedGear: Set<EquipmentTag>
): boolean {
  if (!ex.locations.includes(location)) return false;
  return ex.requiredGear.every((g) => g === 'bodyweight' || ownedGear.has(g));
}

export const EXERCISES: Exercise[] = [
  // SQUAT
  {
    id: 'goblet-squat',
    name: 'Goblet Squat',
    dayType: 'strength',
    style: 'Progressive Overload Compounds',
    muscles: 'Quads, glutes, core',
    equipment: '1 Dumbbell / Kettlebell',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 12,
    repRange: '8–12 reps',
    restSeconds: 75,
    tempo: '3-1-1',
    progressionRule:
      'Start at 12 kg (25 lb). Add +1 rep each session until 3×12 is crisp, then jump to 14–16 kg (30–35 lb) and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      'Hold bell tight at chest, elbows tucked down',
      'Sit between hips, chest tall, knees track toes',
      'Pause 1s at bottom, drive through mid-foot',
    ],
    pattern: 'squat',
  },
  {
    id: 'leg-press',
    name: 'Leg Press Machine',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Quads, glutes',
    equipment: 'Leg Press Machine',
    locations: ['gym'],
    requiredGear: ['machines'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 60,
    repRange: '10–12 reps',
    restSeconds: 90,
    tempo: '3-1-1',
    progressionRule:
      'Start at 60 kg (135 lb) sled load. Hit 3×12 with full controlled depth, then add +10 kg and reset to 3×10.',
    defaultMinutes: 0,
    cues: [
      'Feet shoulder-width mid-sled',
      'Lower until knees ~90° without lower back curling',
      'Do not lock knees hard at top',
    ],
    pattern: 'squat',
  },
  {
    id: 'bw-tempo-squat',
    name: 'Bodyweight Tempo Squat (3-2-1)',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Quads, glutes, core',
    equipment: 'Bodyweight only',
    locations: ['home', 'gym'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 15,
    defaultLoadKg: 0,
    repRange: '12–20 reps',
    restSeconds: 60,
    tempo: '3-2-1',
    progressionRule:
      'Zero gear needed. Build to 3×20 with a 2s bottom pause, then progress to split squats.',
    defaultMinutes: 0,
    cues: [
      '3s slow lower, 2s pause at bottom',
      'Keep heels flat and chest proud',
      'Drive up through mid-foot',
    ],
    pattern: 'squat',
  },
  {
    id: 'split-squat',
    name: 'Rear-Foot Elevated Split Squat',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Quads, glutes',
    equipment: 'Bench/Chair + Dumbbells',
    locations: ['gym', 'home'],
    requiredGear: ['bench', 'dumbbells'],
    defaultSets: 3,
    defaultReps: 8,
    defaultLoadKg: 8,
    repRange: '8–10 / leg',
    restSeconds: 75,
    tempo: '3-0-1',
    progressionRule:
      'Start at 8 kg per hand (15–20 lb) or bodyweight. Hit 3×10/leg, then add +2 kg per hand.',
    defaultMinutes: 0,
    cues: ['Front shin slightly forward', 'Lower straight down', 'Keep hips square'],
    pattern: 'squat',
  },
  {
    id: 'box-squat',
    name: 'Tempo Box Squat (3-1-1)',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Quads, glutes',
    equipment: 'Bench/Chair + Dumbbell',
    locations: ['gym', 'home'],
    requiredGear: ['bench', 'dumbbells'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 12,
    repRange: '10–12 reps',
    restSeconds: 75,
    tempo: '3-1-1',
    progressionRule: 'Start at 12 kg (25 lb). Hit 3×12 with full 3s lowering, then add +2 kg.',
    defaultMinutes: 0,
    cues: ['3 s slow descent', 'Light tap on box without relaxing core', 'Stand explosively'],
    pattern: 'squat',
  },

  // HINGE
  {
    id: 'rdl',
    name: 'Romanian Deadlift (DB)',
    dayType: 'strength',
    style: 'Progressive Overload Compounds',
    muscles: 'Hamstrings, glutes, lower back',
    equipment: '2 Dumbbells',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 12,
    repRange: '8–12 reps',
    restSeconds: 90,
    tempo: '3-1-1',
    progressionRule:
      'Start at 12 kg per hand (25 lb each = 24 kg total). Reach 3×12 with flat back, then step up to 14–16 kg per hand and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      'Soft knees, push hips straight back',
      'Keep dumbbells grazing thighs/shins',
      'Neutral spine, stop at mid-shin hamstring stretch',
    ],
    pattern: 'hinge',
  },
  {
    id: 'leg-curl',
    name: 'Seated / Lying Leg Curl Machine',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Hamstrings',
    equipment: 'Leg Curl Machine',
    locations: ['gym'],
    requiredGear: ['machines'],
    defaultSets: 3,
    defaultReps: 12,
    defaultLoadKg: 30,
    repRange: '10–15 reps',
    restSeconds: 60,
    tempo: '2-1-2',
    progressionRule:
      'Start at 30 kg (65 lb). Hit 3×15 with full 2s controlled return, then bump +5 kg.',
    defaultMinutes: 0,
    cues: ['Keep hips pressed into pad', 'Squeeze hamstrings 1s at peak', 'Slow 2s release'],
    pattern: 'hinge',
  },
  {
    id: 'bw-glute-bridge',
    name: 'Single-Leg Glute Bridge (Bodyweight)',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Glutes, hamstrings',
    equipment: 'Bodyweight / Mat',
    locations: ['home', 'gym'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 12,
    defaultLoadKg: 0,
    repRange: '10–15 / leg',
    restSeconds: 45,
    tempo: '2-2-1',
    progressionRule:
      'Zero gear needed. Hold 2s at top; once 3×15/leg is easy, place a dumbbell across hips.',
    defaultMinutes: 0,
    cues: ['Drive through heel', 'Keep pelvis completely level', 'Squeeze glute 2s at top'],
    pattern: 'hinge',
  },
  {
    id: 'single-leg-rdl',
    name: 'Single-Leg RDL',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Hamstrings, glutes, balance',
    equipment: '1 Dumbbell',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 8,
    defaultLoadKg: 10,
    repRange: '8–10 / leg',
    restSeconds: 60,
    tempo: '3-0-1',
    progressionRule:
      'Start with 10 kg (20 lb) in opposite hand. Build to 3×10/leg, then add +2 kg.',
    defaultMinutes: 0,
    cues: ['Keep hips level (don’t open up)', 'Reach back leg long', 'Slow eccentric'],
    pattern: 'hinge',
  },
  {
    id: 'kb-swing',
    name: 'Kettlebell Swing',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Posterior chain, conditioning',
    equipment: '1 Kettlebell',
    locations: ['gym', 'home'],
    requiredGear: ['kettlebell'],
    defaultSets: 3,
    defaultReps: 15,
    defaultLoadKg: 16,
    repRange: '12–20 reps',
    restSeconds: 60,
    tempo: 'Explosive',
    progressionRule: 'Start with 16 kg (35 lb). Build to 3×20 crisp hip snaps, then move to 20 kg.',
    defaultMinutes: 0,
    cues: [
      'Hike bell high between thighs',
      'Snap hips forward aggressively',
      'Let bell float to chest height',
    ],
    pattern: 'hinge',
  },
  {
    id: 'glute-bridge',
    name: 'Hip Thrust / Glute Bridge (Weighted)',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Glutes',
    equipment: 'Bench + Dumbbell',
    locations: ['gym', 'home'],
    requiredGear: ['bench', 'dumbbells'],
    defaultSets: 3,
    defaultReps: 12,
    defaultLoadKg: 15,
    repRange: '10–15 reps',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule:
      'Start with 15 kg (35 lb) across hips. Hit 3×15 with 1s squeeze, then add +2.5 kg.',
    defaultMinutes: 0,
    cues: ['Chin tucked', 'Ribs down', 'Squeeze glutes 1 s at top'],
    pattern: 'hinge',
  },

  // PUSH
  {
    id: 'push-up',
    name: 'Push-Up / Incline Push-Up',
    dayType: 'strength',
    style: 'Progressive Overload Compounds',
    muscles: 'Chest, triceps, front delts',
    equipment: 'Bodyweight / Bench',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 0,
    repRange: '8–15 reps',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule:
      'Start on a 30–45° incline (bench/counter) if floor push-ups < 8 reps. Once you hit 3×15, lower the incline or move to floor push-ups (3×8).',
    defaultMinutes: 0,
    cues: [
      'Body in a straight rigid plank',
      'Elbows ~45° from torso (not flared)',
      'Chest touches target, full lockout',
    ],
    pattern: 'push',
  },
  {
    id: 'machine-chest-press',
    name: 'Chest Press Machine',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Chest, triceps, shoulders',
    equipment: 'Chest Press Machine',
    locations: ['gym'],
    requiredGear: ['machines'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 35,
    repRange: '8–12 reps',
    restSeconds: 75,
    tempo: '3-1-1',
    progressionRule:
      'Start at 35 kg (75 lb). Hit 3×12 with controlled 3s lowering, then add +5 kg and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      'Handles aligned with mid-chest',
      'Shoulder blades pinned back',
      'Smooth press without shrugging',
    ],
    pattern: 'push',
  },
  {
    id: 'db-incline-press',
    name: 'Dumbbell Incline Press',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Upper chest, front delts, triceps',
    equipment: '30° Bench + 2 Dumbbells',
    locations: ['gym', 'home'],
    requiredGear: ['bench', 'dumbbells'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 10,
    repRange: '8–12 reps',
    restSeconds: 75,
    tempo: '3-1-1',
    progressionRule:
      'Start at 10 kg per hand (20–25 lb each). Add +1 rep per session to 3×12, then bump to 12.5 kg per hand and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      '30° bench angle',
      'Shoulder blades pinned back & down',
      'Deep controlled stretch at bottom',
    ],
    pattern: 'push',
  },
  {
    id: 'db-ohp',
    name: 'Half-Kneeling DB Overhead Press',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Shoulders, triceps, core',
    equipment: '1 Dumbbell',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 8,
    defaultLoadKg: 8,
    repRange: '8–12 / arm',
    restSeconds: 60,
    tempo: '2-0-1',
    progressionRule:
      'Start at 8 kg (15–20 lb). Build to 3×12/arm without arching lower back, then move to 10 kg.',
    defaultMinutes: 0,
    cues: ['Squeeze back glute hard', 'Press slightly in front of ear', 'No lower-back arch'],
    pattern: 'push',
  },

  // PULL
  {
    id: 'db-row',
    name: 'One-Arm Dumbbell Row',
    dayType: 'strength',
    style: 'Progressive Overload Compounds',
    muscles: 'Lats, mid-back, biceps',
    equipment: '1 Dumbbell + Bench/Chair',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 14,
    repRange: '8–12 / arm',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule:
      'Start at 14 kg (30 lb). Add +1 rep/arm until 3×12 is clean with a 1s squeeze, then jump to 16 kg (35 lb) and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      'Flat back supported on bench or knee',
      'Pull elbow back toward hip (not straight up)',
      'Pause 1s at top, slow controlled lower',
    ],
    pattern: 'pull',
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown (Cable)',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Lats, upper back, biceps',
    equipment: 'Lat Pulldown Cable',
    locations: ['gym'],
    requiredGear: ['machines'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 40,
    repRange: '8–12 reps',
    restSeconds: 75,
    tempo: '2-1-2',
    progressionRule:
      'Start at 40 kg (85–90 lb). Hit 3×12 pulling cleanly to upper chest, then add +5 kg and reset to 3×8.',
    defaultMinutes: 0,
    cues: [
      'Slightly wider than shoulder grip',
      'Drive elbows down to ribs',
      'Full stretch at top without swinging',
    ],
    pattern: 'pull',
  },
  {
    id: 'cable-seated-row',
    name: 'Seated Cable Row',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Mid-back, lats, rear delts',
    equipment: 'Cable Row Machine',
    locations: ['gym'],
    requiredGear: ['machines'],
    defaultSets: 3,
    defaultReps: 10,
    defaultLoadKg: 35,
    repRange: '10–12 reps',
    restSeconds: 75,
    tempo: '2-1-2',
    progressionRule: 'Start at 35 kg (75–80 lb). Hit 3×12 with 1s squeeze, then increase +5 kg.',
    defaultMinutes: 0,
    cues: [
      'Chest tall, no excessive leaning back',
      'Pull handle to lower ribs',
      'Control the stretch forward',
    ],
    pattern: 'pull',
  },
  {
    id: 'doorframe-row',
    name: 'Towel / Doorframe Bodyweight Row',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Back, biceps, grip',
    equipment: 'Bodyweight + Sturdy Door/Towel',
    locations: ['home'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 12,
    defaultLoadKg: 0,
    repRange: '10–15 reps',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule:
      'Zero-gear home pull. Walk feet closer to door to make it harder once you hit 3×15.',
    defaultMinutes: 0,
    cues: [
      'Keep body straight and tight',
      'Pull chest forward by squeezing shoulder blades',
      'Lower slowly',
    ],
    pattern: 'pull',
  },
  {
    id: 'chest-supported-row',
    name: 'Chest-Supported DB Row',
    dayType: 'strength',
    style: 'Science-Based Hypertrophy',
    muscles: 'Upper back, rear delts, lats',
    equipment: 'Incline Bench + 2 Dumbbells',
    locations: ['gym', 'home'],
    requiredGear: ['bench', 'dumbbells'],
    defaultSets: 3,
    defaultReps: 12,
    defaultLoadKg: 10,
    repRange: '10–14 reps',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule:
      'Start at 10 kg per hand (20–25 lb). Hit 3×14, then step up to 12.5 kg per hand.',
    defaultMinutes: 0,
    cues: ['Chest glued to pad', 'Lead with elbows', 'Full stretch at bottom each rep'],
    pattern: 'pull',
  },
  {
    id: 'band-pull-apart',
    name: 'Band Pull-Apart / Face Pull',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Rear delts, rotator cuff, posture',
    equipment: 'Resistance Band',
    locations: ['gym', 'home'],
    requiredGear: ['bands'],
    defaultSets: 2,
    defaultReps: 15,
    defaultLoadKg: 0,
    repRange: '15–20 reps',
    restSeconds: 45,
    tempo: '2-1-2',
    progressionRule:
      'Light–medium band. Build to 2×20 with 1s pause at chest, then choke hands closer or upgrade band.',
    defaultMinutes: 0,
    cues: [
      'Arms straight, shoulders down',
      'Squeeze shoulder blades together',
      'Controlled return',
    ],
    pattern: 'pull',
  },
  {
    id: 'inverted-row',
    name: 'Inverted Row (Bar/TRX)',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Back, biceps, core',
    equipment: 'Pull-Up Bar / TRX',
    locations: ['gym', 'home'],
    requiredGear: ['pullup_bar'],
    defaultSets: 3,
    defaultReps: 8,
    defaultLoadKg: 0,
    repRange: '8–12 reps',
    restSeconds: 60,
    tempo: '2-1-1',
    progressionRule: 'Bodyweight. Walk feet further forward (more horizontal) once you hit 3×12.',
    defaultMinutes: 0,
    cues: ['Body rigid like a plank', 'Pull chest to bar', 'Lower under control'],
    pattern: 'pull',
  },

  // CORE
  {
    id: 'farmer-carry',
    name: "Farmer's Carry",
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Grip, core, traps, posture',
    equipment: '2 Heavy Dumbbells',
    locations: ['gym', 'home'],
    requiredGear: ['dumbbells'],
    defaultSets: 3,
    defaultReps: 30,
    defaultLoadKg: 16,
    repRange: '30–40 m (or 30–45s)',
    restSeconds: 60,
    tempo: 'Brisk',
    progressionRule:
      'Start at 16 kg per hand (35 lb each). Walk 30–40m tall; once 3×40m is steady, jump to 20 kg per hand.',
    defaultMinutes: 0,
    cues: [
      'Tall posture, shoulders packed down',
      'Short controlled steps',
      'Reps field = metres or seconds',
    ],
    pattern: 'core',
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    dayType: 'strength',
    style: 'Athletic / Injury-Proof',
    muscles: 'Deep core, spine stability',
    equipment: 'Bodyweight / Mat',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 2,
    defaultReps: 10,
    defaultLoadKg: 0,
    repRange: '8–12 / side',
    restSeconds: 45,
    tempo: 'Slow',
    progressionRule:
      'Bodyweight. Add +1 rep/side until 3×12/side with zero lower-back gap, then hold a 4 kg dumbbell.',
    defaultMinutes: 0,
    cues: [
      'Lower back glued to floor',
      'Extend opposite arm & leg slowly',
      'Exhale fully as you extend',
    ],
    pattern: 'core',
  },
  {
    id: 'plank',
    name: 'Front Plank (reps = seconds)',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Core',
    equipment: 'Bodyweight / Mat',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 35,
    defaultLoadKg: 0,
    repRange: '30–60 sec',
    restSeconds: 45,
    tempo: 'Hold',
    progressionRule:
      'Start at 3×35s. Add +5s per week up to 3×60s, then progress to shoulder taps.',
    defaultMinutes: 0,
    cues: ['Squeeze glutes & quads', 'Elbows directly under shoulders', 'Steady nasal breathing'],
    pattern: 'core',
  },
  {
    id: 'mountain-climber',
    name: 'Mountain Climbers',
    dayType: 'strength',
    style: 'Circuit Conditioning',
    muscles: 'Core, conditioning',
    equipment: 'Bodyweight',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 3,
    defaultReps: 20,
    defaultLoadKg: 0,
    repRange: '20–30 total',
    restSeconds: 45,
    tempo: 'Controlled',
    progressionRule: 'Add +2 reps per session up to 3×30 while keeping hips completely level.',
    defaultMinutes: 0,
    cues: ['Hips level (no bouncing)', 'Drive knees toward chest', 'Stay light on toes'],
    pattern: 'core',
  },

  // RECOVERY / CARDIO
  {
    id: 'brisk-walk',
    name: 'Brisk Walk (Zone 2)',
    dayType: 'recovery',
    style: 'Low-Impact Cardio',
    muscles: 'Cardio, fat oxidation',
    equipment: 'Outdoors / Indoors',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '25–35 min',
    restSeconds: 0,
    tempo: 'Zone 2 (HR ~115–132 bpm)',
    progressionRule: 'Target 5.0–5.8 km/h (105–120 steps/min). Add +2–3 min/week up to 35 min.',
    defaultMinutes: 30,
    cues: ['~105–120 steps/min', 'Can speak in full sentences', 'Relaxed arm swing'],
    pattern: 'cardio',
  },
  {
    id: 'incline-walk',
    name: 'Incline Treadmill Walk',
    dayType: 'recovery',
    style: 'Low-Impact Cardio',
    muscles: 'Glutes, calves, cardio',
    equipment: 'Treadmill',
    locations: ['gym', 'home'],
    requiredGear: ['cardio_machine'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '20–30 min',
    restSeconds: 0,
    tempo: '6–10% incline · 4.5–5.2 km/h',
    progressionRule:
      'Start at 6% incline, 4.8 km/h for 25 min. Raise incline +1% every 2 weeks (up to 12%).',
    defaultMinutes: 25,
    cues: [
      '6–10% incline, 4.5–5.2 km/h',
      "Don't hold the handrails",
      'Nasal breathing if possible',
    ],
    pattern: 'cardio',
  },
  {
    id: 'cycling',
    name: 'Easy Cycling',
    dayType: 'recovery',
    style: 'Low-Impact Cardio',
    muscles: 'Quads, cardio',
    equipment: 'Stationary Bike',
    locations: ['gym', 'home'],
    requiredGear: ['cardio_machine'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '25–35 min',
    restSeconds: 0,
    tempo: '80–90 rpm · Zone 2',
    progressionRule:
      'Keep cadence 80–90 rpm at light–moderate resistance; increase resistance 1 level every 2 weeks.',
    defaultMinutes: 30,
    cues: ['Cadence 80–90 rpm', 'Light resistance', 'Zone-2 heart rate (~115–132 bpm)'],
    pattern: 'cardio',
  },
  {
    id: 'stairs',
    name: 'Stair Walk Intervals',
    dayType: 'recovery',
    style: 'Low-Impact Cardio',
    muscles: 'Legs, cardio',
    equipment: 'Stairs / Stepper',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '15–20 min',
    restSeconds: 0,
    tempo: 'Steady',
    progressionRule: 'Start at 15 min moderate pace; add +2 min each week up to 20 min.',
    defaultMinutes: 15,
    cues: ['Steady pace up', 'Walk down slowly', 'Light touch on rail if needed'],
    pattern: 'cardio',
  },
  {
    id: 'hip-mobility',
    name: '90/90 Hip & T-Spine Flow',
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Hips, thoracic spine',
    equipment: 'Bodyweight / Mat',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '6–10 min',
    restSeconds: 0,
    tempo: 'Slow',
    progressionRule: '5–8 slow reps per side; focus on smooth breathing and zero pinching.',
    defaultMinutes: 8,
    cues: ['Slow transitions', 'Breathe into stretch', 'No sharp joint pain'],
    pattern: 'mobility',
  },
  {
    id: 'cat-cow',
    name: "Cat-Cow + World's Greatest Stretch",
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Spine, hips, shoulders',
    equipment: 'Bodyweight / Mat',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '6 min',
    restSeconds: 0,
    tempo: 'Slow',
    progressionRule: '10 Cat-Cows + 5 World’s Greatest Stretches per side.',
    defaultMinutes: 6,
    cues: ['Segment the spine slowly', '5 reps each side with thoracic reach'],
    pattern: 'mobility',
  },
  {
    id: 'foam-roll',
    name: 'Foam Roll Quads/Glutes/Upper Back',
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Soft tissue recovery',
    equipment: 'Foam Roller / Mat',
    locations: ['gym', 'home'],
    requiredGear: ['mat'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '6 min',
    restSeconds: 0,
    tempo: 'Slow',
    progressionRule: '45–60 s per muscle group; pause on tight spots and breathe.',
    defaultMinutes: 6,
    cues: ['30–60 s per area', 'Avoid rolling directly on lower back or joints'],
    pattern: 'mobility',
  },
  {
    id: 'surya-namaskar',
    name: 'Surya Namaskar (Sun Salutation Yoga Flow)',
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Full body mobility, spine, breath',
    equipment: 'Yoga Mat / Bodyweight',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '5–8 rounds (10 min)',
    restSeconds: 0,
    tempo: 'Breath-paced',
    progressionRule: 'Start with 4 slow rounds; add +1 round weekly up to 10–12 rounds.',
    defaultMinutes: 10,
    cues: [
      'Match every movement to an inhale or exhale',
      'Soft knees on forward fold',
      'Press heels gently toward floor in Downward Dog',
    ],
    pattern: 'mobility',
  },
  {
    id: 'restorative-yoga',
    name: 'Restorative Yoga & Stress Relief Flow',
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Hips, spine, nervous system recovery',
    equipment: 'Yoga Mat / Bodyweight',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '10–15 min',
    restSeconds: 0,
    tempo: 'Slow nasal breathing',
    progressionRule:
      'Cat-Cow → Child’s Pose → Low Lunge → Seated Twist → Legs-Up-The-Wall (2 min each).',
    defaultMinutes: 12,
    cues: [
      'Unclench jaw and drop shoulders',
      'Lengthen exhales (4s in, 6s out)',
      'No forcing deep stretches',
    ],
    pattern: 'mobility',
  },
  {
    id: 'breathwork-meditation',
    name: 'Box Breathing & Anulom Vilom Meditation',
    dayType: 'recovery',
    style: 'Mobility & Recovery',
    muscles: 'Mental health, focus, cortisol reduction',
    equipment: 'None (Seated)',
    locations: ['gym', 'home'],
    requiredGear: ['bodyweight'],
    defaultSets: 1,
    defaultReps: 0,
    defaultLoadKg: 0,
    repRange: '5–10 min',
    restSeconds: 0,
    tempo: '4-4-4-4',
    progressionRule: 'Start with 5 min daily; progress to 10 min once seated focus feels natural.',
    defaultMinutes: 5,
    cues: [
      'Sit tall with relaxed shoulders',
      'Inhale 4s · Hold 4s · Exhale 4s · Hold 4s',
      'When thoughts wander, gently return to the breath',
    ],
    pattern: 'mobility',
  },
];

export function shuffleWorkout(
  dayType: WorkoutDayType,
  lockedIDs: Set<string>,
  location: WorkoutLocation = 'gym',
  ownedGear?: Set<EquipmentTag>
): string[] {
  const pool = EXERCISES.filter(
    (e) => e.dayType === dayType && (!ownedGear || matchesEquipment(e, location, ownedGear))
  );
  const fallbackPool = pool.length ? pool : EXERCISES.filter((e) => e.dayType === dayType);
  const result = fallbackPool.filter((e) => lockedIDs.has(e.id));
  const patterns =
    dayType === 'strength' ? ['squat', 'hinge', 'push', 'pull', 'core'] : ['cardio', 'mobility'];
  for (const p of patterns) {
    if (!result.some((r) => r.pattern === p)) {
      const candidates = fallbackPool.filter((e) => e.pattern === p && !result.includes(e));
      if (candidates.length > 0) {
        result.push(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    }
  }
  if (dayType === 'strength' && result.length < 5) {
    const extras = fallbackPool.filter((e) => !result.includes(e));
    if (extras.length > 0) result.push(extras[Math.floor(Math.random() * extras.length)]);
  }
  return result.map((e) => e.id);
}

export interface PrescribedTarget {
  sets: number;
  reps: number;
  loadKg: number;
  minutes: number;
  note: string;
}

export interface ExerciseOverride {
  reps?: number;
  loadKg?: number;
  minutes?: number;
  skipped?: boolean;
}

/**
 * Auto-calculates today's target sets/reps/load (or minutes) from the last completed session
 * using double progression (+1 rep until top of range, then +2 kg).
 */
export function prescribeExercise(ex: Exercise, workouts: WorkoutSession[]): PrescribedTarget {
  const sets = Math.max(ex.defaultSets, 1);
  let reps = ex.defaultReps;
  let loadKg = ex.defaultLoadKg;
  let minutes = ex.defaultMinutes;
  let note = 'Trainer starting target';

  for (const s of workouts) {
    const doneSets = s.sets.filter((x) => x.exerciseID === ex.id && x.completed);
    if (!doneSets.length) continue;
    if (ex.defaultMinutes > 0) {
      minutes = Math.min(doneSets[0].durationMinutes + 2, ex.defaultMinutes + 15);
      note = `Last: ${doneSets[0].durationMinutes} min → +2 min progression`;
    } else {
      const top = doneSets.reduce(
        (b, c) => (c.loadKg > b.loadKg || c.reps > b.reps ? c : b),
        doneSets[0]
      );
      if (top.reps >= ex.defaultReps + 2 && top.loadKg > 0) {
        reps = Math.max(ex.defaultReps - 2, 8);
        loadKg = top.loadKg + 2;
        note = `Last: ${top.reps} reps @ ${top.loadKg} kg → bump to ${loadKg} kg`;
      } else {
        reps = top.reps + 1;
        loadKg = top.loadKg;
        note = `Last: ${top.reps} reps @ ${loadKg} kg → +1 rep target`;
      }
    }
    break;
  }

  return { sets, reps, loadKg, minutes, note };
}

/**
 * Builds a complete WorkoutSetEntry[] from the prescribed plan + any optional per-exercise adjustments.
 */
export function buildPrescribedSets(
  exercises: Exercise[],
  workouts: WorkoutSession[],
  overrides: Record<string, ExerciseOverride> = {}
): WorkoutSetEntry[] {
  const flat: WorkoutSetEntry[] = [];
  exercises.forEach((ex, order) => {
    const target = prescribeExercise(ex, workouts);
    const ov = overrides[ex.id];
    const skipped = Boolean(ov?.skipped);
    const reps = ov?.reps !== undefined ? Math.max(0, ov.reps) : target.reps;
    const loadKg = ov?.loadKg !== undefined ? Math.max(0, ov.loadKg) : target.loadKg;
    const minutes = ov?.minutes !== undefined ? Math.max(0, ov.minutes) : target.minutes;
    for (let idx = 0; idx < target.sets; idx++) {
      flat.push({
        exerciseID: ex.id,
        exerciseName: ex.name,
        exerciseOrder: order,
        setIndex: idx,
        reps,
        loadKg,
        durationMinutes: minutes,
        completed: !skipped,
      });
    }
  });
  return flat;
}
