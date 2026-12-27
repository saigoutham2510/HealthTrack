export type Sex = 'male' | 'female';
export type DietPreference = 'nonVeg' | 'eggetarian' | 'vegetarian';
export type AppTheme = 'system' | 'light' | 'dark';
export type WeightUnit = 'kg' | 'lbs';
export type HabitStatus = 'done' | 'skipped' | 'pending';
export type WorkoutDayType = 'strength' | 'recovery';
export type WorkoutLocation = 'gym' | 'home';
export type EquipmentTag =
  | 'bodyweight'
  | 'dumbbells'
  | 'kettlebell'
  | 'bench'
  | 'bands'
  | 'machines'
  | 'cardio_machine'
  | 'pullup_bar'
  | 'mat';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type FastingType = '12:12' | '14:10' | '16:8' | '18:6' | '20:4' | '23:1' | 'custom';

export interface FastingEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  type: FastingType;
  startMinutes: number; // minutes from midnight
  endMinutes?: number; // minutes from midnight, null if active
  completed: boolean;
}

export type HabitKind =
  | 'strength'
  | 'recovery'
  | 'water'
  | 'skincareAM'
  | 'skincarePM'
  | 'meal'
  | 'steps'
  | 'curfew'
  | 'guardrail'
  | 'mindfulness'
  | 'reading'
  | 'custom';

export type DrinkType =
  'water' | 'electrolytes' | 'teaCoffee' | 'sugary' | 'beer' | 'spirits' | 'wine' | 'other';

export interface UserProfile {
  age: number;
  sex: Sex;
  heightCm: number;
  startingWeightKg: number;
  targetWeightKg: number;
  paceMinKgPerWeek: number;
  paceMaxKgPerWeek: number;
  proteinMinGPerKg: number;
  proteinMaxGPerKg: number;
  deficitMinKcal: number;
  deficitMaxKcal: number;
  activityFactor: number;
  diet: DietPreference;
  timeZoneID: string;
  useDeviceTimeZone: boolean;
  startDate: string; // YYYY-MM-DD
  lastMedicalCheckIn?: string; // YYYY-MM-DD
  medicalCheckInIntervalDays: number;
}

export interface WeightEntry {
  id: string;
  date: string; // ISO
  weightKg: number;
  note: string;
  source: 'manual' | 'seed' | 'csv' | 'health';
}

export interface HabitBlock {
  id: string;
  title: string;
  details: string;
  kind: HabitKind;
  startMinutes: number;
  endMinutes: number;
  /** JS getDay() values: 0=Sun ... 6=Sat. Empty = daily. */
  weekdays: number[];
  notify: boolean;
  isGuardrail: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface HabitLog {
  habitID: string;
  dateKey: string; // YYYY-MM-DD
  status: HabitStatus;
  updatedAt: string;
}

export interface DrinkEntry {
  id: string;
  date: string; // ISO
  type: DrinkType;
  count: number;
  volumeML: number;
  kcal: number;
  isAlcohol: boolean;
  note: string;
}

export interface SkincareLog {
  dateKey: string;
  period: 'AM' | 'PM';
  completedSteps: string[];
}

export interface WorkoutSetEntry {
  exerciseID: string;
  exerciseName: string;
  exerciseOrder: number;
  setIndex: number;
  reps: number;
  loadKg: number;
  durationMinutes: number;
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  date: string; // ISO
  dayType: WorkoutDayType;
  durationMinutes: number;
  notes: string;
  sets: WorkoutSetEntry[];
}

export interface BodyMeasurement {
  id: string;
  date: string; // ISO
  waistCm: number;
  neckCm: number;
  hipsCm: number;
  chestCm: number;
  thighCm: number;
}

export interface Recipe {
  id: string;
  title: string;
  diet: DietPreference;
  mealType: MealType;
  kcal: number;
  proteinG: number;
  prepMinutes: number;
  hairNutrients: string[];
  ingredients: string[];
  steps: string[];
  tip: string;
  isCustom?: boolean;
}

export interface WearableMetric {
  id: string;
  dateKey: string; // YYYY-MM-DD
  source: string;
  recoveryScore?: number;
  strain?: number;
  sleepHours?: number;
  restingHR?: number;
  hrvMs?: number;
  steps?: number;
  activeKcal?: number;
}

export interface MealPlanDay {
  day: number;
  breakfast?: string;
  lunch?: string;
  dinner?: string;
}

export interface MealLogEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  meal: MealType;
  title: string;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  kcal: number;
  recipeId?: string;
}

export type EnergyLevel = 'low' | 'medium' | 'high';

export interface DailyCheckIn {
  dateKey: string; // YYYY-MM-DD
  sleepHours?: number;
  energy?: EnergyLevel;
  note?: string;
}

export interface WeeklySnapshot {
  id: string;
  weekLabel: string; // e.g. "Dec 20 – Dec 26, 2026"
  startDateKey: string;
  endDateKey: string;
  savedAt: string;
  avgWeightKg?: number;
  weeklyDeltaKg?: number;
  adherencePct: number;
  workouts: number;
  strengthWorkouts: number;
  alcoholFreeDays: number;
  avgWaterML: number;
  avgProteinG?: number;
}

export interface AppState {
  version: number;
  theme: AppTheme;
  weightUnit: WeightUnit;
  waterGoalML: number;
  notificationsEnabled: boolean;
  defaultRestSeconds: number;
  profile: UserProfile;
  weights: WeightEntry[];
  habits: HabitBlock[];
  habitLogs: Record<string, HabitLog>; // key: `${habitID}|${dateKey}`
  drinks: DrinkEntry[];
  skincare: Record<string, SkincareLog>; // key: `${dateKey}|${period}`
  workouts: WorkoutSession[];
  workoutLocation: WorkoutLocation;
  ownedEquipment: EquipmentTag[];
  lockedExercises: string[];
  strengthPlan: string[];
  recoveryPlan: string[];
  measurements: BodyMeasurement[];
  customRecipes: Recipe[];
  mealPlan: MealPlanDay[];
  mealLogs: Record<string, MealLogEntry[]>; // key: dateKey
  dailyCheckIns: Record<string, DailyCheckIn>; // key: dateKey
  currentBook: string;
  readingLogs: Record<string, { minutes: number; book: string }>; // key: dateKey
  weeklySnapshots: WeeklySnapshot[];
  lastBackupAt?: string; // ISO
  backupDismissedUntil?: string; // YYYY-MM-DD
  wearables: WearableMetric[];
  fastings: FastingEntry[];
}
