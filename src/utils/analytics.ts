import type {
  AppState,
  DrinkEntry,
  HabitBlock,
  HabitStatus,
  Sex,
  WeeklySnapshot,
  WeightEntry,
  WeightUnit,
} from '../types';
import { activeTimeZone, dateKeyFor, daysAgoDate } from '../data/seed';

export const LBS_PER_KG = 2.2046226218;

export function toDisplayWeight(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : kg * LBS_PER_KG;
}

export function fromDisplayWeight(val: number, unit: WeightUnit): number {
  return unit === 'kg' ? val : val / LBS_PER_KG;
}

export function formatWeight(kg: number, unit: WeightUnit, digits = 1): string {
  return `${toDisplayWeight(kg, unit).toFixed(digits)} ${unit}`;
}

export function formatMinutes(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function calcBMI(weightKg: number, heightCm: number): number | null {
  if (weightKg <= 0 || heightCm <= 0) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obesity I';
  if (bmi < 40) return 'Obesity II';
  return 'Obesity III';
}

export interface BMIMilestone {
  targetKg: number;
  targetCategory: string;
  currentCategory: string;
  kgToGo: number; // positive = lose this much; negative = gain this much
}

/** Next BMI milestone weight to reach the next healthier category (e.g. Obesity I → Overweight). */
export function bmiNextMilestone(weightKg: number, heightCm: number): BMIMilestone | null {
  const bmi = calcBMI(weightKg, heightCm);
  if (bmi === null) return null;
  const m = heightCm / 100;
  const currentCategory = bmiCategory(bmi);

  let threshold: number;
  let targetCategory: string;
  if (bmi >= 40) {
    threshold = 39.9;
    targetCategory = 'Obesity II';
  } else if (bmi >= 35) {
    threshold = 34.9;
    targetCategory = 'Obesity I';
  } else if (bmi >= 30) {
    threshold = 29.9;
    targetCategory = 'Overweight';
  } else if (bmi >= 25) {
    threshold = 24.9;
    targetCategory = 'Normal';
  } else if (bmi < 18.5) {
    threshold = 18.5;
    targetCategory = 'Normal';
  } else {
    return null; // already in healthy Normal range
  }

  const targetKg = threshold * m * m;
  return { targetKg, targetCategory, currentCategory, kgToGo: weightKg - targetKg };
}

export function healthyWeightRange(heightCm: number): [number, number] {
  const m = heightCm / 100;
  return [18.5 * m * m, 24.9 * m * m];
}

export function calcRMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calcCalorieTarget(tdee: number, rmr: number, deficit: number): number {
  return Math.max(tdee - deficit, rmr, 1200);
}

export function calcNavyBodyFat(
  sex: Sex,
  heightCm: number,
  neckCm: number,
  waistCm: number,
  hipsCm: number
): number | null {
  const h = heightCm / 2.54;
  const n = neckCm / 2.54;
  const w = waistCm / 2.54;
  const hip = hipsCm / 2.54;
  if (sex === 'male') {
    if (w - n <= 0 || h <= 0) return null;
    const v = 86.01 * Math.log10(w - n) - 70.041 * Math.log10(h) + 36.76;
    return Number.isFinite(v) ? Math.max(v, 2) : null;
  }
  if (w + hip - n <= 0 || h <= 0 || hip <= 0) return null;
  const v = 163.205 * Math.log10(w + hip - n) - 97.684 * Math.log10(h) - 78.387;
  return Number.isFinite(v) ? Math.max(v, 8) : null;
}

export interface WeightPoint {
  dateKey: string;
  ts: number;
  kg: number;
  rollingAvg: number;
}

export function weightSeries(entries: WeightEntry[], tz?: string): WeightPoint[] {
  const byDay = new Map<string, WeightEntry>();
  for (const e of entries) {
    const key = dateKeyFor(new Date(e.date), tz);
    const prev = byDay.get(key);
    if (!prev || new Date(e.date).getTime() >= new Date(prev.date).getTime()) {
      byDay.set(key, e);
    }
  }
  const sorted = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const result: WeightPoint[] = [];
  // Sliding-window rolling 7-day average in a single O(n) pass instead of O(n²) filtering per point.
  const window: number[] = [];
  let windowSum = 0;
  let windowStart = 0;
  for (let i = 0; i < sorted.length; i++) {
    const [key, entry] = sorted[i];
    const ts = new Date(`${key}T12:00:00`).getTime();
    const cutoff = ts - 6 * 86400_000;

    window.push(entry.weightKg);
    windowSum += entry.weightKg;

    while (windowStart < window.length) {
      const oldKey = sorted[windowStart][0];
      const oldTs = new Date(`${oldKey}T12:00:00`).getTime();
      if (oldTs < cutoff) {
        windowSum -= window[windowStart];
        windowStart++;
      } else {
        break;
      }
    }
    const count = window.length - windowStart;
    result.push({ dateKey: key, ts, kg: entry.weightKg, rollingAvg: windowSum / count });
  }
  return result;
}

export function weeklyWeightChange(entries: WeightEntry[]): number | null {
  const now = Date.now();
  const weekAgo = now - 7 * 86400_000;
  const twoWeeksAgo = now - 14 * 86400_000;
  const cur = entries.filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= weekAgo && t <= now;
  });
  const prev = entries.filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= twoWeeksAgo && t < weekAgo;
  });
  if (!cur.length || !prev.length) return null;
  const avgA = cur.reduce((s, e) => s + e.weightKg, 0) / cur.length;
  const avgB = prev.reduce((s, e) => s + e.weightKg, 0) / prev.length;
  return avgA - avgB;
}

export function isScheduledOn(block: HabitBlock, date: Date): boolean {
  if (!block.isActive) return false;
  if (!block.weekdays.length || block.weekdays.length === 7) return true;
  return block.weekdays.includes(date.getDay());
}

export function getHabitStatus(state: AppState, habitID: string, dateKey: string): HabitStatus {
  return state.habitLogs[`${habitID}|${dateKey}`]?.status ?? 'pending';
}

export function dayCompletion(state: AppState, date: Date): number {
  const tz = activeTimeZone(state.profile);
  const key = dateKeyFor(date, tz);
  const scheduled = state.habits.filter((h) => isScheduledOn(h, date));
  if (!scheduled.length) return 0;
  const done = scheduled.filter((h) => getHabitStatus(state, h.id, key) === 'done').length;
  return done / scheduled.length;
}

export function lastNDays(n: number): Date[] {
  const list: Date[] = [];
  for (let i = n - 1; i >= 0; i--) list.push(daysAgoDate(i));
  return list;
}

export function habitStreaks(
  state: AppState,
  block: HabitBlock
): { current: number; longest: number } {
  const tz = activeTimeZone(state.profile);
  const start = new Date(`${state.profile.startDate}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = dateKeyFor(today, tz);
  const statuses: { key: string; status: HabitStatus }[] = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    if (isScheduledOn(block, d)) {
      const key = dateKeyFor(d, tz);
      statuses.push({ key, status: getHabitStatus(state, block.id, key) });
    }
  }
  let run = 0;
  let longest = 0;
  for (const s of statuses) {
    if (s.status === 'done') {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let i = statuses.length - 1; i >= 0; i--) {
    const item = statuses[i];
    if (item.status === 'done') current++;
    else if (i === statuses.length - 1 && item.key === todayKey && item.status === 'pending')
      continue;
    else break;
  }
  return { current, longest };
}

export function overallStreaks(
  state: AppState,
  threshold = 0.8
): { current: number; longest: number } {
  const tz = activeTimeZone(state.profile);
  const start = new Date(`${state.profile.startDate}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = dateKeyFor(today, tz);
  const days: { key: string; ok: boolean }[] = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    days.push({ key: dateKeyFor(d, tz), ok: dayCompletion(state, new Date(d)) >= threshold });
  }
  let run = 0;
  let longest = 0;
  for (const d of days) {
    if (d.ok) {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].ok) current++;
    else if (i === days.length - 1 && days[i].key === todayKey) continue;
    else break;
  }
  return { current, longest };
}

export function alcoholFreeStreak(
  drinks: DrinkEntry[],
  startDate: string,
  tz?: string
): { current: number; longest: number } {
  const alcDays = new Set(
    drinks.filter((d) => d.isAlcohol && d.count > 0).map((d) => dateKeyFor(new Date(d.date), tz))
  );
  const start = new Date(`${startDate}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  let run = 0;
  let longest = 0;
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    if (alcDays.has(dateKeyFor(d, tz))) run = 0;
    else {
      run++;
      longest = Math.max(longest, run);
    }
  }
  return { current: run, longest };
}

export function skincareStreak(
  state: AppState,
  period: 'AM' | 'PM',
  required: string[]
): { current: number; longest: number } {
  const tz = activeTimeZone(state.profile);
  const start = new Date(`${state.profile.startDate}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = dateKeyFor(today, tz);
  const days: { key: string; ok: boolean }[] = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = dateKeyFor(d, tz);
    const done = new Set(state.skincare[`${key}|${period}`]?.completedSteps ?? []);
    days.push({ key, ok: required.every((s) => done.has(s)) });
  }
  let run = 0;
  let longest = 0;
  for (const d of days) {
    if (d.ok) {
      run++;
      longest = Math.max(longest, run);
    } else run = 0;
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].ok) current++;
    else if (i === days.length - 1 && days[i].key === todayKey) continue;
    else break;
  }
  return { current, longest };
}

/**
 * Automatically builds & updates Mon–Sun weekly snapshots from startDate through the current week
 * so every week is archived locally with zero manual saving.
 */
export function buildAutoWeeklySnapshots(state: AppState): WeeklySnapshot[] {
  const tz = activeTimeZone(state.profile);
  const now = new Date();
  const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const startRaw = new Date(`${state.profile.startDate}T12:00:00`);
  const validStart = Number.isNaN(startRaw.getTime())
    ? new Date(todayNoon.getTime() - 7 * 86400_000)
    : startRaw;

  // Align start & end to Monday of each week
  const toMonday = (d: Date) => {
    const offset = (d.getDay() + 6) % 7;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset, 12, 0, 0);
  };

  const firstMon = toMonday(validStart);
  const currentMon = toMonday(todayNoon);
  const maxWeeks = 26;
  const minMon = new Date(
    currentMon.getFullYear(),
    currentMon.getMonth(),
    currentMon.getDate() - (maxWeeks - 1) * 7,
    12,
    0,
    0
  );
  const iterStart = firstMon < minMon ? minMon : firstMon;

  const fmtShort = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const results: WeeklySnapshot[] = [];
  let prevAvgWeight: number | undefined;

  for (let mon = new Date(iterStart); mon <= currentMon; mon.setDate(mon.getDate() + 7)) {
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6, 12, 0, 0);
    const weekDates = Array.from(
      { length: 7 },
      (_, i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i, 12, 0, 0)
    );
    const elapsedDates = weekDates.filter((d) => d <= todayNoon);
    const dayCount = Math.max(elapsedDates.length, 1);
    const weekKeys = weekDates.map((d) => dateKeyFor(d, tz));
    const weekKeySet = new Set(weekKeys);
    const startKey = weekKeys[0];
    const endKey = weekKeys[6];

    const wkWeights = state.weights.filter((w) => weekKeySet.has(dateKeyFor(new Date(w.date), tz)));
    const avgWeightKg = wkWeights.length
      ? wkWeights.reduce((s, w) => s + w.weightKg, 0) / wkWeights.length
      : undefined;
    const weeklyDeltaKg =
      avgWeightKg !== undefined && prevAvgWeight !== undefined
        ? avgWeightKg - prevAvgWeight
        : undefined;
    if (avgWeightKg !== undefined) prevAvgWeight = avgWeightKg;

    const adherencePct = Math.round(
      (elapsedDates.reduce((s, d) => s + dayCompletion(state, d), 0) / dayCount) * 100
    );
    const wkWorkouts = state.workouts.filter((w) =>
      weekKeySet.has(dateKeyFor(new Date(w.date), tz))
    );
    const strengthWorkouts = wkWorkouts.filter((w) => w.dayType === 'strength').length;
    const wkDrinks = state.drinks.filter((d) => weekKeySet.has(dateKeyFor(new Date(d.date), tz)));
    const alcDays = new Set(
      wkDrinks.filter((d) => d.isAlcohol).map((d) => dateKeyFor(new Date(d.date), tz))
    );
    const avgWaterML = Math.round(
      wkDrinks
        .filter((d) => d.type === 'water' || d.type === 'electrolytes')
        .reduce((s, d) => s + d.volumeML * d.count, 0) / dayCount
    );
    const proteinDays = weekKeys
      .map((k) => (state.mealLogs?.[k] ?? []).reduce((s, m) => s + m.proteinG, 0))
      .filter((g) => g > 0);
    const avgProteinG = proteinDays.length
      ? Math.round(proteinDays.reduce((a, b) => a + b, 0) / proteinDays.length)
      : undefined;

    results.push({
      id: `auto-wk-${startKey}`,
      weekLabel: `${fmtShort(mon)} – ${fmtShort(sun)}, ${sun.getFullYear()}`,
      startDateKey: startKey,
      endDateKey: endKey,
      savedAt: now.toISOString(),
      avgWeightKg,
      weeklyDeltaKg,
      adherencePct,
      workouts: wkWorkouts.length,
      strengthWorkouts,
      alcoholFreeDays: Math.max(0, dayCount - alcDays.size),
      avgWaterML,
      avgProteinG,
    });
  }

  return results.reverse(); // Newest week first
}
