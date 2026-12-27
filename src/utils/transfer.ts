import type { AppState, WearableMetric, WeightEntry } from '../types';
import { createInitialState, dateKeyFor, defaultHabits } from '../data/seed';
import { LBS_PER_KG } from './analytics';

export const STORAGE_KEY = 'healthtrack_v1';
const LEGACY_STORAGE_KEY = 'ironglow_healthtrack_v1';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    let habits = parsed.habits && parsed.habits.length > 0 ? [...parsed.habits] : base.habits;
    let waterGoalML = parsed.waterGoalML ?? base.waterGoalML;

    // Automatic migration up to v4: 4L goal + 8 individual 500 mL water blocks (pre-workout at 06:45)
    if ((parsed.version ?? 1) < 4) {
      if (waterGoalML < 4000) waterGoalML = 4000;
      const oldWaterIds = new Set([
        'habit-water-am',
        'habit-water-mid',
        'habit-water-pm',
        'habit-water-eve',
      ]);
      habits = habits.filter((h) => !oldWaterIds.has(h.id));
      const newWaterBlocks = defaultHabits().filter((h) => h.kind === 'water');
      for (const wb of newWaterBlocks) {
        const idx = habits.findIndex((h) => h.id === wb.id);
        if (idx >= 0) {
          habits[idx] = {
            ...habits[idx],
            startMinutes: wb.startMinutes,
            endMinutes: wb.endMinutes,
            details: wb.details,
          };
        } else {
          habits.push(wb);
        }
      }
      habits.sort((a, b) => a.startMinutes - b.startMinutes);
    }

    // Automatic migration to v6: add Yoga & Meditation + Read a Book Before Sleep blocks
    if ((parsed.version ?? 1) < 6) {
      const wellnessBlocks = defaultHabits().filter(
        (h) => h.id === 'habit-yoga-meditation' || h.id === 'habit-reading'
      );
      for (const wb of wellnessBlocks) {
        if (!habits.some((h) => h.id === wb.id)) {
          habits.push(wb);
        }
      }
      habits.sort((a, b) => a.startMinutes - b.startMinutes);
    }

    const migrated: AppState = {
      ...base,
      ...parsed,
      version: 6,
      waterGoalML,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      habits,
      habitLogs: parsed.habitLogs ?? {},
      skincare: parsed.skincare ?? {},
      weights: parsed.weights ?? base.weights,
      drinks: parsed.drinks ?? [],
      workouts: parsed.workouts ?? [],
      workoutLocation: parsed.workoutLocation ?? base.workoutLocation,
      ownedEquipment: parsed.ownedEquipment?.length ? parsed.ownedEquipment : base.ownedEquipment,
      measurements: parsed.measurements ?? [],
      customRecipes: parsed.customRecipes ?? [],
      lockedExercises: parsed.lockedExercises ?? [],
      strengthPlan: parsed.strengthPlan?.length ? parsed.strengthPlan : base.strengthPlan,
      recoveryPlan: parsed.recoveryPlan?.length ? parsed.recoveryPlan : base.recoveryPlan,
      mealPlan: parsed.mealPlan ?? [],
      mealLogs: parsed.mealLogs ?? {},
      dailyCheckIns: parsed.dailyCheckIns ?? {},
      currentBook: parsed.currentBook ?? '',
      readingLogs: parsed.readingLogs ?? {},
      weeklySnapshots: parsed.weeklySnapshots ?? [],
      lastBackupAt: parsed.lastBackupAt,
      backupDismissedUntil: parsed.backupDismissedUntil,
      wearables: parsed.wearables ?? [],
    };
    if ((parsed.version ?? 1) < 6) saveState(migrated);
    return migrated;
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // Storage quota exceeded — surface to the caller so the UI can warn the user.
    return false;
  }
}

export function downloadFile(
  filename: string,
  content: string,
  mime = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvEscape(val: string | number | boolean): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCSV(headers: string[], rows: (string | number | boolean)[][]): string {
  return [headers.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join(
    '\n'
  );
}

export function exportJSONBackup(state: AppState): void {
  const today = dateKeyFor(new Date());
  downloadFile(
    `HealthTrack-Backup-${today}.json`,
    JSON.stringify(state, null, 2),
    'application/json'
  );
}

function icsEscape(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generates an RFC 5545 .ics calendar file for all active routine blocks with 5-minute-before iOS alerts.
 */
export function exportRoutineICS(state: AppState): void {
  const now = new Date();
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const fmtLocalTime = (mins: number) => `${pad2(Math.floor(mins / 60))}${pad2(mins % 60)}00`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HealthTrack//Daily Routine//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:HealthTrack Routine',
  ];

  const active = state.habits
    .filter((h) => h.isActive && h.notify && !h.isGuardrail)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  for (const h of active) {
    const startMins = Math.max(0, Math.min(23 * 60 + 55, h.startMinutes));
    const endMins = Math.max(startMins + 10, Math.min(23 * 60 + 59, h.endMinutes));
    const rrule =
      h.weekdays.length === 0
        ? 'RRULE:FREQ=DAILY'
        : `RRULE:FREQ=WEEKLY;BYDAY=${h.weekdays
            .map((w) => dayNames[w])
            .filter(Boolean)
            .join(',')}`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:healthtrack-${h.id}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${y}${m}${d}T${fmtLocalTime(startMins)}`,
      `DTEND:${y}${m}${d}T${fmtLocalTime(endMins)}`,
      rrule,
      `SUMMARY:${icsEscape(h.title)}`,
      `DESCRIPTION:${icsEscape(h.details)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(`In 5 min: ${h.title}`)}`,
      'TRIGGER:-PT5M',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  downloadFile('HealthTrack-Routine.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
}

export function exportCSVBundle(
  state: AppState,
  kind: 'weights' | 'habits' | 'drinks' | 'workouts' | 'measurements'
): void {
  const today = dateKeyFor(new Date());
  if (kind === 'weights') {
    const csv = toCSV(
      ['date', 'weight_kg', 'note', 'source'],
      [...state.weights]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((w) => [w.date, w.weightKg.toFixed(2), w.note, w.source])
    );
    downloadFile(`HealthTrack-Weights-${today}.csv`, csv, 'text/csv');
  } else if (kind === 'habits') {
    const map = new Map(state.habits.map((h) => [h.id, h.title]));
    const csv = toCSV(
      ['date', 'habit', 'status'],
      Object.values(state.habitLogs)
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
        .map((l) => [l.dateKey, map.get(l.habitID) ?? l.habitID, l.status])
    );
    downloadFile(`HealthTrack-Habits-${today}.csv`, csv, 'text/csv');
  } else if (kind === 'drinks') {
    const csv = toCSV(
      ['date', 'type', 'count', 'volume_ml', 'kcal_each', 'alcohol', 'note'],
      [...state.drinks]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((d) => [
          d.date,
          d.type,
          d.count,
          d.volumeML,
          d.kcal,
          d.isAlcohol ? 'yes' : 'no',
          d.note,
        ])
    );
    downloadFile(`HealthTrack-Drinks-${today}.csv`, csv, 'text/csv');
  } else if (kind === 'workouts') {
    const rows = [...state.workouts]
      .sort((a, b) => a.date.localeCompare(b.date))
      .flatMap((w) =>
        w.sets.map((s) => [
          w.date,
          w.dayType,
          s.exerciseName,
          s.setIndex + 1,
          s.reps,
          s.loadKg,
          s.durationMinutes,
          s.completed ? 'yes' : 'no',
        ])
      );
    downloadFile(
      `HealthTrack-Workouts-${today}.csv`,
      toCSV(
        ['date', 'day_type', 'exercise', 'set', 'reps', 'load_kg', 'minutes', 'completed'],
        rows
      ),
      'text/csv'
    );
  } else {
    const csv = toCSV(
      ['date', 'waist_cm', 'neck_cm', 'hips_cm', 'chest_cm', 'thigh_cm'],
      [...state.measurements]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((m) => [m.date, m.waistCm, m.neckCm, m.hipsCm, m.chestCm, m.thighCm])
    );
    downloadFile(`HealthTrack-Measurements-${today}.csv`, csv, 'text/csv');
  }
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  const src = text.replace(/\r\n/g, '\n');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field.trim());
      field = '';
    } else if (c === '\n' || c === '\r') {
      row.push(field.trim());
      field = '';
      if (!(row.length === 1 && row[0] === '')) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field || row.length) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows;
}

function parseFlexibleDate(raw: string): Date | null {
  const s = raw.trim();
  if (!s) return null;
  const iso = Date.parse(s);
  if (!Number.isNaN(iso)) return new Date(iso);
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (m) return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
  return null;
}

export function parseWeightCSV(
  text: string,
  existing: WeightEntry[],
  tz?: string
): { added: WeightEntry[]; message: string } {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('CSV appears empty.');
  const header = rows[0].map((h) => h.toLowerCase());
  const dateIdx = header.findIndex((h) => h.includes('date'));
  const weightIdx = header.findIndex((h) => h.includes('weight'));
  if (dateIdx < 0 || weightIdx < 0) throw new Error('Expected "date" and "weight" columns.');
  const isLbs = header[weightIdx].includes('lb');
  const seen = new Set(existing.map((w) => dateKeyFor(new Date(w.date), tz)));
  const added: WeightEntry[] = [];
  for (const r of rows.slice(1)) {
    if (r.length <= Math.max(dateIdx, weightIdx)) continue;
    const d = parseFlexibleDate(r[dateIdx]);
    const val = Number(r[weightIdx].replace(',', '.'));
    if (!d || !Number.isFinite(val) || val <= 0) continue;
    const kg = isLbs ? val / LBS_PER_KG : val;
    const key = dateKeyFor(d, tz);
    if (kg < 25 || kg > 350 || seen.has(key)) continue;
    seen.add(key);
    added.push({
      id: `csv-${key}-${Math.random().toString(36).slice(2, 6)}`,
      date: d.toISOString(),
      weightKg: kg,
      note: 'CSV import',
      source: 'csv',
    });
  }
  return { added, message: `Imported ${added.length} weight entries.` };
}

/**
 * Exports every CSV bundle (weights, habits, drinks, workouts, measurements)
 * in sequence so the user can grab a full local data dump in one action.
 * Downloads are staggered slightly so browsers don't coalesce/block them.
 */
export function exportAllCSV(state: AppState): void {
  const kinds: ('weights' | 'habits' | 'drinks' | 'workouts' | 'measurements')[] = [
    'weights',
    'habits',
    'drinks',
    'workouts',
    'measurements',
  ];
  kinds.forEach((kind, idx) => {
    setTimeout(() => exportCSVBundle(state, kind), idx * 250);
  });
}

export function parseWearableFile(
  filename: string,
  text: string,
  existing: WearableMetric[]
): { merged: WearableMetric[]; message: string } {
  let records: Record<string, string>[] = [];
  if (filename.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : (parsed.records ?? parsed.data ?? parsed.cycles);
    if (!Array.isArray(arr)) throw new Error('JSON must contain an array of daily objects.');
    records = arr.map((obj: Record<string, unknown>) => {
      const flat: Record<string, string> = {};
      for (const [k, v] of Object.entries(obj)) flat[k.toLowerCase()] = String(v ?? '');
      return flat;
    });
  } else {
    const rows = parseCSV(text);
    if (rows.length < 2) throw new Error('CSV appears empty.');
    const header = rows[0].map((h) => h.toLowerCase());
    records = rows.slice(1).map((r) => {
      const rec: Record<string, string> = {};
      header.forEach((k, i) => {
        if (i < r.length) rec[k] = r[i];
      });
      return rec;
    });
  }

  const isWhoop =
    filename.toLowerCase().includes('whoop') ||
    Object.keys(records[0] ?? {}).some((k) => k.includes('recovery'));
  const source = isWhoop ? 'WHOOP' : 'Wearable';

  const pickNum = (r: Record<string, string>, keys: string[]): number | undefined => {
    for (const [k, v] of Object.entries(r)) {
      if (keys.some((needle) => k.includes(needle))) {
        const n = Number(v.replace('%', '').replace(',', '.'));
        if (Number.isFinite(n)) return n;
      }
    }
    return undefined;
  };
  const pickDate = (r: Record<string, string>): Date | null => {
    for (const needle of ['cycle start', 'date', 'day', 'start', 'sleep onset', 'timestamp']) {
      const entry = Object.entries(r).find(([k]) => k.includes(needle));
      if (entry) {
        const d = parseFlexibleDate(entry[1]);
        if (d) return d;
      }
    }
    return null;
  };

  const map = new Map<string, WearableMetric>(
    existing.map((m) => [`${m.dateKey}|${m.source}`, { ...m }])
  );
  let count = 0;
  for (const r of records) {
    const d = pickDate(r);
    if (!d) continue;
    const key = dateKeyFor(d);
    const id = `${key}|${source}`;
    const cur: WearableMetric = map.get(id) ?? { id, dateKey: key, source };
    const rec = pickNum(r, ['recovery score', 'recovery']);
    const strain = pickNum(r, ['day strain', 'strain']);
    const rhr = pickNum(r, ['resting heart rate', 'resting_hr', 'rhr']);
    const hrv = pickNum(r, ['heart rate variability', 'hrv']);
    const steps = pickNum(r, ['steps']);
    const kcal = pickNum(r, ['energy burned', 'active energy', 'calories', 'kcal']);
    const sleepMin = pickNum(r, [
      'asleep duration (min)',
      'asleep duration',
      'sleep duration (min)',
      'total sleep (min)',
    ]);
    const sleepH = pickNum(r, ['sleep hours', 'sleep_hours', 'sleephours']);

    if (rec !== undefined) cur.recoveryScore = rec;
    if (strain !== undefined) cur.strain = strain;
    if (rhr !== undefined) cur.restingHR = rhr;
    if (hrv !== undefined) cur.hrvMs = hrv;
    if (steps !== undefined) cur.steps = steps;
    if (kcal !== undefined) cur.activeKcal = kcal;
    if (sleepMin !== undefined) cur.sleepHours = sleepMin / 60;
    else if (sleepH !== undefined) cur.sleepHours = sleepH;

    map.set(id, cur);
    count++;
  }
  const merged = [...map.values()].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  return { merged, message: `Imported ${count} ${source} records.` };
}
