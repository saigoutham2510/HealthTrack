import type { WorkoutDayType } from '../types';

export type TrainingStyle =
  | 'Science-Based Hypertrophy'
  | 'Athletic / Injury-Proof'
  | 'Circuit Conditioning'
  | 'Progressive Overload Compounds'
  | 'Low-Impact Cardio'
  | 'Mobility & Recovery';

export const STYLE_BLURB: Record<TrainingStyle, string> = {
  'Science-Based Hypertrophy': 'Controlled tempo, full range of motion, 6–15 reps close to failure (1–3 RIR).',
  'Athletic / Injury-Proof': 'Single-leg, anti-rotation, and carry patterns that protect knees, hips, and lower back.',
  'Circuit Conditioning': 'Minimal rest, full-body supersets to keep heart rate up and finish in 35 minutes.',
  'Progressive Overload Compounds': 'Multi-joint lifts; add +1 rep per session, then a small load jump at the top of the range.',
  'Low-Impact Cardio': 'Zone-2 cardio you can talk through — joint-friendly and great for fat oxidation.',
  'Mobility & Recovery': 'Light movement to restore range of motion and speed recovery between strength days.',
};

export interface Exercise {
  id: string;
  name: string;
  dayType: WorkoutDayType;
  style: TrainingStyle;
  muscles: string;
  equipment: string;
  defaultSets: number;
  defaultReps: number;
  defaultMinutes: number;
  cues: string[];
  pattern: string;
}

export function exerciseVideoURL(exercise: Exercise): string {
  const q = encodeURIComponent(`${exercise.name} proper form exercise tutorial`);
  return `https://www.youtube.com/results?search_query=${q}`;
}

export const EXERCISES: Exercise[] = [
  { id: 'goblet-squat', name: 'Goblet Squat', dayType: 'strength', style: 'Progressive Overload Compounds', muscles: 'Quads, glutes, core', equipment: 'Dumbbell/Kettlebell', defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ['Hold bell at chest, elbows down', 'Sit between hips, chest tall', 'Drive through mid-foot'], pattern: 'squat' },
  { id: 'split-squat', name: 'Rear-Foot Elevated Split Squat', dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Quads, glutes', equipment: 'Bench + dumbbells', defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ['Front shin slightly forward', 'Lower straight down', 'Keep hips square'], pattern: 'squat' },
  { id: 'box-squat', name: 'Tempo Box Squat (3-1-1)', dayType: 'strength', style: 'Science-Based Hypertrophy', muscles: 'Quads, glutes', equipment: 'Box/Chair, dumbbells', defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ['3 s down', 'Pause on box without relaxing', 'Stand explosively'], pattern: 'squat' },
  { id: 'rdl', name: 'Romanian Deadlift', dayType: 'strength', style: 'Progressive Overload Compounds', muscles: 'Hamstrings, glutes, back', equipment: 'Dumbbells/Barbell', defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ['Soft knees, push hips back', 'Weights close to legs', 'Neutral spine, stop at mid-shin'], pattern: 'hinge' },
  { id: 'single-leg-rdl', name: 'Single-Leg RDL', dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Hamstrings, glutes, balance', equipment: 'Dumbbell', defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ['Hips level', 'Reach back with free leg', 'Slow eccentric'], pattern: 'hinge' },
  { id: 'kb-swing', name: 'Kettlebell Swing', dayType: 'strength', style: 'Circuit Conditioning', muscles: 'Posterior chain, conditioning', equipment: 'Kettlebell', defaultSets: 3, defaultReps: 15, defaultMinutes: 0, cues: ['Hike bell back', 'Snap hips forward', 'Float to chest height'], pattern: 'hinge' },
  { id: 'glute-bridge', name: 'Hip Thrust / Glute Bridge', dayType: 'strength', style: 'Science-Based Hypertrophy', muscles: 'Glutes', equipment: 'Bench, dumbbell', defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ['Chin tucked', 'Ribs down', 'Squeeze 1 s at top'], pattern: 'hinge' },
  { id: 'push-up', name: 'Push-Up / Incline Push-Up', dayType: 'strength', style: 'Progressive Overload Compounds', muscles: 'Chest, triceps, shoulders', equipment: 'Bodyweight/Bench', defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ['Body in a straight plank', 'Elbows ~45°', 'Lower incline as you progress'], pattern: 'push' },
  { id: 'db-incline-press', name: 'Dumbbell Incline Press', dayType: 'strength', style: 'Science-Based Hypertrophy', muscles: 'Upper chest, front delts', equipment: 'Adjustable bench, dumbbells', defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ['30° bench', 'Shoulder blades pinned', 'Deep stretch at bottom'], pattern: 'push' },
  { id: 'db-ohp', name: 'Half-Kneeling DB Overhead Press', dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Shoulders, core', equipment: 'Dumbbell', defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ['Squeeze back glute', 'Press slightly in front', 'No lower-back arch'], pattern: 'push' },
  { id: 'db-row', name: 'One-Arm Dumbbell Row', dayType: 'strength', style: 'Progressive Overload Compounds', muscles: 'Lats, mid-back, biceps', equipment: 'Dumbbell, bench', defaultSets: 3, defaultReps: 10, defaultMinutes: 0, cues: ['Flat back', 'Pull elbow to hip', 'Pause and lower slowly'], pattern: 'pull' },
  { id: 'chest-supported-row', name: 'Chest-Supported Row', dayType: 'strength', style: 'Science-Based Hypertrophy', muscles: 'Upper back, rear delts', equipment: 'Incline bench, dumbbells', defaultSets: 3, defaultReps: 12, defaultMinutes: 0, cues: ['Chest glued to pad', 'Lead with elbows', 'Full stretch each rep'], pattern: 'pull' },
  { id: 'band-pull-apart', name: 'Band Pull-Apart / Face Pull', dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Rear delts, rotator cuff', equipment: 'Resistance band', defaultSets: 2, defaultReps: 15, defaultMinutes: 0, cues: ['Arms straight', 'Squeeze shoulder blades', 'Controlled return'], pattern: 'pull' },
  { id: 'inverted-row', name: 'Inverted Row (Table/Bar)', dayType: 'strength', style: 'Circuit Conditioning', muscles: 'Back, biceps', equipment: 'Sturdy table or bar', defaultSets: 3, defaultReps: 8, defaultMinutes: 0, cues: ['Body rigid', 'Pull chest to bar', 'Lower under control'], pattern: 'pull' },
  { id: 'farmer-carry', name: "Farmer's Carry", dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Grip, core, traps', equipment: 'Heavy dumbbells', defaultSets: 3, defaultReps: 40, defaultMinutes: 0, cues: ['Tall posture', 'Short quick steps', 'Reps = metres'], pattern: 'core' },
  { id: 'dead-bug', name: 'Dead Bug', dayType: 'strength', style: 'Athletic / Injury-Proof', muscles: 'Deep core', equipment: 'Mat', defaultSets: 2, defaultReps: 10, defaultMinutes: 0, cues: ['Lower back pressed down', 'Opposite arm/leg', 'Exhale fully'], pattern: 'core' },
  { id: 'plank', name: 'Front Plank (reps = seconds)', dayType: 'strength', style: 'Circuit Conditioning', muscles: 'Core', equipment: 'Mat', defaultSets: 3, defaultReps: 30, defaultMinutes: 0, cues: ['Squeeze glutes', 'Elbows under shoulders', 'Breathe'], pattern: 'core' },
  { id: 'mountain-climber', name: 'Mountain Climbers', dayType: 'strength', style: 'Circuit Conditioning', muscles: 'Core, conditioning', equipment: 'Bodyweight', defaultSets: 3, defaultReps: 20, defaultMinutes: 0, cues: ['Hips level', 'Drive knees fast', 'Stay light on toes'], pattern: 'core' },
  { id: 'brisk-walk', name: 'Brisk Walk (Zone 2)', dayType: 'recovery', style: 'Low-Impact Cardio', muscles: 'Cardio', equipment: 'Outdoors/Treadmill', defaultSets: 1, defaultReps: 0, defaultMinutes: 30, cues: ['~100–120 steps/min', 'Can talk in full sentences', 'Arms swinging'], pattern: 'cardio' },
  { id: 'incline-walk', name: 'Incline Treadmill Walk', dayType: 'recovery', style: 'Low-Impact Cardio', muscles: 'Glutes, calves, cardio', equipment: 'Treadmill', defaultSets: 1, defaultReps: 0, defaultMinutes: 25, cues: ['8–12% incline, 4.5–5.5 km/h', "Don't hold rails", 'Nasal breathing if possible'], pattern: 'cardio' },
  { id: 'cycling', name: 'Easy Cycling', dayType: 'recovery', style: 'Low-Impact Cardio', muscles: 'Quads, cardio', equipment: 'Bike/Stationary bike', defaultSets: 1, defaultReps: 0, defaultMinutes: 30, cues: ['Cadence 80–90 rpm', 'Light resistance', 'Zone 2 heart rate'], pattern: 'cardio' },
  { id: 'stairs', name: 'Stair Walk Intervals', dayType: 'recovery', style: 'Low-Impact Cardio', muscles: 'Legs, cardio', equipment: 'Stairs', defaultSets: 1, defaultReps: 0, defaultMinutes: 15, cues: ['Steady pace up', 'Walk down slowly', 'Hold rail if needed'], pattern: 'cardio' },
  { id: 'swim', name: 'Easy Swim / Aqua Walk', dayType: 'recovery', style: 'Low-Impact Cardio', muscles: 'Full body', equipment: 'Pool', defaultSets: 1, defaultReps: 0, defaultMinutes: 25, cues: ['Relaxed strokes', 'Rest at walls as needed'], pattern: 'cardio' },
  { id: 'hip-mobility', name: '90/90 Hip & T-Spine Flow', dayType: 'recovery', style: 'Mobility & Recovery', muscles: 'Hips, thoracic spine', equipment: 'Mat', defaultSets: 1, defaultReps: 0, defaultMinutes: 8, cues: ['Slow transitions', 'Breathe into stretch', 'No pain'], pattern: 'mobility' },
  { id: 'cat-cow', name: "Cat-Cow + World's Greatest Stretch", dayType: 'recovery', style: 'Mobility & Recovery', muscles: 'Spine, hips', equipment: 'Mat', defaultSets: 1, defaultReps: 0, defaultMinutes: 6, cues: ['Segment the spine', '5 reps each side'], pattern: 'mobility' },
  { id: 'foam-roll', name: 'Foam Roll Quads/Glutes/Upper Back', dayType: 'recovery', style: 'Mobility & Recovery', muscles: 'Soft tissue', equipment: 'Foam roller', defaultSets: 1, defaultReps: 0, defaultMinutes: 6, cues: ['30–60 s per area', 'Avoid lower back & joints'], pattern: 'mobility' },
];

export function shuffleWorkout(dayType: WorkoutDayType, lockedIDs: Set<string>): string[] {
  const pool = EXERCISES.filter((e) => e.dayType === dayType);
  const result = pool.filter((e) => lockedIDs.has(e.id));
  const patterns = dayType === 'strength' ? ['squat', 'hinge', 'push', 'pull', 'core'] : ['cardio', 'mobility'];
  for (const p of patterns) {
    if (!result.some((r) => r.pattern === p)) {
      const candidates = pool.filter((e) => e.pattern === p && !result.includes(e));
      if (candidates.length > 0) {
        result.push(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    }
  }
  if (dayType === 'strength' && result.length < 6) {
    const extras = pool.filter((e) => !result.includes(e) && (e.pattern === 'pull' || e.pattern === 'hinge'));
    if (extras.length > 0) result.push(extras[Math.floor(Math.random() * extras.length)]);
  }
  return result.map((e) => e.id);
}
