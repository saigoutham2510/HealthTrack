import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CheckCheck,
  Clock,
  Circle,
  Flame,
  MinusCircle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Bell,
  Video,
  Building2,
  Home,
  Shuffle,
  Droplets,
  Dumbbell,
  UtensilsCrossed,
  Sparkles,
  Footprints,
  Moon,
  Shield,
  Download,
  Plus,
  Trash2,
  Wind,
  BookOpen,
  Play,
  Pause,
} from 'lucide-react';
import type {
  AppState,
  EquipmentTag,
  HabitBlock,
  HabitKind,
  HabitStatus,
  MealType,
  WorkoutLocation,
} from '../types';
import {
  EQUIPMENT_META,
  GYM_GEAR,
  HOME_GEAR,
  SKINCARE_AM,
  SKINCARE_AM_OPTIONAL,
  SKINCARE_PM,
  activeTimeZone,
  dateKeyFor,
} from '../data/seed';
import {
  EXERCISES,
  buildPrescribedSets,
  exerciseVideoURL,
  prescribeExercise,
  shuffleWorkout,
  type Exercise,
  type ExerciseOverride,
} from '../data/exercises';
import { RECIPES } from '../data/recipes';
import { exportJSONBackup } from '../utils/transfer';
import { PlateVisual } from './PlateVisual';
import { FoodDictionary } from './FoodDictionary';
import {
  bmiCategory,
  bmiNextMilestone,
  calcBMI,
  formatMinutes,
  formatWeight,
  fromDisplayWeight,
  getHabitStatus,
  habitStreaks,
  isScheduledOn,
  overallStreaks,
  toDisplayWeight,
  weeklyWeightChange,
  weightSeries,
} from '../utils/analytics';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

/** BMI bands used by the interactive range chart (shared by the top band list and the SVG). */
const BMI_BANDS: { label: string; lo: number; hi: number; soft: string; color: string }[] = [
  { label: 'Underweight', lo: 14, hi: 18.5, soft: 'var(--blue-soft)', color: 'var(--blue)' },
  { label: 'Normal', lo: 18.5, hi: 24.9, soft: 'var(--green-soft)', color: 'var(--green)' },
  { label: 'Overweight', lo: 24.9, hi: 29.9, soft: 'var(--orange-soft)', color: 'var(--orange)' },
  { label: 'Obesity I', lo: 29.9, hi: 34.9, soft: 'var(--red-soft)', color: 'var(--red)' },
  { label: 'Obesity II', lo: 34.9, hi: 39.9, soft: 'var(--red-soft)', color: 'var(--red)' },
  { label: 'Obesity III', lo: 39.9, hi: 46, soft: 'var(--red-soft)', color: 'var(--red)' },
];

export function TodayTab({ state, updateState }: Props) {
  const [dayOffset, setDayOffset] = useState(0);
  const [weightInput, setWeightInput] = useState('');
  const weightInputRef = useRef<HTMLInputElement>(null);
  const [weightMsg, setWeightMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [checklistFilter, setChecklistFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [activeGraph, setActiveGraph] = useState<'bmi' | 'weight' | null>(null);
  const [paceChoice, setPaceChoice] = useState<'mid' | 'fast' | 'slow' | 'none'>('mid');
  const [weightRange, setWeightRange] = useState<7 | 30 | 90 | 0>(0);
  const [hoveredWeightIdx, setHoveredWeightIdx] = useState<number | null>(null);
  const [weightTooltip, setWeightTooltip] = useState<{
    x: number;
    y: number;
    html: React.ReactNode;
  } | null>(null);
  const [customMealTitle, setCustomMealTitle] = useState('');
  const [customMealProtein, setCustomMealProtein] = useState('');
  const [customMealCarbs, setCustomMealCarbs] = useState('');
  const [customMealFat, setCustomMealFat] = useState('');
  const [customMealKcal, setCustomMealKcal] = useState('');
  const [showProteinQuick, setShowProteinQuick] = useState(false);
  const [workoutOverrides, setWorkoutOverrides] = useState<Record<string, ExerciseOverride>>({});
  const [adjustingExId, setAdjustingExId] = useState<string | null>(null);
  const [medDuration, setMedDuration] = useState(300); // 5 min default
  const [medLeft, setMedLeft] = useState(300);
  const [medRunning, setMedRunning] = useState(false);
  const [bulkUndo, setBulkUndo] = useState<{
    label: string;
    habitLogs: AppState['habitLogs'];
    drinks: AppState['drinks'];
    skincare: AppState['skincare'];
    mealLogs: AppState['mealLogs'];
    workouts: AppState['workouts'];
  } | null>(null);

  useEffect(() => {
    if (!medRunning) return;
    const id = window.setInterval(() => {
      setMedLeft((prev) => {
        if (prev <= 1) {
          setMedRunning(false);
          if ('vibrate' in navigator) navigator.vibrate?.([150, 100, 150]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [medRunning]);

  // Scroll to top when opening or closing a graph within this tab
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeGraph]);

  // now changes every render intentionally (current time)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const now = new Date();
  const tz = activeTimeZone(state.profile);
  const realTodayKey = dateKeyFor(now, tz);
  const isToday = dayOffset === 0;
  const selectedDate = useMemo(
    () =>
      isToday
        ? now
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 12, 0, 0),
    [isToday, now, dayOffset]
  );
  const todayKey = useMemo(
    () => (isToday ? realTodayKey : dateKeyFor(selectedDate, tz)),
    [isToday, realTodayKey, selectedDate, tz]
  );
  const entryIso = () => (isToday ? new Date().toISOString() : selectedDate.toISOString());

  const nowMinutes = (() => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(now);
      const h = Number(parts.find((p) => p.type === 'hour')?.value);
      const m = Number(parts.find((p) => p.type === 'minute')?.value);
      if (Number.isFinite(h) && Number.isFinite(m)) return h * 60 + m;
    } catch {
      // fall back to local clock
    }
    return now.getHours() * 60 + now.getMinutes();
  })();

  const todaysBlocks = useMemo(
    () =>
      state.habits
        .filter((h) => isScheduledOn(h, selectedDate))
        .sort((a, b) => a.startMinutes - b.startMinutes),
    [state.habits, selectedDate]
  );

  const doneCount = todaysBlocks.filter(
    (h) => getHabitStatus(state, h.id, todayKey) === 'done'
  ).length;
  const skippedCount = todaysBlocks.filter(
    (h) => getHabitStatus(state, h.id, todayKey) === 'skipped'
  ).length;
  const pendingCount = todaysBlocks.length - doneCount - skippedCount;
  const pendingAll = todaysBlocks.filter(
    (h) => getHabitStatus(state, h.id, todayKey) === 'pending'
  );
  const pendingUntilNow = isToday ? pendingAll.filter((h) => h.startMinutes <= nowMinutes) : [];
  const pct = todaysBlocks.length ? doneCount / todaysBlocks.length : 0;
  const streak = overallStreaks(state);

  const nextUp = isToday
    ? todaysBlocks.find(
        (b) =>
          !b.isGuardrail &&
          b.endMinutes >= nowMinutes &&
          getHabitStatus(state, b.id, todayKey) === 'pending'
      )
    : undefined;

  // Weight stats
  const sortedWeights = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sortedWeights[sortedWeights.length - 1];
  const currentWeightKg = latest?.weightKg ?? state.profile.startingWeightKg;
  const series = weightSeries(sortedWeights, tz);
  const rolling7 = series[series.length - 1]?.rollingAvg;
  const weeklyDelta = weeklyWeightChange(sortedWeights);
  const startKg = state.profile.startingWeightKg || sortedWeights[0]?.weightKg || 0;
  const lostKg = latest ? startKg - latest.weightKg : 0;
  const lostPct = startKg > 0 ? (lostKg / startKg) * 100 : 0;
  const bmi = latest ? calcBMI(latest.weightKg, state.profile.heightCm) : null;
  const toTarget = latest ? Math.max(latest.weightKg - state.profile.targetWeightKg, 0) : 0;
  const milestone =
    latest && bmi !== null ? bmiNextMilestone(latest.weightKg, state.profile.heightCm) : null;

  // Current BMI band, used to highlight the matching band chip in the top list
  const currentBand = bmi !== null ? bmiCategory(bmi) : null;

  // Interactive BMI range chart state (draggable weight marker)
  const bmiContainerRef = useRef<HTMLDivElement>(null);
  const bmiDraggingRef = useRef(false);
  const [bmiDragKg, setBmiDragKg] = useState(() => latest?.weightKg ?? 0);
  const [bmiDragging, setBmiDragging] = useState(false);

  const startBmiDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    const rect = bmiContainerRef.current?.getBoundingClientRect();
    if (rect) {
      const hM = state.profile.heightCm / 100;
      const minW = 14 * hM * hM;
      const maxW = 46 * hM * hM;
      const span = maxW - minW;
      const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      setBmiDragKg(minW + frac * span);
    }
    bmiDraggingRef.current = true;
    setBmiDragging(true);
    window.addEventListener('pointermove', onBmiMove);
    window.addEventListener('pointerup', onBmiUp);
  };

  const onBmiMove = (e: PointerEvent) => {
    if (!bmiDraggingRef.current || !bmiContainerRef.current) return;
    const rect = bmiContainerRef.current.getBoundingClientRect();
    const hM = state.profile.heightCm / 100;
    const minW = 14 * hM * hM;
    const maxW = 46 * hM * hM;
    const span = maxW - minW;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setBmiDragKg(minW + frac * span);
  };

  const onBmiUp = () => {
    bmiDraggingRef.current = false;
    setBmiDragging(false);
    window.removeEventListener('pointermove', onBmiMove);
    window.removeEventListener('pointerup', onBmiUp);
  };

  // Protein & Meal logs for selected date (calculated dynamically from latest weight)
  const allRecipes = [...RECIPES, ...state.customRecipes];
  const todayMeals = state.mealLogs?.[todayKey] ?? [];
  const todayProteinG = todayMeals.reduce((s, m) => s + m.proteinG, 0);
  const todayMealKcal = todayMeals.reduce((s, m) => s + m.kcal, 0);
  const proteinByWeightG = Math.max(
    80,
    Math.round(currentWeightKg * state.profile.proteinMinGPerKg)
  );
  const proteinMinFloorG = Math.max(
    80,
    Math.round(state.profile.targetWeightKg * state.profile.proteinMinGPerKg)
  );
  const proteinPct = Math.min(1, todayProteinG / proteinByWeightG);

  // Monthly local backup reminder (30+ days since last backup or start date)
  const backupRefIso = state.lastBackupAt ?? `${state.profile.startDate}T00:00:00Z`;
  const daysSinceBackup = Math.floor((Date.now() - Date.parse(backupRefIso)) / 86400000);
  const showBackupBanner =
    isToday &&
    Number.isFinite(daysSinceBackup) &&
    daysSinceBackup >= 30 &&
    (!state.backupDismissedUntil || realTodayKey >= state.backupDismissedUntil);

  const ownedSet = new Set<EquipmentTag>(['bodyweight', ...state.ownedEquipment]);

  const switchLocation = (loc: WorkoutLocation) => {
    const preset = loc === 'gym' ? [...GYM_GEAR] : [...HOME_GEAR];
    const gearSet = new Set<EquipmentTag>(['bodyweight', ...preset]);
    updateState((prev) => ({
      ...prev,
      workoutLocation: loc,
      ownedEquipment: preset,
      strengthPlan: shuffleWorkout('strength', new Set(prev.lockedExercises), loc, gearSet),
      recoveryPlan: shuffleWorkout('recovery', new Set(prev.lockedExercises), loc, gearSet),
    }));
  };

  const toggleGear = (tag: EquipmentTag) => {
    if (tag === 'bodyweight') return;
    updateState((prev) => {
      const has = prev.ownedEquipment.includes(tag);
      const nextGear: EquipmentTag[] = has
        ? prev.ownedEquipment.filter((g) => g !== tag)
        : [...prev.ownedEquipment, tag];
      const gearSet = new Set<EquipmentTag>(['bodyweight', ...nextGear]);
      return {
        ...prev,
        ownedEquipment: nextGear,
        strengthPlan: shuffleWorkout(
          'strength',
          new Set(prev.lockedExercises),
          prev.workoutLocation,
          gearSet
        ),
        recoveryPlan: shuffleWorkout(
          'recovery',
          new Set(prev.lockedExercises),
          prev.workoutLocation,
          gearSet
        ),
      };
    });
  };

  const shuffleTodayPlan = (kind: 'strength' | 'recovery') => {
    const next = shuffleWorkout(
      kind,
      new Set(state.lockedExercises),
      state.workoutLocation,
      ownedSet
    );
    updateState((prev) =>
      kind === 'strength' ? { ...prev, strengthPlan: next } : { ...prev, recoveryPlan: next }
    );
  };

  const defaultMealSpec = (
    block: HabitBlock
  ): {
    meal: MealType;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    sugarG: number;
    sodiumMg: number;
    kcal: number;
  } => {
    const lower = block.title.toLowerCase();
    if (lower.includes('breakfast'))
      return { meal: 'breakfast', proteinG: 35, carbsG: 45, fatG: 14, fiberG: 6, sugarG: 8, sodiumMg: 400, kcal: 420 };
    if (lower.includes('dinner'))
      return { meal: 'dinner', proteinG: 40, carbsG: 40, fatG: 16, fiberG: 8, sugarG: 6, sodiumMg: 500, kcal: 480 };
    return { meal: 'lunch', proteinG: 45, carbsG: 50, fatG: 18, fiberG: 10, sugarG: 10, sodiumMg: 600, kcal: 550 };
  };

  const buildWorkoutSession = (
    prev: AppState,
    dayType: 'strength' | 'recovery',
    ts: string,
    overrides: Record<string, ExerciseOverride> = {}
  ) => {
    const ids = dayType === 'strength' ? prev.strengthPlan : prev.recoveryPlan;
    const exercises = ids
      .map((id) => EXERCISES.find((e) => e.id === id))
      .filter((e): e is Exercise => Boolean(e));
    const sessionId = `today-wo-${todayKey}-${dayType}`;
    const priorWorkouts = prev.workouts.filter((w) => w.id !== sessionId);
    const sets = buildPrescribedSets(exercises, priorWorkouts, overrides);
    const adjustedCount = Object.values(overrides).filter(
      (o) =>
        o &&
        (o.skipped || o.reps !== undefined || o.loadKg !== undefined || o.minutes !== undefined)
    ).length;
    return {
      id: sessionId,
      date: ts,
      dayType,
      durationMinutes: dayType === 'strength' ? 35 : 30,
      notes:
        adjustedCount > 0
          ? `Logged from Today (${adjustedCount} adjusted)`
          : 'Hit prescribed targets (logged from Today)',
      sets,
    };
  };

  const completeWorkoutFromToday = (
    block: HabitBlock,
    overrides: Record<string, ExerciseOverride>
  ) => {
    const dayType: 'strength' | 'recovery' = block.kind === 'strength' ? 'strength' : 'recovery';
    const ts = entryIso();
    updateState((prev) => {
      const session = buildWorkoutSession(prev, dayType, ts, overrides);
      const rest = prev.workouts.filter((w) => w.id !== session.id);
      return {
        ...prev,
        workouts: [session, ...rest],
        habitLogs: {
          ...prev.habitLogs,
          [`${block.id}|${todayKey}`]: {
            habitID: block.id,
            dateKey: todayKey,
            status: 'done',
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
    setAdjustingExId(null);
    setExpandedId(null);
  };

  const markBlocksDone = (blocks: HabitBlock[], label: string) => {
    if (blocks.length === 0) return;
    const nowIso = entryIso();
    setBulkUndo({
      label,
      habitLogs: state.habitLogs,
      drinks: state.drinks,
      skincare: state.skincare,
      mealLogs: state.mealLogs ?? {},
      workouts: state.workouts,
    });
    updateState((prev) => {
      const nextLogs = { ...prev.habitLogs };
      let nextDrinks = prev.drinks;
      const nextSkincare = { ...prev.skincare };
      let nextDayMeals = [...(prev.mealLogs?.[todayKey] ?? [])];
      let nextWorkouts = [...prev.workouts];

      for (const block of blocks) {
        nextLogs[`${block.id}|${todayKey}`] = {
          habitID: block.id,
          dateKey: todayKey,
          status: 'done',
          updatedAt: new Date().toISOString(),
        };
        if (block.kind === 'water') {
          const drinkId = `water-${todayKey}-${block.id}`;
          if (!nextDrinks.some((d) => d.id === drinkId)) {
            nextDrinks = [
              {
                id: drinkId,
                date: nowIso,
                type: 'water',
                count: 1,
                volumeML: 500,
                kcal: 0,
                isAlcohol: false,
                note: block.title,
              },
              ...nextDrinks,
            ];
          }
        } else if (block.kind === 'meal') {
          const spec = defaultMealSpec(block);
          const autoId = `auto-meal-${todayKey}-${block.id}`;
          if (!nextDayMeals.some((m) => m.id === autoId || m.meal === spec.meal)) {
            nextDayMeals = [
              ...nextDayMeals,
              {
                id: autoId,
                dateKey: todayKey,
                meal: spec.meal,
                title: block.title,
                proteinG: spec.proteinG,
                carbsG: spec.carbsG,
                fatG: spec.fatG,
                fiberG: spec.fiberG,
                sugarG: spec.sugarG,
                sodiumMg: spec.sodiumMg,
                kcal: spec.kcal,
              },
            ];
          }
        } else if (block.kind === 'strength' || block.kind === 'recovery') {
          const dayType: 'strength' | 'recovery' =
            block.kind === 'strength' ? 'strength' : 'recovery';
          const alreadyLoggedToday = nextWorkouts.some(
            (w) => w.dayType === dayType && dateKeyFor(new Date(w.date), tz) === todayKey
          );
          if (!alreadyLoggedToday) {
            const session = buildWorkoutSession(
              { ...prev, workouts: nextWorkouts },
              dayType,
              nowIso
            );
            nextWorkouts = [session, ...nextWorkouts];
          }
        } else if (block.kind === 'skincareAM' || block.kind === 'skincarePM') {
          const period: 'AM' | 'PM' = block.kind === 'skincareAM' ? 'AM' : 'PM';
          const required = period === 'AM' ? SKINCARE_AM : SKINCARE_PM;
          const skinKey = `${todayKey}|${period}`;
          const existing = nextSkincare[skinKey]?.completedSteps ?? [];
          nextSkincare[skinKey] = {
            dateKey: todayKey,
            period,
            completedSteps: [...new Set([...existing, ...required])],
          };
        }
      }

      return {
        ...prev,
        habitLogs: nextLogs,
        drinks: nextDrinks,
        skincare: nextSkincare,
        mealLogs: { ...(prev.mealLogs ?? {}), [todayKey]: nextDayMeals },
        workouts: nextWorkouts,
      };
    });
  };

  const undoBulkMark = () => {
    if (!bulkUndo) return;
    const snap = bulkUndo;
    setBulkUndo(null);
    updateState((prev) => ({
      ...prev,
      habitLogs: snap.habitLogs,
      drinks: snap.drinks,
      skincare: snap.skincare,
      mealLogs: snap.mealLogs,
      workouts: snap.workouts,
    }));
  };

  const setHabit = (block: HabitBlock, status: HabitStatus) => {
    setBulkUndo(null);
    const ts = entryIso();
    updateState((prev) => {
      let nextDrinks = prev.drinks;
      const nextSkincare = { ...prev.skincare };
      let nextDayMeals = [...(prev.mealLogs?.[todayKey] ?? [])];
      let nextWorkouts = [...prev.workouts];
      if (block.kind === 'water') {
        const drinkId = `water-${todayKey}-${block.id}`;
        if (status === 'done') {
          if (!prev.drinks.some((d) => d.id === drinkId)) {
            nextDrinks = [
              {
                id: drinkId,
                date: ts,
                type: 'water',
                count: 1,
                volumeML: 500,
                kcal: 0,
                isAlcohol: false,
                note: block.title,
              },
              ...prev.drinks,
            ];
          }
        } else {
          nextDrinks = prev.drinks.filter((d) => d.id !== drinkId);
        }
      } else if (block.kind === 'meal') {
        const spec = defaultMealSpec(block);
        const autoId = `auto-meal-${todayKey}-${block.id}`;
        if (status === 'done') {
          if (!nextDayMeals.some((m) => m.id === autoId || m.meal === spec.meal)) {
            nextDayMeals = [
              ...nextDayMeals,
              {
                id: autoId,
                dateKey: todayKey,
                meal: spec.meal,
                title: block.title,
                proteinG: spec.proteinG,
                carbsG: spec.carbsG,
                fatG: spec.fatG,
                fiberG: spec.fiberG,
                sugarG: spec.sugarG,
                sodiumMg: spec.sodiumMg,
                kcal: spec.kcal,
              },
            ];
          }
        } else {
          nextDayMeals = nextDayMeals.filter((m) => m.id !== autoId);
        }
      } else if (block.kind === 'strength' || block.kind === 'recovery') {
        const dayType: 'strength' | 'recovery' =
          block.kind === 'strength' ? 'strength' : 'recovery';
        const sessionId = `today-wo-${todayKey}-${dayType}`;
        if (status === 'done') {
          const alreadyLoggedToday = nextWorkouts.some(
            (w) => w.dayType === dayType && dateKeyFor(new Date(w.date), tz) === todayKey
          );
          if (!alreadyLoggedToday) {
            const session = buildWorkoutSession(prev, dayType, ts, workoutOverrides);
            nextWorkouts = [session, ...nextWorkouts.filter((w) => w.id !== sessionId)];
          }
        } else {
          nextWorkouts = nextWorkouts.filter((w) => w.id !== sessionId);
        }
      } else if (block.kind === 'skincareAM' || block.kind === 'skincarePM') {
        const period: 'AM' | 'PM' = block.kind === 'skincareAM' ? 'AM' : 'PM';
        const required = period === 'AM' ? SKINCARE_AM : SKINCARE_PM;
        const skinKey = `${todayKey}|${period}`;
        if (status === 'done') {
          const existing = nextSkincare[skinKey]?.completedSteps ?? [];
          nextSkincare[skinKey] = {
            dateKey: todayKey,
            period,
            completedSteps: [...new Set([...existing, ...required])],
          };
        } else {
          nextSkincare[skinKey] = {
            dateKey: todayKey,
            period,
            completedSteps: [],
          };
        }
      }
      return {
        ...prev,
        drinks: nextDrinks,
        skincare: nextSkincare,
        mealLogs: { ...(prev.mealLogs ?? {}), [todayKey]: nextDayMeals },
        workouts: nextWorkouts,
        habitLogs: {
          ...prev.habitLogs,
          [`${block.id}|${todayKey}`]: {
            habitID: block.id,
            dateKey: todayKey,
            status,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const logMeal = (
    meal: MealType,
    title: string,
    proteinG: number,
    carbsG: number,
    fatG: number,
    fiberG: number,
    sugarG: number,
    sodiumMg: number,
    kcal: number,
    recipeId?: string,
    habitBlockId?: string
  ) => {
    if (!title.trim()) return;
    updateState((prev) => {
      // Replace any auto-logged placeholder for the same meal slot to prevent double counting
      const existing = (prev.mealLogs?.[todayKey] ?? []).filter(
        (m) => !(m.id.startsWith(`auto-meal-${todayKey}-`) && m.meal === meal)
      );
      const nextLogs = {
        ...(prev.mealLogs ?? {}),
        [todayKey]: [
          ...existing,
          {
            id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            dateKey: todayKey,
            meal,
            title: title.trim(),
            proteinG: Math.max(0, Math.round(proteinG)),
            carbsG: Math.max(0, Math.round(carbsG)),
            fatG: Math.max(0, Math.round(fatG)),
            fiberG: Math.max(0, Math.round(fiberG)),
            sugarG: Math.max(0, Math.round(sugarG)),
            sodiumMg: Math.max(0, Math.round(sodiumMg)),
            kcal: Math.max(0, Math.round(kcal)),
            recipeId,
          },
        ],
      };
      const nextHabitLogs = habitBlockId
        ? {
            ...prev.habitLogs,
            [`${habitBlockId}|${todayKey}`]: {
              habitID: habitBlockId,
              dateKey: todayKey,
              status: 'done' as HabitStatus,
              updatedAt: new Date().toISOString(),
            },
          }
        : prev.habitLogs;
      return { ...prev, mealLogs: nextLogs, habitLogs: nextHabitLogs };
    });
  };

  const removeMeal = (mealId: string) => {
    updateState((prev) => {
      const existing = prev.mealLogs?.[todayKey] ?? [];
      return {
        ...prev,
        mealLogs: {
          ...(prev.mealLogs ?? {}),
          [todayKey]: existing.filter((m) => m.id !== mealId),
        },
      };
    });
  };

  const exportBackupNow = () => {
    const nowIso = new Date().toISOString();
    exportJSONBackup({ ...state, lastBackupAt: nowIso });
    updateState((prev) => ({ ...prev, lastBackupAt: nowIso, backupDismissedUntil: undefined }));
  };

  const dismissBackupBanner = () => {
    const plus7 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 12, 0, 0);
    updateState((prev) => ({ ...prev, backupDismissedUntil: dateKeyFor(plus7, tz) }));
  };

  const logWeight = () => {
    const val = Number(weightInput.replace(',', '.'));
    if (!Number.isFinite(val) || val <= 0) {
      setWeightMsg('Enter a valid number.');
      return;
    }
    const kg = fromDisplayWeight(val, state.weightUnit);
    if (kg < 25 || kg > 350) {
      setWeightMsg('Weight looks out of range.');
      return;
    }
    const ts = entryIso();
    updateState((prev) => {
      const rest = prev.weights.filter((w) => dateKeyFor(new Date(w.date), tz) !== todayKey);
      return {
        ...prev,
        weights: [
          ...rest,
          { id: `w-${todayKey}`, date: ts, weightKg: kg, note: '', source: 'manual' },
        ],
      };
    });
    setWeightInput('');
    setWeightMsg(`Logged ${formatWeight(kg, state.weightUnit)}`);
  };

  const todayWaterML = state.drinks
    .filter(
      (d) =>
        dateKeyFor(new Date(d.date), tz) === todayKey &&
        (d.type === 'water' || d.type === 'electrolytes')
    )
    .reduce((s, d) => s + d.volumeML * d.count, 0);

  const visibleBlocks = todaysBlocks.filter((b) => {
    const st = getHabitStatus(state, b.id, todayKey);
    if (checklistFilter === 'pending') return st === 'pending';
    if (checklistFilter === 'done') return st === 'done';
    return true;
  });

  const renderHabitIcon = (kind: HabitKind) => {
    switch (kind) {
      case 'strength':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Dumbbell size={14} />
          </span>
        );
      case 'recovery':
      case 'steps':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--green-soft)', color: 'var(--green)' }}
          >
            <Footprints size={14} />
          </span>
        );
      case 'water':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}
          >
            <Droplets size={14} />
          </span>
        );
      case 'meal':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}
          >
            <UtensilsCrossed size={14} />
          </span>
        );
      case 'skincareAM':
      case 'skincarePM':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}
          >
            <Sparkles size={14} />
          </span>
        );
      case 'curfew':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--purple-soft)', color: 'var(--purple)' }}
          >
            <Moon size={14} />
          </span>
        );
      case 'mindfulness':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Wind size={14} />
          </span>
        );
      case 'reading':
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--orange-soft)', color: 'var(--orange)' }}
          >
            <BookOpen size={14} />
          </span>
        );
      case 'guardrail':
        return (
          <span className="cat-dot" style={{ background: 'var(--red-soft)', color: 'var(--red)' }}>
            <Shield size={14} />
          </span>
        );
      default:
        return (
          <span
            className="cat-dot"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
          >
            <CheckCircle2 size={14} />
          </span>
        );
    }
  };

  const ringR = 30;
  const ringC = 2 * Math.PI * ringR;

  return (
    <div className="content">
      {/* Monthly Local Backup Reminder */}
      {showBackupBanner && (
        <div
          className="card col"
          style={{
            gap: 8,
            background: 'var(--orange-soft)',
            borderColor: 'var(--orange)',
          }}
        >
          <div className="row between">
            <strong style={{ fontSize: 13.5 }}>Monthly Backup Reminder</strong>
            <button
              className="btn btn-sm"
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={dismissBackupBanner}
            >
              Later (7d)
            </button>
          </div>
          <div className="small muted">
            Your data lives 100% locally on this phone. Save a JSON copy to Files / iCloud Drive so
            your history is always safe.
          </div>
          <button
            className="btn btn-primary btn-sm"
            style={{ alignSelf: 'flex-start' }}
            onClick={exportBackupNow}
          >
            <Download size={14} /> Export JSON Backup Now
          </button>
        </div>
      )}

      {/* Header Completion Ring + Date Switcher + Quick Hydration & Protein */}
      <div className="card col" style={{ gap: 12 }}>
        <div className="row between" style={{ gap: 6 }}>
          <button
            className="btn btn-sm"
            style={{ padding: '5px 8px' }}
            disabled={dayOffset <= -14}
            onClick={() => {
              setDayOffset((d) => Math.max(-14, d - 1));
              setBulkUndo(null);
            }}
            aria-label="Previous day"
          >
            <ChevronLeft size={15} />
          </button>
          <div className="row" style={{ gap: 6 }}>
            <strong style={{ fontSize: 14 }}>
              {dayOffset === 0
                ? 'Today'
                : dayOffset === -1
                  ? 'Yesterday'
                  : selectedDate.toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
            </strong>
            {dayOffset !== 0 && (
              <button
                className="btn btn-primary btn-sm"
                style={{ padding: '3px 8px', fontSize: 11 }}
                onClick={() => {
                  setDayOffset(0);
                  setBulkUndo(null);
                }}
              >
                Jump to Today
              </button>
            )}
          </div>
          <button
            className="btn btn-sm"
            style={{ padding: '5px 8px' }}
            disabled={dayOffset >= 0}
            onClick={() => {
              setDayOffset((d) => Math.min(0, d + 1));
              setBulkUndo(null);
            }}
            aria-label="Next day"
          >
            <ChevronRight size={15} />
          </button>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <svg width="76" height="76" viewBox="0 0 76 76" style={{ flexShrink: 0 }}>
            <circle
              cx="38"
              cy="38"
              r={ringR}
              fill="none"
              stroke="var(--accent-soft)"
              strokeWidth="8"
            />
            <circle
              cx="38"
              cy="38"
              r={ringR}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringC}
              strokeDashoffset={ringC * (1 - pct)}
              transform="rotate(-90 38 38)"
            />
            <text
              x="38"
              y="43"
              textAnchor="middle"
              fill="var(--text)"
              fontSize="15"
              fontWeight="800"
            >
              {Math.round(pct * 100)}%
            </text>
          </svg>
          <div className="col" style={{ gap: 3, flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {selectedDate.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </div>
            <div className="muted">
              {doneCount} done · {skippedCount} skipped · {pendingCount} left
            </div>
            <div className="row small" style={{ color: 'var(--orange)', fontWeight: 700, gap: 4 }}>
              <span style={{ background: 'var(--orange-soft)', borderRadius: 6, padding: '1px 6px', fontSize: 11 }}>
                <Flame size={12} />
              </span>
              Streak {streak.current} d (best {streak.longest} d)
              <button
                className="btn-ghost"
                style={{ padding: 2, marginLeft: 6 }}
                onClick={() => {
                  const nowIso = new Date().toISOString();
                  exportJSONBackup({ ...state, lastBackupAt: nowIso });
                  updateState((p) => ({ ...p, lastBackupAt: nowIso, backupDismissedUntil: undefined }));
                }}
              >
                <Download size={12} color="var(--accent)" />
              </button>
            </div>
          </div>
        </div>
        <div
          className="row between"
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '8px 10px',
          }}
        >
          <div className="row small" style={{ gap: 6 }}>
            <Droplets size={15} color="var(--blue)" />
            <span>
              Water: <strong>{(todayWaterML / 1000).toFixed(1)}</strong> /{' '}
              {(state.waterGoalML / 1000).toFixed(1)} L
            </span>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() =>
              updateState((prev) => ({
                ...prev,
                drinks: [
                  {
                    id: `dr-${Date.now()}`,
                    date: entryIso(),
                    type: 'water',
                    count: 1,
                    volumeML: 500,
                    kcal: 0,
                    isAlcohol: false,
                    note: 'Quick +500 mL',
                  },
                  ...prev.drinks,
                ],
              }))
            }
          >
            +500 mL
          </button>
        </div>

        {/* Daily Protein Floor Bar (interactive) */}
        <div
          className="col"
          style={{
            gap: 8,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '8px 10px',
          }}
        >
          <div className="row between" style={{ gap: 8 }}>
            <div
              className="col"
              style={{ gap: 2, flex: 1, cursor: 'pointer' }}
              onClick={() => setShowProteinQuick((v) => !v)}
            >
              <div className="row small" style={{ gap: 6 }}>
                <UtensilsCrossed size={14} color="var(--orange)" />
                <span>
                  Protein: <strong>{todayProteinG}</strong> / {proteinByWeightG} g
                </span>
                {todayMealKcal > 0 && <span className="muted">· {todayMealKcal} kcal</span>}
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                {state.profile.proteinMinGPerKg} g/kg ×{' '}
                {formatWeight(currentWeightKg, state.weightUnit)} (min floor {proteinMinFloorG} g)
              </span>
            </div>
            <button
              className="btn btn-primary btn-sm"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => setShowProteinQuick((v) => !v)}
            >
              {showProteinQuick ? 'Close' : '+ Log'}
            </button>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(proteinPct * 100)}%`,
                background: proteinPct >= 1 ? 'var(--green)' : 'var(--orange)',
              }}
            />
          </div>

          {showProteinQuick && (
            <div
              className="col"
              style={{ gap: 8, paddingTop: 4, borderTop: '1px solid var(--border)' }}
            >
              <div className="row" style={{ flexWrap: 'wrap', gap: 5 }}>
                <button
                  className="chip"
                  style={{ fontSize: 11.5, padding: '4px 8px' }}
                  onClick={() => logMeal('snack', 'Whey / 4 Boiled Eggs', 25, 3, 8, 1, 1, 200, 160)}
                >
                  +25g Whey / Eggs
                </button>
                <button
                  className="chip"
                  style={{ fontSize: 11.5, padding: '4px 8px' }}
                  onClick={() => logMeal('breakfast', 'Telugu High-Protein Breakfast', 35, 45, 14, 6, 8, 400, 420)}
                >
                  +35g Breakfast
                </button>
                <button
                  className="chip"
                  style={{ fontSize: 11.5, padding: '4px 8px' }}
                  onClick={() => logMeal('lunch', 'Telugu Chicken / Fish Meal', 45, 52, 18, 10, 10, 600, 520)}
                >
                  +45g Chicken / Fish
                </button>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <input
                  className="input"
                  style={{ flex: 2, padding: '6px 8px', fontSize: 12 }}
                  placeholder="Meal or protein item"
                  value={customMealTitle}
                  onChange={(e) => setCustomMealTitle(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                  placeholder="Prot g"
                  value={customMealProtein}
                  onChange={(e) => setCustomMealProtein(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                  placeholder="Carb g"
                  value={customMealCarbs}
                  onChange={(e) => setCustomMealCarbs(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                  placeholder="Fat g"
                  value={customMealFat}
                  onChange={(e) => setCustomMealFat(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                  placeholder="kcal"
                  value={customMealKcal}
                  onChange={(e) => setCustomMealKcal(e.target.value)}
                />
                <button
                  className="btn btn-primary btn-sm"
                  style={{ padding: '6px 9px', fontSize: 11.5 }}
                  onClick={() => {
                    const p = Number(customMealProtein) || 0;
                    const c = Number(customMealCarbs) || 0;
                    const f = Number(customMealFat) || 0;
                    const k = Number(customMealKcal) || 0;
                    if (!customMealTitle.trim() && p === 0) return;
                    logMeal(
                      'snack',
                      customMealTitle.trim() || 'Protein Item',
                      p,
                      c,
                      f,
                      0,
                      0,
                      0,
                      k
                    );
                    setCustomMealTitle('');
                    setCustomMealProtein('');
                    setCustomMealCarbs('');
                    setCustomMealFat('');
                    setCustomMealKcal('');
                  }}
                >
                  Add
                </button>
              </div>
              {todayMeals.length > 0 && (
                <div className="col" style={{ gap: 4 }}>
                  {todayMeals.map((m) => (
                    <div
                      key={m.id}
                      className="row between small"
                      style={{
                        padding: '5px 8px',
                        borderRadius: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span>
                        <strong>{m.title}</strong> · {m.proteinG}g P · {m.kcal} kcal
                      </span>
                      <button
                        className="btn-ghost"
                        style={{ padding: 2 }}
                        onClick={() => removeMeal(m.id)}
                        aria-label="Delete meal log"
                      >
                        <Trash2 size={13} color="var(--red)" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <FoodDictionary state={state} updateState={updateState} />

      {/* One-Field Weight Logger */}
      <div className="card col" style={{ gap: 10 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Morning Weigh-In</h2>
          <div className="segmented" style={{ width: 104 }}>
            {(['kg', 'lbs'] as const).map((u) => (
              <button
                key={u}
                className={state.weightUnit === u ? 'active' : ''}
                onClick={() => updateState((p) => ({ ...p, weightUnit: u }))}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div className="row">
          <input
            ref={weightInputRef}
            className="input"
            type="number"
            inputMode="decimal"
            step="0.1"
            placeholder={`Weight in ${state.weightUnit}`}
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && logWeight()}
          />
          <button className="btn btn-primary" onClick={logWeight} disabled={!weightInput.trim()}>
            Log
          </button>
        </div>
        {weightMsg && (
          <div
            className="small"
            style={{
              color: weightMsg.startsWith('Logged') ? 'var(--green)' : 'var(--red)',
              fontWeight: 600,
            }}
          >
            {weightMsg}
          </div>
        )}
        <div className="grid-2">
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'weight' ? null : 'weight')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">Latest</span>
            <span className="tile-value">
              {latest ? formatWeight(latest.weightKg, state.weightUnit) : '—'}
            </span>
            <span className="tile-sub">
              {latest
                ? new Date(latest.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : ''}
            </span>
          </div>
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'weight' ? null : 'weight')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">7-Day Avg</span>
            <span className="tile-value">
              {rolling7 !== undefined ? formatWeight(rolling7, state.weightUnit) : '—'}
            </span>
            <span className="tile-sub">Rolling average</span>
          </div>
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'weight' ? null : 'weight')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">Weekly Change</span>
            <span
              className="tile-value"
              style={{
                color:
                  weeklyDelta !== null
                    ? weeklyDelta <= 0
                      ? 'var(--green)'
                      : 'var(--red)'
                    : undefined,
              }}
            >
              {weeklyDelta !== null
                ? `${weeklyDelta >= 0 ? '+' : ''}${toDisplayWeight(weeklyDelta, state.weightUnit).toFixed(2)} ${state.weightUnit}`
                : '—'}
            </span>
            <span className="tile-sub">vs. prior 7 days</span>
          </div>
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'bmi' ? null : 'bmi')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">Live BMI</span>
            <span className="tile-value">{bmi !== null ? bmi.toFixed(1) : '—'}</span>
            <span className="tile-sub">
              {bmi !== null ? bmiCategory(bmi) : ''}
              {milestone ? (
                <span style={{ display: 'block', fontSize: 11, marginTop: 2 }}>
                  Next: {milestone.targetCategory} @{' '}
                  {formatWeight(milestone.targetKg, state.weightUnit)}
                  {milestone.kgToGo > 0
                    ? ` (−${milestone.kgToGo.toFixed(1)})`
                    : ` (+${(-milestone.kgToGo).toFixed(1)})`}
                </span>
              ) : null}
            </span>
          </div>
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'weight' ? null : 'weight')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">Total Lost</span>
            <span
              className="tile-value"
              style={{ color: lostKg >= 0 ? 'var(--green)' : 'var(--red)' }}
            >
              {formatWeight(lostKg, state.weightUnit)}
            </span>
            <span className="tile-sub">{lostPct.toFixed(1)}% of start</span>
          </div>
          <div
            className="tile"
            onClick={() => setActiveGraph(activeGraph === 'weight' ? null : 'weight')}
            style={{ cursor: 'pointer' }}
          >
            <span className="tile-label">To Target</span>
            <span className="tile-value">{formatWeight(toTarget, state.weightUnit)}</span>
            <span className="tile-sub">
              Goal {formatWeight(state.profile.targetWeightKg, state.weightUnit)}
            </span>
          </div>
        </div>

        {/* Interactive BMI Range Chart — drag the marker (or tap a band) to see where you land */}
        {activeGraph === 'bmi' && latest && bmi !== null && state.profile.heightCm > 0 && (
          <div className="card col" style={{ gap: 10, marginTop: 12 }}>
            <div className="row between">
              <h2 style={{ margin: 0, fontSize: 15 }}>BMI Range for {state.profile.heightCm} cm</h2>
              <button className="btn btn-sm" onClick={() => setActiveGraph(null)}>
                Close
              </button>
            </div>
            <div className="small muted" style={{ marginBottom: 6 }}>
              Current: {bmi.toFixed(1)} · {bmiCategory(bmi)} ·{' '}
              {milestone
                ? `Next: ${milestone.targetCategory} @ ${formatWeight(milestone.targetKg, state.weightUnit)}`
                : 'In healthy range'}
            </div>

            {/* Default BMI band list — tap a band to snap the marker to its mid-weight */}
            <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
              {BMI_BANDS.map((band) => {
                const hM2 = state.profile.heightCm / 100;
                const loW = toDisplayWeight(band.lo * hM2 * hM2, state.weightUnit);
                const hiW = toDisplayWeight(band.hi * hM2 * hM2, state.weightUnit);
                return (
                  <button
                    key={band.label}
                    className={`chip ${currentBand === band.label ? 'active' : ''}`}
                    style={{ fontSize: 11, padding: '5px 10px' }}
                    onClick={() => setBmiDragKg(((band.lo + band.hi) / 2) * hM2 * hM2)}
                  >
                    {band.label} {`(${loW.toFixed(0)}–${hiW.toFixed(0)} ${state.weightUnit})`}
                  </button>
                );
              })}
            </div>

            <div
              ref={bmiContainerRef}
              style={{
                height: 110,
                position: 'relative',
                width: '100%',
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--border)',
                touchAction: 'none',
              }}
              onPointerDown={startBmiDrag}
            >
              {(() => {
                const hM = state.profile.heightCm / 100;
                const w = bmiDragKg;
                const b = calcBMI(w, state.profile.heightCm);
                const cat = b !== null ? bmiCategory(b) : '—';
                const bmiMin = 14;
                const bmiMax = 46;
                const minW = bmiMin * hM * hM;
                const maxW = bmiMax * hM * hM;
                const span = maxW - minW;
                const cx = Math.min(100, Math.max(0, ((w - minW) / span) * 100));
                const labelCx = Math.min(92, Math.max(8, cx));

                // Band boundary percentages across the [14, 46] BMI span
                const p = (bmi: number) => ((bmi - bmiMin) / (bmiMax - bmiMin)) * 100;
                const trackGradient = `linear-gradient(to right,
                  var(--blue) 0% ${p(18.5)}%,
                  var(--green) ${p(18.5)}% ${p(24.9)}%,
                  var(--orange) ${p(24.9)}% ${p(29.9)}%,
                  var(--red) ${p(29.9)}% ${p(34.9)}%,
                  var(--red) ${p(34.9)}% ${p(39.9)}%,
                  var(--red) ${p(39.9)}% 100%
                )`;

                return (
                  <>
                    {/* Horizontal band track: Underweight → Obesity III */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 50,
                        height: 28,
                        borderRadius: 14,
                        background: trackGradient,
                        border: '1px solid var(--border)',
                      }}
                    />
                    {/* Movable progress label that follows the thumb left/right */}
                    <div
                      style={{
                        position: 'absolute',
                        left: `${labelCx}%`,
                        top: 10,
                        transform: 'translateX(-50%)',
                        background: 'rgba(255,255,255,0.92)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        padding: '4px 8px',
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--accent)',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                        zIndex: 5,
                        pointerEvents: 'none',
                      }}
                    >
                      {w.toFixed(1)} {state.weightUnit} · BMI {b?.toFixed(1) ?? '—'} · {cat}
                    </div>
                    {/* Horizontal band track: Underweight → Obesity III */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 34,
                        height: 40,
                        borderRadius: 20,
                        background: trackGradient,
                        border: '1px solid var(--border)',
                      }}
                    />
                    {/* Draggable thumb dot sitting on the track */}
                    <div
                      style={{
                        position: 'absolute',
                        left: `${cx}%`,
                        top: 54,
                        width: 18,
                        height: 18,
                        borderRadius: 50,
                        background: 'var(--accent)',
                        border: '2px solid white',
                        transform: 'translate(-50%, -50%)',
                        cursor: bmiDragging ? 'grabbing' : 'grab',
                        zIndex: 10,
                        boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
                        touchAction: 'none',
                        userSelect: 'none',
                      }}
                      onPointerDown={(e: React.PointerEvent) => {
                        e.preventDefault();
                        e.stopPropagation();
                        startBmiDrag(e);
                      }}
                    />
                  </>
                );
              })()}
            </div>

            <div
              className="row small muted"
              style={{ justifyContent: 'space-between', marginTop: 8, marginBottom: 2 }}
            >
              <span>
                {formatWeight(bmiDragKg, state.weightUnit)} → BMI{' '}
                <strong>{calcBMI(bmiDragKg, state.profile.heightCm)?.toFixed(1) ?? '—'}</strong> ·{' '}
                {bmiCategory(calcBMI(bmiDragKg, state.profile.heightCm) ?? 0)}
              </span>
              <span>
                {bmiDragKg - (latest?.weightKg ?? 0) > 0 ? '+' : ''}
                {(bmiDragKg - (latest?.weightKg ?? 0)).toFixed(1)} vs current
              </span>
            </div>
            <div className="row small muted" style={{ justifyContent: 'center', marginBottom: 6 }}>
              <span>
                Healthy range:{' '}
                <strong>
                  {toDisplayWeight(
                    18.5 * (state.profile.heightCm / 100) ** 2,
                    state.weightUnit
                  ).toFixed(0)}
                  –{' '}
                  {toDisplayWeight(
                    24.9 * (state.profile.heightCm / 100) ** 2,
                    state.weightUnit
                  ).toFixed(0)}{' '}
                  {state.weightUnit}
                </strong>{' '}
                (BMI 18.5–24.9)
              </span>
            </div>
          </div>
        )}

        {/* Weight Progress Graph — click Latest / 7-Day Avg / Weekly Change tiles to toggle */}
        {activeGraph === 'weight' && sortedWeights.length > 1 && (
          <div className="card col" style={{ gap: 10, marginTop: 12 }}>
            <div className="row between">
              <h2 style={{ margin: 0, fontSize: 15 }}>Weight Progress</h2>
              <button className="btn btn-sm" onClick={() => setActiveGraph(null)}>
                Close
              </button>
            </div>
            <div className="segmented" style={{ width: 250, marginBottom: 6 }}>
              {(['mid', 'fast', 'slow', 'none'] as const).map((k) => (
                <button
                  key={k}
                  className={paceChoice === k ? 'active' : ''}
                  onClick={() => setPaceChoice(k)}
                >
                  {k === 'none' ? 'Off' : k[0].toUpperCase() + k.slice(1) + ' pace'}
                </button>
              ))}
            </div>
            <div className="segmented" style={{ width: 220, marginBottom: 8 }}>
              {([0, 7, 30, 90] as const).map((r) => (
                <button
                  key={r}
                  className={weightRange === r ? 'active' : ''}
                  onClick={() => setWeightRange(r)}
                >
                  {r === 0 ? 'All' : `${r}d`}
                </button>
              ))}
            </div>
            <div
              style={{
                height: 230,
                width: '100%',
                borderRadius: 10,
                border: '1px solid var(--border)',
                overflow: 'hidden',
                position: 'relative',
                background: 'var(--surface)',
              }}
            >
              {(() => {
                let pts = sortedWeights;
                if (weightRange !== 0) {
                  const cutoff = Date.now() - weightRange * 86400_000;
                  pts = sortedWeights.filter((p) => new Date(p.date).getTime() >= cutoff);
                }
                const n = pts.length;
                if (n === 0) return <div className="small muted">No weights in this range.</div>;
                const kgVals = pts.map((p) => p.weightKg);
                const targetKg = state.profile.targetWeightKg;
                const minKg = Math.min(...kgVals, targetKg) - 1;
                const maxKg = Math.max(...kgVals) + 1;
                const kSpan = Math.max(maxKg - minKg, 1);

                const firstTs = new Date(pts[0].date).getTime();
                const lastTs = new Date(pts[n - 1].date).getTime();
                const spanDays = Math.max((lastTs - firstTs) / 86400_000, 1);
                const showEndTs = lastTs + 7 * 86400_000;
                const spanTs = Math.max(showEndTs - firstTs, 86400_000);
                const xForTs = (ts: number) => ((ts - firstTs) / spanTs) * 100;
                const yFor = (kg: number) => 160 - ((kg - minKg) / kSpan) * 140;

                // Y-axis weight grid lines + labels (5 evenly spaced ticks)
                const yTicks = 5;
                const yGrid = Array.from({ length: yTicks }, (_, i) => {
                  const kg = minKg + (i / (yTicks - 1)) * kSpan;
                  return kg;
                });

                // Pick a tick label format based on the overall time span (days → years)
                const firstYear = new Date(firstTs).getFullYear();
                const fmtTick = (ts: number) => {
                  const d = new Date(ts);
                  if (spanDays < 60)
                    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  if (spanDays < 730) {
                    return d.getFullYear() !== firstYear
                      ? d.toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  }
                  return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
                };

                // Evenly spaced time ticks across the span (not tied to point count)
                const tickCount = 6;
                const tickTss = Array.from(
                  { length: tickCount },
                  (_, i) => firstTs + (i / Math.max(tickCount - 1, 1)) * (lastTs - firstTs)
                );

                // Target pace zone: slow (min) to fast (max) weekly loss boundaries from start weight
                const minPace = state.profile.paceMinKgPerWeek;
                const maxPace = state.profile.paceMaxKgPerWeek;
                const midPace = (minPace + maxPace) / 2;
                const pacePerDay = (pw: number) => pw / 7;
                const paceStartKg = pts[0].weightKg;
                const paceLineAt = (ts: number, pw: number) => {
                  const days = Math.max(0, (ts - firstTs) / 86400_000);
                  return Math.max(targetKg, paceStartKg - pacePerDay(pw) * days);
                };

                // Build slow→fast pace zone polygon (slow line up to end, fast line back to start)
                const zoneEndTs = Math.min(
                  firstTs + ((paceStartKg - targetKg) / pacePerDay(maxPace)) * 86400_000,
                  showEndTs
                );
                const zonePts = [28, yFor(paceLineAt(firstTs, minPace))];
                for (let i = 0; i <= 6; i++) {
                  const ts = firstTs + (i / 6) * (zoneEndTs - firstTs);
                  zonePts.push(xForTs(ts), yFor(paceLineAt(ts, minPace)));
                }
                for (let i = 6; i >= 0; i--) {
                  const ts = firstTs + (i / 6) * (zoneEndTs - firstTs);
                  zonePts.push(xForTs(ts), yFor(paceLineAt(ts, maxPace)));
                }
                zonePts.push(28, yFor(paceLineAt(firstTs, maxPace)));

                const paceLine =
                  paceChoice !== 'none' && paceStartKg > targetKg ? (
                    <>
                      {/* Target pace zone band (slow → fast) */}
                      <polyline
                        points={zonePts.join(' ')}
                        fill="var(--green-soft)"
                        stroke="none"
                        opacity="0.35"
                      />
                      {/* Slow pace boundary */}
                      <line
                        x1={xForTs(firstTs)}
                        y1={yFor(paceLineAt(firstTs, minPace))}
                        x2={xForTs(zoneEndTs)}
                        y2={yFor(paceLineAt(zoneEndTs, minPace))}
                        stroke="var(--green)"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                        opacity="0.6"
                      />
                      {/* Fast pace boundary */}
                      <line
                        x1={xForTs(firstTs)}
                        y1={yFor(paceLineAt(firstTs, maxPace))}
                        x2={xForTs(zoneEndTs)}
                        y2={yFor(paceLineAt(zoneEndTs, maxPace))}
                        stroke="var(--green)"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                        opacity="0.6"
                      />
                      {/* Mid pace line (selected speed) */}
                      <line
                        x1={xForTs(firstTs)}
                        y1={yFor(paceLineAt(firstTs, midPace))}
                        x2={xForTs(zoneEndTs)}
                        y2={yFor(paceLineAt(zoneEndTs, midPace))}
                        stroke="var(--green)"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                      />
                      <text
                        x={xForTs(zoneEndTs) - 2}
                        y={Math.max(18, yFor(paceLineAt(zoneEndTs, midPace)) - 4)}
                        textAnchor="end"
                        fill="var(--green)"
                        fontSize="8"
                        fontWeight={700}
                      >
                        Target pace
                      </text>
                    </>
                  ) : null;

                const dailyPath = pts
                  .map(
                    (p) =>
                      `${xForTs(new Date(p.date).getTime()).toFixed(1)},${yFor(p.weightKg).toFixed(1)}`
                  )
                  .join(' ');

                // Filled area under the actual weight line down to minKg baseline
                const areaPts = [`28,160`, ...dailyPath.split(' '), `100,160`];

                return (
                  <div style={{ padding: 12 }}>
                    <svg
                      width="100%"
                      height="200"
                      viewBox="0 0 100 200"
                      style={{ display: 'block' }}
                    >
                      <defs>
                        <linearGradient id="weightGrad" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal grid lines (full width, subtle) */}
                      {yGrid.map((kg, i) => (
                        <g key={i}>
                          <line
                            x1={28}
                            x2={100}
                            y1={yFor(kg)}
                            y2={yFor(kg)}
                            stroke="var(--border)"
                            strokeWidth={1}
                            opacity="0.35"
                          />
                          <text
                            x={24}
                            y={yFor(kg) + 3}
                            textAnchor="end"
                            fill="var(--muted)"
                            fontSize={8}
                          >
                            {toDisplayWeight(kg, state.weightUnit).toFixed(0)}
                          </text>
                        </g>
                      ))}

                      {/* Target pace zone + lines */}
                      {paceLine}

                      {/* Filled area under actual weight line */}
                      <polyline points={areaPts.join(' ')} fill="url(#weightGrad)" stroke="none" />

                      {/* Actual weight line */}
                      <polyline
                        points={dailyPath}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Weight points */}
                      {pts.map((p, i) => {
                        const cx = xForTs(new Date(p.date).getTime());
                        const cy = yFor(p.weightKg);
                        const isHovered = hoveredWeightIdx === i;
                        const ts = new Date(p.date).getTime();
                        const paceW =
                          paceChoice !== 'none' && paceStartKg > targetKg
                            ? paceLineAt(
                                ts,
                                paceChoice === 'fast'
                                  ? maxPace
                                  : paceChoice === 'slow'
                                    ? minPace
                                    : midPace
                              )
                            : null;
                        const onMove = (e: React.MouseEvent) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredWeightIdx(i);
                          setWeightTooltip({
                            x: rect.left + 8,
                            y: rect.top - 42,
                            html: (
                              <div key={p.id}>
                                <div
                                  style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 2 }}
                                >
                                  {fmtTick(ts)}
                                </div>
                                <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                                  <span
                                    style={{
                                      color: 'var(--accent)',
                                      fontWeight: 800,
                                      fontSize: 13,
                                    }}
                                  >
                                    {toDisplayWeight(p.weightKg, state.weightUnit).toFixed(1)}{' '}
                                    {state.weightUnit}
                                  </span>
                                  <span style={{ color: 'var(--muted)', fontSize: 10 }}>
                                    Actual
                                  </span>
                                  {paceW !== null && (
                                    <>
                                      <span
                                        style={{
                                          color: 'var(--green)',
                                          fontWeight: 800,
                                          fontSize: 13,
                                        }}
                                      >
                                        {toDisplayWeight(paceW, state.weightUnit).toFixed(1)}{' '}
                                        {state.weightUnit}
                                      </span>
                                      <span style={{ color: 'var(--muted)', fontSize: 10 }}>
                                        Pace
                                      </span>
                                    </>
                                  )}
                                </div>
                                {paceW !== null && (
                                  <div
                                    style={{
                                      fontSize: 10,
                                      color: p.weightKg <= paceW ? 'var(--green)' : 'var(--orange)',
                                      marginTop: 2,
                                    }}
                                  >
                                    {p.weightKg <= paceW
                                      ? 'On or ahead of pace'
                                      : 'Behind pace by ' +
                                        toDisplayWeight(
                                          p.weightKg - paceW,
                                          state.weightUnit
                                        ).toFixed(1) +
                                        ' ' +
                                        state.weightUnit}
                                  </div>
                                )}
                              </div>
                            ),
                          });
                        };
                        return (
                          <g
                            key={p.id}
                            onMouseOut={() => {
                              setHoveredWeightIdx(null);
                              setWeightTooltip(null);
                            }}
                          >
                            <circle
                              cx={cx}
                              cy={cy}
                              r={isHovered ? 5 : 3.5}
                              fill="var(--accent)"
                              stroke="white"
                              strokeWidth={2}
                              cursor="pointer"
                              onMouseMove={onMove}
                            />
                          </g>
                        );
                      })}

                      {/* Highlight current (last) point */}
                      <circle
                        cx={xForTs(new Date(pts[n - 1].date).getTime())}
                        cy={yFor(pts[n - 1].weightKg)}
                        r={5.5}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        opacity="0.9"
                      />
                      <circle
                        cx={xForTs(new Date(pts[n - 1].date).getTime())}
                        cy={yFor(pts[n - 1].weightKg)}
                        r={2}
                        fill="var(--accent)"
                      />

                      <text
                        x={100}
                        y={Math.min(188, Math.max(14, yFor(pts[n - 1].weightKg) - 10))}
                        textAnchor="end"
                        fontSize="9"
                        fill="var(--accent)"
                        fontWeight={800}
                      >
                        {toDisplayWeight(pts[n - 1].weightKg, state.weightUnit).toFixed(1)}
                      </text>
                      <text x={100} y={22} textAnchor="end" fill="var(--muted)" fontSize={8}>
                        {toDisplayWeight(maxKg, state.weightUnit).toFixed(0)}
                      </text>
                      <text x={100} y={188} textAnchor="end" fill="var(--muted)" fontSize={8}>
                        {toDisplayWeight(minKg, state.weightUnit).toFixed(0)}
                      </text>
                    </svg>

                    {/* HTML tooltip (positioned fixed so it's never clipped by the graph container) */}
                    {weightTooltip && (
                      <div
                        style={{
                          position: 'fixed',
                          left: weightTooltip.x,
                          top: weightTooltip.y,
                          zIndex: 50,
                          pointerEvents: 'none',
                        }}
                      >
                        <div
                          style={{
                            padding: '6px 10px',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 10,
                            fontSize: 12,
                            color: 'var(--text)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            minWidth: '140px',
                          }}
                        >
                          {weightTooltip.html}
                        </div>
                      </div>
                    )}

                    <div
                      className="row small muted"
                      style={{ justifyContent: 'space-between', marginTop: 7, textAlign: 'center' }}
                    >
                      {tickTss.map((ts, i) => (
                        <span key={i} style={{ flex: 1, fontSize: 9, textAlign: 'center' }}>
                          {fmtTick(ts)}
                        </span>
                      ))}
                    </div>

                    <div
                      className="row small muted"
                      style={{ justifyContent: 'space-between', marginTop: 8, gap: 10 }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            display: 'inline-block',
                            width: 10,
                            height: 3,
                            background: 'var(--accent)',
                          }}
                        />
                        Actual weight
                      </span>
                      {paceChoice !== 'none' && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              display: 'inline-block',
                              width: 12,
                              height: 0,
                              borderTop: '3px dashed var(--green)',
                            }}
                          />
                          {paceChoice[0].toUpperCase() + paceChoice.slice(1)} pace zone
                        </span>
                      )}
                      <span>
                        Weekly change:{' '}
                        <strong
                          style={{
                            color:
                              weeklyDelta !== null
                                ? weeklyDelta <= 0
                                  ? 'var(--green)'
                                  : 'var(--red)'
                                : undefined,
                          }}
                        >
                          {weeklyDelta !== null
                            ? `${weeklyDelta >= 0 ? '+' : ''}${toDisplayWeight(weeklyDelta, state.weightUnit).toFixed(2)} ${state.weightUnit}`
                            : '—'}
                        </strong>
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Target Pace Weight Check */}
        {(() => {
          const startTs = new Date(`${state.profile.startDate}T12:00:00`).getTime();
          const selTs = new Date(`${todayKey}T12:00:00`).getTime();
          const daysElapsed = Number.isFinite(startTs)
            ? Math.max(0, (selTs - startTs) / 86400_000)
            : 0;
          const minPace = state.profile.paceMinKgPerWeek;
          const maxPace = state.profile.paceMaxKgPerWeek;
          const midPace = (minPace + maxPace) / 2;
          const target = state.profile.targetWeightKg;

          const paceMidKg = Math.max(target, startKg - (midPace / 7) * daysElapsed);
          const paceSlowKg = Math.max(target, startKg - (minPace / 7) * daysElapsed);
          const paceFastKg = Math.max(target, startKg - (maxPace / 7) * daysElapsed);
          const compareKg = rolling7 ?? currentWeightKg;
          const diffKg = compareKg - paceMidKg; // negative = ahead of midpoint pace

          const isAhead = compareKg <= paceFastKg + 0.1;
          const isOnPace = compareKg <= paceSlowKg + 0.25;
          const statusLabel = isAhead
            ? 'Ahead of Pace ✓'
            : isOnPace
              ? 'On Target Pace ✓'
              : 'Slightly Behind';
          const statusColor = isOnPace ? 'var(--green)' : 'var(--orange)';
          const statusBg = isOnPace ? 'var(--green-soft)' : 'var(--orange-soft)';
          const nextWeekTargetKg = Math.max(target, currentWeightKg - midPace);

          return (
            <div className={`pace-card ${isOnPace ? 'on-pace' : 'behind'}`}>
              <div className="row between" style={{ gap: 8, alignItems: 'flex-start' }}>
                <div className="col" style={{ gap: 2 }}>
                  <span className="tile-label">Target Pace Weight Today</span>
                  <div className="row" style={{ gap: 6, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
                      {formatWeight(paceMidKg, state.weightUnit)}
                    </strong>
                    <span className="small muted" style={{ fontSize: 12 }}>
                      zone {toDisplayWeight(paceFastKg, state.weightUnit).toFixed(1)}–
                      {toDisplayWeight(paceSlowKg, state.weightUnit).toFixed(1)} {state.weightUnit}
                    </span>
                  </div>
                </div>
                <span className="pill" style={{ background: statusBg, color: statusColor }}>
                  {statusLabel}
                </span>
              </div>
              <div className="pace-card-meta">
                <span>
                  {diffKg <= 0
                    ? `${toDisplayWeight(Math.abs(diffKg), state.weightUnit).toFixed(2)} ${state.weightUnit} ahead of ${midPace.toFixed(2)} kg/wk pace`
                    : `${toDisplayWeight(diffKg, state.weightUnit).toFixed(2)} ${state.weightUnit} above ${midPace.toFixed(2)} kg/wk pace`}
                </span>
                <span>
                  Next 7d goal:{' '}
                  <strong style={{ color: 'var(--text)' }}>
                    {formatWeight(nextWeekTargetKg, state.weightUnit)}
                  </strong>
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Next Up */}
      {nextUp && (
        <div className="card row between">
          <div className="row" style={{ minWidth: 0 }}>
            <Bell size={20} color="var(--accent)" style={{ flexShrink: 0 }} />
            <div className="col" style={{ gap: 2, minWidth: 0 }}>
              <span className="small muted">
                {nextUp.startMinutes <= nowMinutes
                  ? 'Happening now'
                  : `Up next · ${formatMinutes(nextUp.startMinutes)}–${formatMinutes(nextUp.endMinutes)}`}
              </span>
              <strong style={{ fontSize: 14 }}>{nextUp.title}</strong>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setHabit(nextUp, 'done')}>
            Done
          </button>
        </div>
      )}

      {/* Daily Checklist */}
      <div className="card">
        <div className="row between" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>Daily Checklist</h2>
          <div className="segmented" style={{ width: 175 }}>
            {(['all', 'pending', 'done'] as const).map((f) => (
              <button
                key={f}
                className={checklistFilter === f ? 'active' : ''}
                style={{ padding: '4px 6px', fontSize: 11.5 }}
                onClick={() => setChecklistFilter(f)}
              >
                {f === 'all'
                  ? 'All'
                  : f === 'pending'
                    ? `Left (${pendingCount})`
                    : `Done (${doneCount})`}
              </button>
            ))}
          </div>
        </div>
        {(pendingAll.length > 0 || bulkUndo) && (
          <div className="col" style={{ gap: 8, marginBottom: 10 }}>
            {pendingAll.length > 0 && (
              <div className="row" style={{ gap: 8 }}>
                {isToday && (
                  <button
                    className="btn btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                    disabled={pendingUntilNow.length === 0}
                    onClick={() =>
                      markBlocksDone(
                        pendingUntilNow,
                        `Marked ${pendingUntilNow.length} item${pendingUntilNow.length === 1 ? '' : 's'} done up to ${formatMinutes(nowMinutes)}`
                      )
                    }
                  >
                    <Clock size={14} />
                    Done until {formatMinutes(nowMinutes)} ({pendingUntilNow.length})
                  </button>
                )}
                <button
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() =>
                    markBlocksDone(
                      pendingAll,
                      `Marked all ${pendingAll.length} remaining item${pendingAll.length === 1 ? '' : 's'} done`
                    )
                  }
                >
                  <CheckCheck size={14} />
                  All Done ({pendingAll.length})
                </button>
              </div>
            )}
            {bulkUndo && (
              <div
                className="row between small"
                style={{
                  padding: '7px 10px',
                  borderRadius: 10,
                  background: 'var(--green-soft)',
                  border: '1px solid var(--border)',
                }}
              >
                <span style={{ color: 'var(--green)', fontWeight: 600 }}>✓ {bulkUndo.label}</span>
                <button
                  className="btn btn-sm"
                  style={{ padding: '4px 9px', fontSize: 11.5 }}
                  onClick={undoBulkMark}
                >
                  <RotateCcw size={12} /> Undo
                </button>
              </div>
            )}
          </div>
        )}
        {visibleBlocks.length === 0 && (
          <div className="muted" style={{ padding: '8px 0' }}>
            {checklistFilter === 'pending'
              ? 'Everything is complete for today!'
              : 'No matching items.'}
          </div>
        )}
        {visibleBlocks.map((block) => {
          const status = getHabitStatus(state, block.id, todayKey);
          const st = habitStreaks(state, block);
          const open = expandedId === block.id;
          const pendingUpToBlock = pendingAll.filter((b) => b.startMinutes <= block.startMinutes);
          return (
            <div key={block.id} className="habit-item">
              <div className="row between" style={{ gap: 8 }}>
                <div className="row" style={{ flex: 1, minWidth: 0, gap: 8 }}>
                  <button
                    className="btn-ghost"
                    aria-label="Toggle done"
                    onClick={() => setHabit(block, status === 'done' ? 'pending' : 'done')}
                  >
                    {status === 'done' ? (
                      <CheckCircle2 size={22} color="var(--green)" />
                    ) : status === 'skipped' ? (
                      <MinusCircle size={22} color="var(--orange)" />
                    ) : (
                      <Circle size={22} color="var(--muted)" />
                    )}
                  </button>
                  {renderHabitIcon(block.kind)}
                  <div
                    className="col"
                    style={{ gap: 2, flex: 1, minWidth: 0, cursor: 'pointer' }}
                    onClick={() => setExpandedId(open ? null : block.id)}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        textDecoration: status === 'done' ? 'line-through' : 'none',
                        color: status === 'skipped' ? 'var(--muted)' : 'var(--text)',
                      }}
                    >
                      {block.title}
                    </div>
                    <div className="row small muted" style={{ gap: 8 }}>
                      <span>
                        {block.isGuardrail
                          ? 'All-day guardrail'
                          : `${formatMinutes(block.startMinutes)}–${formatMinutes(block.endMinutes)}`}
                      </span>
                      {st.current > 0 && (
                        <span style={{ color: 'var(--orange)', fontWeight: 600 }}>
                          🔥 {st.current}d
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="row" style={{ gap: 4 }}>
                  {status !== 'skipped' ? (
                    <button
                      className="btn btn-sm"
                      title="Skip"
                      onClick={() => setHabit(block, 'skipped')}
                    >
                      Skip
                    </button>
                  ) : (
                    <button
                      className="btn btn-sm"
                      title="Reset to Pending"
                      onClick={() => setHabit(block, 'pending')}
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                  <button
                    className="btn-ghost"
                    aria-label="Details"
                    onClick={() => setExpandedId(open ? null : block.id)}
                  >
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>
              {open && (
                <div style={{ paddingLeft: 34, paddingTop: 8 }}>
                  {pendingUpToBlock.length >= 2 && (
                    <div style={{ marginBottom: 8 }}>
                      <button
                        className="btn btn-sm"
                        style={{ fontSize: 11.5, padding: '5px 10px' }}
                        onClick={() =>
                          markBlocksDone(
                            pendingUpToBlock,
                            `Marked ${pendingUpToBlock.length} items done up to ${formatMinutes(block.startMinutes)}`
                          )
                        }
                      >
                        <CheckCheck size={13} />
                        Done up to {formatMinutes(block.startMinutes)} ({pendingUpToBlock.length})
                      </button>
                    </div>
                  )}
                  {block.kind === 'strength' || block.kind === 'recovery' ? (
                    (() => {
                      const ids =
                        block.kind === 'strength' ? state.strengthPlan : state.recoveryPlan;
                      const list = ids
                        .map((id) => EXERCISES.find((e) => e.id === id))
                        .filter((e): e is Exercise => Boolean(e));
                      return (
                        <div className="col" style={{ gap: 8 }}>
                          {/* Gym / Home & Equipment Selector */}
                          <div className="gear-panel">
                            <div className="row between" style={{ gap: 8 }}>
                              <div className="segmented" style={{ flex: 1 }}>
                                <button
                                  className={state.workoutLocation === 'gym' ? 'active' : ''}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    switchLocation('gym');
                                  }}
                                >
                                  <span
                                    className="row"
                                    style={{ justifyContent: 'center', gap: 5 }}
                                  >
                                    <Building2 size={14} /> Gym
                                  </span>
                                </button>
                                <button
                                  className={state.workoutLocation === 'home' ? 'active' : ''}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    switchLocation('home');
                                  }}
                                >
                                  <span
                                    className="row"
                                    style={{ justifyContent: 'center', gap: 5 }}
                                  >
                                    <Home size={14} /> Home
                                  </span>
                                </button>
                              </div>
                              <button
                                className="btn btn-sm"
                                style={{ padding: '7px 11px' }}
                                title="Shuffle workout for selected gear"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  shuffleTodayPlan(
                                    block.kind === 'strength' ? 'strength' : 'recovery'
                                  );
                                }}
                              >
                                <Shuffle size={13} /> Shuffle
                              </button>
                            </div>
                            <div
                              className="row between"
                              style={{
                                fontSize: 11,
                                color: 'var(--muted)',
                                fontWeight: 700,
                                letterSpacing: '0.04em',
                              }}
                            >
                              <span>EQUIPMENT I HAVE</span>
                              <span>{ownedSet.size} selected</span>
                            </div>
                            <div className="gear-grid">
                              {EQUIPMENT_META.filter(
                                (m) => state.workoutLocation === 'gym' || m.id !== 'machines'
                              ).map((item) => {
                                const active = ownedSet.has(item.id);
                                return (
                                  <button
                                    key={item.id}
                                    className={`gear-chip ${active ? 'active' : ''}`}
                                    disabled={item.id === 'bodyweight'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleGear(item.id);
                                    }}
                                  >
                                    <span className="gear-chip-dot">{active ? '✓' : ''}</span>
                                    <span
                                      style={{
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                      }}
                                    >
                                      {item.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {block.kind === 'strength' && (
                            <div
                              className="small"
                              style={{
                                background: 'var(--surface-2)',
                                border: '1px solid var(--border)',
                                borderRadius: 10,
                                padding: '8px 10px',
                              }}
                            >
                              <strong style={{ color: 'var(--accent)' }}>Warm-Up (4 min):</strong>{' '}
                              <span className="muted">
                                10 BW squats · 10 hip hinges · 10 arm circles · 1 light goblet set @
                                6–8 kg
                              </span>
                            </div>
                          )}
                          {(() => {
                            const dayType: 'strength' | 'recovery' =
                              block.kind === 'strength' ? 'strength' : 'recovery';
                            const sessionId = `today-wo-${todayKey}-${dayType}`;
                            const priorWorkouts = state.workouts.filter((w) => w.id !== sessionId);
                            return (
                              <>
                                {list.map((ex, idx) => {
                                  const target = prescribeExercise(ex, priorWorkouts);
                                  const ov = workoutOverrides[ex.id];
                                  const isAdjOpen = adjustingExId === ex.id;
                                  const isSkipped = Boolean(ov?.skipped);
                                  const shownReps = ov?.reps ?? target.reps;
                                  const shownLoad = ov?.loadKg ?? target.loadKg;
                                  const shownMin = ov?.minutes ?? target.minutes;
                                  const wasAdjusted = Boolean(
                                    ov &&
                                    (ov.skipped ||
                                      ov.reps !== undefined ||
                                      ov.loadKg !== undefined ||
                                      ov.minutes !== undefined)
                                  );

                                  return (
                                    <div
                                      key={ex.id}
                                      className="col"
                                      style={{
                                        gap: 5,
                                        background: 'var(--surface-2)',
                                        border: isSkipped
                                          ? '1px solid var(--orange)'
                                          : wasAdjusted
                                            ? '1px solid var(--accent)'
                                            : '1px solid var(--border)',
                                        borderRadius: 10,
                                        padding: '9px 10px',
                                        opacity: isSkipped ? 0.72 : 1,
                                      }}
                                    >
                                      <div className="row between" style={{ gap: 6 }}>
                                        <strong style={{ fontSize: 13 }}>
                                          {idx + 1}. {ex.name}
                                        </strong>
                                        <div className="row" style={{ gap: 5, flexShrink: 0 }}>
                                          <button
                                            className="btn btn-sm"
                                            style={{ padding: '3px 7px', fontSize: 11 }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setAdjustingExId(isAdjOpen ? null : ex.id);
                                            }}
                                          >
                                            {isAdjOpen
                                              ? 'Close'
                                              : wasAdjusted
                                                ? 'Edited'
                                                : 'Adjust'}
                                          </button>
                                          <a
                                            href={exerciseVideoURL(ex)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-sm"
                                            style={{
                                              textDecoration: 'none',
                                              padding: '3px 7px',
                                              fontSize: 11,
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <Video size={12} /> Video
                                          </a>
                                        </div>
                                      </div>

                                      <div
                                        className="row between small"
                                        style={{ gap: 6, flexWrap: 'wrap' }}
                                      >
                                        <span
                                          style={{
                                            color: isSkipped ? 'var(--orange)' : 'var(--accent)',
                                            fontWeight: 700,
                                          }}
                                        >
                                          {isSkipped
                                            ? 'Skipped today'
                                            : ex.defaultMinutes > 0
                                              ? `Target: ${shownMin} min · ${ex.tempo}`
                                              : `Target: ${target.sets} × ${shownReps} reps @ ${
                                                  shownLoad > 0
                                                    ? `${shownLoad} kg (${Math.round(shownLoad * 2.2)} lb)`
                                                    : 'Bodyweight'
                                                }`}
                                        </span>
                                        <span
                                          style={{
                                            fontSize: 11,
                                            color: wasAdjusted ? 'var(--orange)' : 'var(--green)',
                                            fontWeight: 600,
                                          }}
                                        >
                                          {isSkipped
                                            ? 'Skipped'
                                            : wasAdjusted
                                              ? 'Adjusted'
                                              : 'Hit Target ✓'}
                                        </span>
                                      </div>

                                      <div className="small muted" style={{ fontSize: 11.5 }}>
                                        {target.note}
                                        {ex.defaultMinutes === 0 && ` · Rest ${ex.restSeconds}s`}
                                      </div>

                                      {isAdjOpen && (
                                        <div
                                          className="col"
                                          style={{
                                            gap: 6,
                                            paddingTop: 6,
                                            borderTop: '1px solid var(--border)',
                                          }}
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <span className="small muted" style={{ fontSize: 11.5 }}>
                                            Couldn&apos;t hit the target? Enter what you actually
                                            did:
                                          </span>
                                          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                                            {ex.defaultMinutes > 0 ? (
                                              <>
                                                <input
                                                  className="input"
                                                  type="number"
                                                  inputMode="numeric"
                                                  style={{
                                                    width: 82,
                                                    padding: '6px 8px',
                                                    fontSize: 12.5,
                                                  }}
                                                  value={shownMin}
                                                  onChange={(e) =>
                                                    setWorkoutOverrides((prev) => ({
                                                      ...prev,
                                                      [ex.id]: {
                                                        ...prev[ex.id],
                                                        minutes: Number(e.target.value) || 0,
                                                        skipped: false,
                                                      },
                                                    }))
                                                  }
                                                />
                                                <span className="small muted">min</span>
                                              </>
                                            ) : (
                                              <>
                                                <input
                                                  className="input"
                                                  type="number"
                                                  inputMode="numeric"
                                                  style={{
                                                    width: 68,
                                                    padding: '6px 8px',
                                                    fontSize: 12.5,
                                                  }}
                                                  value={shownReps}
                                                  onChange={(e) =>
                                                    setWorkoutOverrides((prev) => ({
                                                      ...prev,
                                                      [ex.id]: {
                                                        ...prev[ex.id],
                                                        reps: Number(e.target.value) || 0,
                                                        skipped: false,
                                                      },
                                                    }))
                                                  }
                                                />
                                                <span className="small muted">reps</span>
                                                <input
                                                  className="input"
                                                  type="number"
                                                  inputMode="decimal"
                                                  step="0.5"
                                                  style={{
                                                    width: 74,
                                                    padding: '6px 8px',
                                                    fontSize: 12.5,
                                                  }}
                                                  value={shownLoad}
                                                  onChange={(e) =>
                                                    setWorkoutOverrides((prev) => ({
                                                      ...prev,
                                                      [ex.id]: {
                                                        ...prev[ex.id],
                                                        loadKg: Number(e.target.value) || 0,
                                                        skipped: false,
                                                      },
                                                    }))
                                                  }
                                                />
                                                <span className="small muted">kg</span>
                                              </>
                                            )}
                                            <button
                                              className="btn btn-sm"
                                              style={{ padding: '5px 8px', fontSize: 11.5 }}
                                              onClick={() =>
                                                setWorkoutOverrides((prev) => ({
                                                  ...prev,
                                                  [ex.id]: { ...prev[ex.id], skipped: !isSkipped },
                                                }))
                                              }
                                            >
                                              {isSkipped ? 'Undo Skip' : 'Skip'}
                                            </button>
                                            {wasAdjusted && (
                                              <button
                                                className="btn btn-sm"
                                                style={{ padding: '5px 8px', fontSize: 11.5 }}
                                                onClick={() =>
                                                  setWorkoutOverrides((prev) => {
                                                    const copy = { ...prev };
                                                    delete copy[ex.id];
                                                    return copy;
                                                  })
                                                }
                                              >
                                                Reset
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}

                                <button
                                  className="btn btn-primary"
                                  style={{ width: '100%', marginTop: 2 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    completeWorkoutFromToday(block, workoutOverrides);
                                  }}
                                >
                                  <CheckCircle2 size={16} />
                                  {status === 'done'
                                    ? 'Update Workout Log & Close'
                                    : 'Mark Workout Done & Save to Log'}
                                </button>
                                <div className="small muted" style={{ fontSize: 11.5 }}>
                                  Hit all target numbers? Just tap Done above — no typing needed. It
                                  saves directly to your Workouts Log and auto-progresses next
                                  session.
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      );
                    })()
                  ) : block.kind === 'meal' ? (
                    (() => {
                      const lower = block.title.toLowerCase();
                      const isBreakfast = lower.includes('breakfast');
                      const isDinner = lower.includes('dinner');
                      const mealKind: MealType = isBreakfast
                        ? 'breakfast'
                        : isDinner
                          ? 'dinner'
                          : 'lunch';
                      const slotMeals = todayMeals.filter((m) => m.meal === mealKind);
                      const matchingRecipes = allRecipes
                        .filter((r) => r.mealType === mealKind)
                        .slice(0, 5);
                      const vegNote = isBreakfast
                        ? 'Palakura/tomato in eggs + cucumber slices & pudina pachadi'
                        : isDinner
                          ? 'Beerakaya / beans vepudu + cucumber salad'
                          : 'Palakura, bendakaya vepudu, dosakaya/cucumber perugu pachadi';
                      const carbNote = isBreakfast
                        ? '2 pesarattus, 2 ragi dosas, 2 idlis, or ½ cup oats upma'
                        : isDinner
                          ? '½ cup brown/sona masoori rice or charu/pappu only (keep dinner carbs light)'
                          : '½ cup cooked brown/sona masoori rice + ¾ cup palakura/tomato pappu';
                      const proteinNote = isBreakfast
                        ? '30–35 g: Guddu porutu (2 whole + 3 whites) or pesarattu + egg white ukkiri'
                        : isDinner
                          ? '40–45 g: 200 g Chepala Pulusu, Tawa Chepala Vepudu, Kodi Charu, or Guddu Pulusu'
                          : '45–50 g: 200 g Andhra Kodi Vepudu, Miriyala Kodi, or Karivepaku Chicken';
                      return (
                        <div className="col" style={{ gap: 8 }}>
                          {/* Quick Meal & Protein Logger */}
                          <div
                            className="col"
                            style={{
                              gap: 6,
                              background: 'var(--surface-2)',
                              border: '1px solid var(--border)',
                              borderRadius: 10,
                              padding: '8px 10px',
                            }}
                          >
                            <div className="row between small">
                              <strong style={{ color: 'var(--orange)' }}>Log What You Ate</strong>
                              <span className="muted">Updates Protein Bar</span>
                            </div>
                            {slotMeals.length > 0 && (
                              <div className="col" style={{ gap: 4 }}>
                                {slotMeals.map((m) => (
                                  <div
                                    key={m.id}
                                    className="row between small"
                                    style={{
                                      padding: '5px 8px',
                                      borderRadius: 8,
                                      background: 'var(--green-soft)',
                                    }}
                                  >
                                    <span style={{ fontWeight: 600 }}>
                                      {m.title} · {m.proteinG}g P · {m.kcal} kcal
                                    </span>
                                    <button
                                      className="btn-ghost"
                                      style={{ padding: 2 }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeMeal(m.id);
                                      }}
                                      aria-label="Remove logged meal"
                                    >
                                      <Trash2 size={13} color="var(--red)" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="row" style={{ flexWrap: 'wrap', gap: 5 }}>
                              {matchingRecipes.map((r) => (
                                <button
                                  key={r.id}
                                  className="chip"
                                  style={{ fontSize: 11, padding: '4px 8px' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    logMeal(mealKind, r.title, r.proteinG, 0, 0, 0, 0, 0, r.kcal, r.id, block.id);
                                  }}
                                >
                                  <Plus size={11} /> {r.title.split('(')[0].trim()} ({r.proteinG}g)
                                </button>
                              ))}
                            </div>
                            <div className="row" style={{ gap: 6 }}>
                              <input
                                className="input"
                                style={{ flex: 2, padding: '6px 8px', fontSize: 12 }}
                                placeholder="Custom meal"
                                value={customMealTitle}
                                onChange={(e) => setCustomMealTitle(e.target.value)}
                              />
                              <input
                                className="input"
                                type="number"
                                inputMode="numeric"
                                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                                placeholder="Prot g"
                                value={customMealProtein}
                                onChange={(e) => setCustomMealProtein(e.target.value)}
                              />
                              <input
                                className="input"
                                type="number"
                                inputMode="numeric"
                                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                                placeholder="Carb g"
                                value={customMealCarbs}
                                onChange={(e) => setCustomMealCarbs(e.target.value)}
                              />
                              <input
                                className="input"
                                type="number"
                                inputMode="numeric"
                                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                                placeholder="Fat g"
                                value={customMealFat}
                                onChange={(e) => setCustomMealFat(e.target.value)}
                              />
                              <input
                                className="input"
                                type="number"
                                inputMode="numeric"
                                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                                placeholder="kcal"
                                value={customMealKcal}
                                onChange={(e) => setCustomMealKcal(e.target.value)}
                              />
                              <button
                                className="btn btn-primary btn-sm"
                                style={{ padding: '6px 9px', fontSize: 11.5 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const p = Number(customMealProtein) || 0;
                                  const c = Number(customMealCarbs) || 0;
                                  const f = Number(customMealFat) || 0;
                                  const k = Number(customMealKcal) || 0;
                                  if (!customMealTitle.trim() && p === 0) return;
                                  logMeal(
                                    mealKind,
                                    customMealTitle.trim() || `Custom ${mealKind}`,
                                    p,
                                    c,
                                    f,
                                    0,
                                    0,
                                    0,
                                    k,
                                    undefined,
                                    block.id
                                  );
                                  setCustomMealTitle('');
                                  setCustomMealProtein('');
                                  setCustomMealCarbs('');
                                  setCustomMealFat('');
                                  setCustomMealKcal('');
                                }}
                              >
                                Add
                              </button>
                            </div>
                          </div>

                          <div
                            className="col"
                            style={{
                              gap: 6,
                              background: 'var(--surface-2)',
                              border: '1px solid var(--border)',
                              borderRadius: 10,
                              padding: '8px 10px',
                            }}
                          >
                            <div className="row between small">
                              <strong style={{ color: 'var(--accent)' }}>
                                Telugu {mealKind[0].toUpperCase() + mealKind.slice(1)} Plate
                              </strong>
                              <span className="muted">P 35% · C 40% · F 25%</span>
                            </div>
                            <PlateVisual compact meal={mealKind} />
                            <div className="small">
                              <strong style={{ color: 'var(--green)' }}>
                                ½ Plate (50%) Veggies:
                              </strong>{' '}
                              {vegNote}
                            </div>
                            <div className="small">
                              <strong style={{ color: 'var(--accent)' }}>
                                ⅓ Plate (30%) Protein:
                              </strong>{' '}
                              {proteinNote}
                            </div>
                            <div className="small">
                              <strong style={{ color: 'var(--orange)' }}>
                                ⅙ Plate (15%) Carbs:
                              </strong>{' '}
                              {carbNote}
                            </div>
                            <div className="small">
                              <strong style={{ color: 'var(--purple)' }}>Thumb (5%) Fats:</strong>{' '}
                              {isBreakfast
                                ? '1 tsp measured groundnut oil'
                                : '1–2 tsp measured groundnut / sesame oil'}
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : block.kind === 'water' ? (
                    (() => {
                      const waterML = state.drinks
                        .filter(
                          (d) =>
                            dateKeyFor(new Date(d.date), tz) === todayKey &&
                            (d.type === 'water' || d.type === 'electrolytes')
                        )
                        .reduce((s, d) => s + d.volumeML * d.count, 0);
                      return (
                        <div className="row between small muted">
                          <span>{block.details}</span>
                          <strong style={{ color: 'var(--blue)', whiteSpace: 'nowrap' }}>
                            {(waterML / 1000).toFixed(1)} / {(state.waterGoalML / 1000).toFixed(1)}{' '}
                            L
                          </strong>
                        </div>
                      );
                    })()
                  ) : block.kind === 'skincareAM' || block.kind === 'skincarePM' ? (
                    (() => {
                      const period: 'AM' | 'PM' = block.kind === 'skincareAM' ? 'AM' : 'PM';
                      const required = period === 'AM' ? SKINCARE_AM : SKINCARE_PM;
                      const steps =
                        period === 'AM'
                          ? [
                              {
                                name: SKINCARE_AM[0],
                                hint: 'Gentle cleanser · 30s lukewarm rinse, pat lightly damp',
                                wait: 'No wait (0–30 sec) · apply moisturizer while lightly damp',
                              },
                              {
                                name: SKINCARE_AM[1],
                                hint: 'Lightweight oil-free moisturizer',
                                wait: 'Wait 1–2 min to absorb before SPF',
                              },
                              {
                                name: SKINCARE_AM[2],
                                hint: 'Broad-spectrum SPF 30+ · 2 finger lengths',
                                wait: 'Apply ~15 min before going outdoors',
                              },
                              {
                                name: SKINCARE_AM_OPTIONAL,
                                hint: 'If used, apply after cleanse before moisturizer',
                                wait: 'Wait 30–60 sec until dry to the touch',
                              },
                            ]
                          : [
                              {
                                name: SKINCARE_PM[0],
                                hint: 'Wash off sunscreen, sweat & oil thoroughly, pat dry',
                                wait: 'Niacinamide: right away · Retinol: wait 1–2 min till dry',
                              },
                              {
                                name: SKINCARE_PM[1],
                                hint: 'Pea-sized retinoid or niacinamide',
                                wait: 'Wait 1–2 min to settle before moisturizer',
                              },
                              {
                                name: SKINCARE_PM[2],
                                hint: 'Barrier-repair night moisturizer to lock in hydration',
                                wait: 'Wait 1–2 min to absorb before bed',
                              },
                            ];
                      const skinKey = `${todayKey}|${period}`;
                      const doneSet = new Set(state.skincare[skinKey]?.completedSteps ?? []);
                      const reqDone = required.filter((r) => doneSet.has(r)).length;

                      const toggleStep = (stepName: string) => {
                        const nextSet = new Set(doneSet);
                        if (nextSet.has(stepName)) nextSet.delete(stepName);
                        else nextSet.add(stepName);
                        const complete = required.every((r) => nextSet.has(r));
                        updateState((prev) => ({
                          ...prev,
                          skincare: {
                            ...prev.skincare,
                            [skinKey]: { dateKey: todayKey, period, completedSteps: [...nextSet] },
                          },
                          habitLogs: {
                            ...prev.habitLogs,
                            [`${block.id}|${todayKey}`]: {
                              habitID: block.id,
                              dateKey: todayKey,
                              status: complete ? 'done' : 'pending',
                              updatedAt: new Date().toISOString(),
                            },
                          },
                        }));
                      };

                      return (
                        <div className="skin-card">
                          <div className="row between small">
                            <strong
                              style={{ color: period === 'AM' ? 'var(--orange)' : 'var(--purple)' }}
                            >
                              {period === 'AM' ? 'AM Protection Steps' : 'PM Repair Steps'}
                            </strong>
                            <span className="muted">
                              {reqDone}/{required.length} core done
                            </span>
                          </div>
                          {steps.map((s, idx) => {
                            const checked = doneSet.has(s.name);
                            return (
                              <button
                                key={s.name}
                                className={`skin-step ${checked ? 'done' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStep(s.name);
                                }}
                              >
                                {checked ? (
                                  <CheckCircle2
                                    size={18}
                                    color="var(--green)"
                                    style={{ flexShrink: 0 }}
                                  />
                                ) : (
                                  <Circle
                                    size={18}
                                    color="var(--muted)"
                                    style={{ flexShrink: 0 }}
                                  />
                                )}
                                <div className="col" style={{ gap: 2, minWidth: 0, flex: 1 }}>
                                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                                    {idx + 1}. {s.name}
                                  </span>
                                  <span className="small muted" style={{ fontSize: 11.5 }}>
                                    {s.hint}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 600,
                                      color: 'var(--accent)',
                                    }}
                                  >
                                    ⏱ {s.wait}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()
                  ) : block.kind === 'mindfulness' ? (
                    (() => {
                      const elapsed = medDuration - medLeft;
                      const breathPhase = ['Inhale (4s)', 'Hold (4s)', 'Exhale (4s)', 'Hold (4s)'][
                        Math.floor((elapsed % 16) / 4)
                      ];
                      const yogaSteps = [
                        {
                          name: 'Surya Namaskar (Sun Salutation)',
                          cue: '4–5 slow breath-paced rounds · ~5 min',
                        },
                        {
                          name: 'Cat-Cow + Child’s Pose',
                          cue: 'Decompress spine & shoulders · 2 min',
                        },
                        {
                          name: 'Cobra + Seated Spinal Twist',
                          cue: 'Open chest & release lower back · 2 min',
                        },
                        {
                          name: 'Box Breathing / Anulom Vilom',
                          cue: '4s in · 4s hold · 4s out · 4s hold · 5 min',
                        },
                      ];
                      return (
                        <div className="col" style={{ gap: 8 }}>
                          {/* Interactive Meditation & Breathing Timer */}
                          <div
                            className="col"
                            style={{
                              gap: 8,
                              background: 'var(--surface-2)',
                              border: '1px solid var(--border)',
                              borderRadius: 12,
                              padding: '10px 12px',
                            }}
                          >
                            <div className="row between">
                              <strong style={{ fontSize: 13.5, color: 'var(--accent)' }}>
                                Meditation &amp; Box Breathing Timer
                              </strong>
                              <span
                                style={{
                                  fontSize: 18,
                                  fontWeight: 800,
                                  fontVariantNumeric: 'tabular-nums',
                                  color: medLeft === 0 ? 'var(--green)' : 'var(--text)',
                                }}
                              >
                                {Math.floor(medLeft / 60)}:{String(medLeft % 60).padStart(2, '0')}
                              </span>
                            </div>
                            {medRunning && (
                              <div
                                className="small"
                                style={{
                                  textAlign: 'center',
                                  fontWeight: 700,
                                  padding: '6px 10px',
                                  borderRadius: 8,
                                  background: 'var(--accent-soft)',
                                  color: 'var(--accent)',
                                }}
                              >
                                {breathPhase}
                              </div>
                            )}
                            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                              {[120, 300, 600, 900].map((sec) => (
                                <button
                                  key={sec}
                                  className={`chip ${medDuration === sec ? 'active' : ''}`}
                                  style={{ padding: '4px 9px', fontSize: 11.5 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMedRunning(false);
                                    setMedDuration(sec);
                                    setMedLeft(sec);
                                  }}
                                >
                                  {sec / 60} min
                                </button>
                              ))}
                            </div>
                            <div className="row" style={{ gap: 6 }}>
                              <button
                                className="btn btn-primary btn-sm"
                                style={{ flex: 1, justifyContent: 'center' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (medLeft === 0) setMedLeft(medDuration);
                                  setMedRunning((r) => !r);
                                }}
                              >
                                {medRunning ? <Pause size={13} /> : <Play size={13} />}
                                {medRunning ? 'Pause' : medLeft === 0 ? 'Restart' : 'Start Timer'}
                              </button>
                              <button
                                className="btn btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setMedRunning(false);
                                  setHabit(block, 'done');
                                }}
                              >
                                Mark Done
                              </button>
                            </div>
                          </div>

                          {/* 15-Min Yoga + Mental Health Flow */}
                          <div
                            className="col"
                            style={{
                              gap: 6,
                              background: 'var(--surface-2)',
                              border: '1px solid var(--border)',
                              borderRadius: 12,
                              padding: '10px 12px',
                            }}
                          >
                            <div className="row between small">
                              <strong>15-Min Yoga &amp; Calm Flow</strong>
                              <a
                                href="https://www.youtube.com/results?search_query=10+minute+morning+yoga+surya+namaskar+beginners"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm"
                                style={{ textDecoration: 'none', padding: '3px 7px', fontSize: 11 }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Video size={12} /> Guided Video
                              </a>
                            </div>
                            {yogaSteps.map((y, idx) => (
                              <div key={y.name} className="small">
                                <strong>
                                  {idx + 1}. {y.name}
                                </strong>{' '}
                                <span className="muted">— {y.cue}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()
                  ) : block.kind === 'reading' ? (
                    (() => {
                      const loggedRead = state.readingLogs?.[todayKey];
                      return (
                        <div
                          className="col"
                          style={{
                            gap: 8,
                            background: 'var(--surface-2)',
                            border: '1px solid var(--border)',
                            borderRadius: 12,
                            padding: '10px 12px',
                          }}
                        >
                          <div className="row between small">
                            <strong style={{ color: 'var(--orange)' }}>
                              Bedtime Reading (Screen-Free)
                            </strong>
                            <span className="muted">
                              {loggedRead ? `Logged ${loggedRead.minutes} min` : 'Target 15–20 min'}
                            </span>
                          </div>
                          <input
                            className="input"
                            style={{ padding: '7px 10px', fontSize: 12.5 }}
                            placeholder="Current book (e.g. Atomic Habits, Psychology of Money)"
                            value={state.currentBook ?? ''}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateState((prev) => ({ ...prev, currentBook: e.target.value }))
                            }
                          />
                          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                            {[10, 15, 20, 30].map((mins) => (
                              <button
                                key={mins}
                                className={`chip ${loggedRead?.minutes === mins ? 'active' : ''}`}
                                style={{ padding: '5px 10px', fontSize: 12 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateState((prev) => ({
                                    ...prev,
                                    readingLogs: {
                                      ...(prev.readingLogs ?? {}),
                                      [todayKey]: {
                                        minutes: mins,
                                        book: prev.currentBook || 'Book',
                                      },
                                    },
                                    habitLogs: {
                                      ...prev.habitLogs,
                                      [`${block.id}|${todayKey}`]: {
                                        habitID: block.id,
                                        dateKey: todayKey,
                                        status: 'done',
                                        updatedAt: new Date().toISOString(),
                                      },
                                    },
                                  }));
                                }}
                              >
                                Read {mins} min
                              </button>
                            ))}
                          </div>
                          <div className="small muted">
                            Tip: Switch to a paper book or warm-light Kindle — reading 15 min before
                            sleep lowers heart rate and helps you fall asleep faster than phone
                            scrolling.
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="small muted" style={{ whiteSpace: 'pre-line' }}>
                      {block.details}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

