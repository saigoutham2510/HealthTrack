import { useMemo, useRef, useState } from 'react';
import { Share2,
  Calculator,
  Sparkles,
  Activity,
  CheckCircle2,
  Circle,
  Upload,
  Stethoscope,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { AppState } from '../types';
import { NutritionDashboard } from './NutritionDashboard';
import { FastingTracker } from './FastingTracker';
import { BodyMeasurementChart } from './BodyMeasurementChart';
import { MealPlanGenerator } from './MealPlanGenerator';
import { WeightLossCalculator } from './WeightLossCalculator';
import {
  SKINCARE_AM,
  SKINCARE_PM,
  SKINCARE_CONCERNS,
  activeTimeZone,
  dateKeyFor,
} from '../data/seed';
import {
  alcoholFreeStreak,
  bmiCategory,
  calcBMI,
  calcCalorieTarget,
  calcNavyBodyFat,
  calcRMR,
  dayCompletion,
  formatWeight,
  habitStreaks,
  healthyWeightRange,
  lastNDays,
  overallStreaks,
  skincareStreak,
  toDisplayWeight,
  weeklyWeightChange,
  weightSeries,
} from '../utils/analytics';
import { parseWearableFile } from '../utils/transfer';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

type SectionView = 'overview' | 'calculators' | 'skincare' | 'wearables' | 'summary';

export function ProgressTab({ state, updateState }: Props) {
  const [section, setSection] = useState<SectionView>('overview');
  const [range, setRange] = useState<7 | 30 | 90 | 0>(7);
  const [selectedWeightIdx, setSelectedWeightIdx] = useState<number | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  // Calculator state
  const latestWeight = useMemo(
    () => [...state.weights].sort((a, b) => a.date.localeCompare(b.date)).slice(-1)[0],
    [state.weights]
  );
  const latestMeas = state.measurements[0];
  const [calcHeight, setCalcHeight] = useState(String(state.profile.heightCm));
  const [calcWeight, setCalcWeight] = useState(
    String((latestWeight?.weightKg ?? state.profile.startingWeightKg).toFixed(1))
  );
  const [waist, setWaist] = useState(latestMeas?.waistCm ? String(latestMeas.waistCm) : '');
  const [neck, setNeck] = useState(latestMeas?.neckCm ? String(latestMeas.neckCm) : '');
  const [hips, setHips] = useState(latestMeas?.hipsCm ? String(latestMeas.hipsCm) : '');
  const [chest, setChest] = useState(latestMeas?.chestCm ? String(latestMeas.chestCm) : '');
  const [thigh, setThigh] = useState(latestMeas?.thighCm ? String(latestMeas.thighCm) : '');
  const [measMsg, setMeasMsg] = useState<string | null>(null);
  const [measMetric, setMeasMetric] = useState<
    'waistCm' | 'bodyFat' | 'chestCm' | 'hipsCm' | 'thighCm' | 'neckCm'
  >('waistCm');
  const [measUnit, setMeasUnit] = useState<'cm' | 'in'>('cm');

  // Wearable importer
  const fileRef = useRef<HTMLInputElement>(null);
  const [wearMsg, setWearMsg] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  const tz = useMemo(() => activeTimeZone(state.profile), [state.profile]);
  const todayKey = dateKeyFor(new Date(), tz);
  const allPoints = useMemo(() => weightSeries(state.weights, tz), [state.weights, tz]);
  const cutoffTs = range === 0 ? 0 : Date.now() - range * 86400_000;
  const points = useMemo(() => allPoints.filter((p) => p.ts >= cutoffTs), [allPoints, cutoffTs]);

  // Adherence
  const days30 = lastNDays(30);
  const series30 = days30.map((d) => ({
    date: d,
    key: dateKeyFor(d, tz),
    value: dayCompletion(state, d),
  }));
  const series7 = series30.slice(-7);
  const avg7 = series7.reduce((s, x) => s + x.value, 0) / Math.max(series7.length, 1);
  const avg30 = series30.reduce((s, x) => s + x.value, 0) / Math.max(series30.length, 1);
  const overall = overallStreaks(state);

  // Weekly consistency (8 weeks)
  const days56 = lastNDays(56);
  const weeks: { label: string; pct: number }[] = [];
  for (let i = 0; i < days56.length; i += 7) {
    const slice = days56.slice(i, i + 7);
    const avg = slice.reduce((s, d) => s + dayCompletion(state, d), 0) / slice.length;
    weeks.push({
      label: slice[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      pct: Math.round(avg * 100),
    });
  }

  const heatColor = (v: number) =>
    v <= 0
      ? 'rgba(156, 163, 175, 0.22)'
      : `rgba(22, 163, 74, ${(0.25 + 0.75 * Math.min(v, 1)).toFixed(2)})`;

  // Skincare helpers
  const toggleSkin = (period: 'AM' | 'PM', step: string, required: string[]) => {
    const key = `${todayKey}|${period}`;
    const existing = new Set(state.skincare[key]?.completedSteps ?? []);
    if (existing.has(step)) existing.delete(step);
    else existing.add(step);
    const arr = [...existing];
    const complete = required.every((r) => existing.has(r));
    const kind = period === 'AM' ? 'skincareAM' : 'skincarePM';

    updateState((prev) => {
      const nextLogs = { ...prev.habitLogs };
      for (const h of prev.habits) {
        if (h.kind === kind && h.isActive) {
          nextLogs[`${h.id}|${todayKey}`] = {
            habitID: h.id,
            dateKey: todayKey,
            status: complete ? 'done' : 'pending',
            updatedAt: new Date().toISOString(),
          };
        }
      }
      return {
        ...prev,
        habitLogs: nextLogs,
        skincare: {
          ...prev.skincare,
          [key]: { dateKey: todayKey, period, completedSteps: arr },
        },
      };
    });
  };

  // Calculators
  const hNum = Number(calcHeight) || 0;
  const wNum = Number(calcWeight) || 0;
  const bmi = useMemo(() => calcBMI(wNum, hNum), [wNum, hNum]);
  const [healthyLow, healthyHigh] = useMemo(() => healthyWeightRange(hNum || 173), [hNum]);
  const rmr = useMemo(
    () => (hNum > 0 && wNum > 0 ? calcRMR(wNum, hNum, state.profile.age, state.profile.sex) : 0),
    [wNum, hNum, state.profile.age, state.profile.sex]
  );
  const tdee = useMemo(
    () => rmr * state.profile.activityFactor,
    [rmr, state.profile.activityFactor]
  );
  const calLow = useMemo(
    () => calcCalorieTarget(tdee, rmr, state.profile.deficitMaxKcal),
    [tdee, rmr, state.profile.deficitMaxKcal]
  );
  const calHigh = useMemo(
    () => calcCalorieTarget(tdee, rmr, state.profile.deficitMinKcal),
    [tdee, rmr, state.profile.deficitMinKcal]
  );
  const toCm = (v: string) => {
    const n = Number(v) || 0;
    return measUnit === 'in' ? n * 2.54 : n;
  };
  const waistNum = toCm(waist);
  const neckNum = toCm(neck);
  const hipsNum = toCm(hips);
  const whtr = useMemo(() => (waistNum > 0 && hNum > 0 ? waistNum / hNum : null), [waistNum, hNum]);
  const bodyFat = useMemo(
    () =>
      waistNum > 0 && neckNum > 0 && hNum > 0
        ? calcNavyBodyFat(state.profile.sex, hNum, neckNum, waistNum, hipsNum)
        : null,
    [waistNum, neckNum, hNum, state.profile.sex, hipsNum]
  );

  const saveMeasurement = () => {
    if (waistNum <= 0) return;
    updateState((prev) => ({
      ...prev,
      measurements: [
        {
          id: `m-${Date.now()}`,
          date: new Date().toISOString(),
          waistCm: Number(waistNum.toFixed(1)),
          neckCm: Number(neckNum.toFixed(1)),
          hipsCm: Number(hipsNum.toFixed(1)),
          chestCm: Number(toCm(chest).toFixed(1)),
          thighCm: Number(toCm(thigh).toFixed(1)),
        },
        ...prev.measurements,
      ],
    }));
    setMeasMsg('Measurement saved locally.');
  };

  const handleWearableUpload = async (file: File) => {
    try {
      const text = await file.text();
      const { merged, message } = parseWearableFile(file.name, text, state.wearables);
      updateState((prev) => ({ ...prev, wearables: merged }));
      setWearMsg(message);
    } catch (err) {
      setWearMsg(err instanceof Error ? err.message : 'Failed to parse file.');
    }
  };

  // Weekly Summary text
  const rolling7 = allPoints[allPoints.length - 1]?.rollingAvg;
  const wkDelta = weeklyWeightChange(state.weights);
  const startKg = state.profile.startingWeightKg;
  const curKg = latestWeight?.weightKg ?? startKg;
  const lostKg = startKg - curKg;
  const weekStartTs = Date.now() - 7 * 86400_000;
  const weekWorkouts = state.workouts.filter((w) => new Date(w.date).getTime() >= weekStartTs);
  const weekStrength = weekWorkouts.filter((w) => w.dayType === 'strength').length;
  const weekDrinks = state.drinks.filter((d) => new Date(d.date).getTime() >= weekStartTs);
  const alcDays = new Set(
    weekDrinks.filter((d) => d.isAlcohol).map((d) => dateKeyFor(new Date(d.date), tz))
  );
  const avgWater = Math.round(
    weekDrinks
      .filter((d) => d.type === 'water' || d.type === 'electrolytes')
      .reduce((s, d) => s + d.volumeML * d.count, 0) / 7
  );
  const alcStreak = alcoholFreeStreak(state.drinks, state.profile.startDate, tz);

  const summaryText = [
    `HealthTrack — Weekly Summary`,
    rolling7 !== undefined
      ? `• 7-Day Avg Weight: ${formatWeight(rolling7, state.weightUnit)}`
      : null,
    wkDelta !== null
      ? `• Weekly Change: ${wkDelta >= 0 ? '+' : ''}${toDisplayWeight(wkDelta, state.weightUnit).toFixed(2)} ${state.weightUnit}`
      : null,
    `• Total Lost: ${formatWeight(lostKg, state.weightUnit)}`,
    `• 7-Day Adherence: ${Math.round(avg7 * 100)}%`,
    `• Workouts: ${weekWorkouts.length} (${weekStrength} strength)`,
    `• Alcohol-Free: ${7 - alcDays.size}/7 days (streak ${alcStreak.current} d)`,
    `• Avg Water: ${avgWater} mL/day`,
    `• Overall Streak: ${overall.current} days`,
  ]
    .filter(Boolean)
    .join('\n');

  const shareSummary = async () => {
    if (navigator.share) {
      await navigator
        .share({ title: 'HealthTrack Weekly Summary', text: summaryText })
        .catch(() => {});
    } else {
      await navigator.clipboard?.writeText(summaryText);
      setShareMsg('Copied summary to clipboard!');
    }
  };

  // Weight SVG chart coordinates (true daily calendar timeline)
  const renderWeightChart = () => {
    if (points.length === 0)
      return <div className="muted">Log your weight on the Today tab to see the trend.</div>;
    const W = 360;
    const H = 210;
    const padL = 48;
    const padR = 20;
    const padT = 24;
    const padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = points.flatMap((p) => [
      toDisplayWeight(p.kg, state.weightUnit),
      toDisplayWeight(p.rollingAvg, state.weightUnit),
    ]);
    const targetDisp = toDisplayWeight(state.profile.targetWeightKg, state.weightUnit);
    const minY = Math.min(...vals) - 1;
    const maxY = Math.max(...vals) + 1;
    const midY = (minY + maxY) / 2;
    const spanY = Math.max(maxY - minY, 1);

    // Build daily calendar timeline
    const dayKeys =
      range === 7
        ? lastNDays(7).map((d) => dateKeyFor(d, tz))
        : range > 0
          ? lastNDays(range).map((d) => dateKeyFor(d, tz))
          : (() => {
              const firstTs = points[0].ts;
              const lastTs = Math.max(
                points[points.length - 1].ts,
                new Date(`${todayKey}T12:00:00`).getTime()
              );
              const keys: string[] = [];
              for (let t = firstTs; t <= lastTs + 3600_000; t += 86400_000) {
                keys.push(dateKeyFor(new Date(t), tz));
              }
              return keys.length ? keys : [todayKey];
            })();

    const minTs = new Date(`${dayKeys[0]}T12:00:00`).getTime();
    const maxTs = new Date(`${dayKeys[dayKeys.length - 1]}T12:00:00`).getTime();
    const spanTs = Math.max(maxTs - minTs, 86400_000);

    const xForTs = (ts: number) => padL + ((ts - minTs) / spanTs) * plotW;
    const yFor = (v: number) => padT + plotH - ((v - minY) / spanY) * plotH;
    const fmtDate = (dateKey: string) =>
      new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    const fmtShortDay = (dateKey: string) =>
      new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });

    const visiblePoints = points.filter(
      (p) => p.ts >= minTs - 43200_000 && p.ts <= maxTs + 43200_000
    );
    const plotted = visiblePoints.length ? visiblePoints : points;

    const dailyPath = plotted
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'}${xForTs(p.ts).toFixed(1)},${yFor(toDisplayWeight(p.kg, state.weightUnit)).toFixed(1)}`
      )
      .join(' ');
    const avgPath = plotted
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'}${xForTs(p.ts).toFixed(1)},${yFor(toDisplayWeight(p.rollingAvg, state.weightUnit)).toFixed(1)}`
      )
      .join(' ');

    // Target-pace reference line from first plotted weight across the visible window
    const midPaceKgPerDay =
      (state.profile.paceMinKgPerWeek + state.profile.paceMaxKgPerWeek) / 2 / 7;
    const firstPt = plotted[0];
    const endDays = Math.max(0, (maxTs - firstPt.ts) / 86400_000);
    const projectedEndKg = Math.max(
      state.profile.targetWeightKg,
      firstPt.kg - midPaceKgPerDay * endDays
    );
    const paceX1 = xForTs(firstPt.ts);
    const paceY1 = yFor(toDisplayWeight(firstPt.kg, state.weightUnit));
    const paceX2 = xForTs(maxTs);
    const paceY2 = yFor(toDisplayWeight(projectedEndKg, state.weightUnit));

    // Show every day when <= 8 days, otherwise 5 evenly spaced calendar dates
    const tickKeys: string[] =
      dayKeys.length <= 8
        ? dayKeys
        : Array.from({ length: 5 }, (_, s) => dayKeys[Math.round((s * (dayKeys.length - 1)) / 4)]);

    const activeIdx =
      selectedWeightIdx !== null && selectedWeightIdx < plotted.length
        ? selectedWeightIdx
        : plotted.length - 1;
    const activePt = plotted[activeIdx];

    return (
      <div className="col" style={{ gap: 6 }}>
        {activePt && (
          <div
            className="row between small"
            style={{ background: 'var(--surface-2)', padding: '6px 10px', borderRadius: 8 }}
          >
            <strong>{fmtDate(activePt.dateKey)}</strong>
            <span>
              Daily: <strong>{formatWeight(activePt.kg, state.weightUnit)}</strong> · 7d Avg:{' '}
              <strong style={{ color: 'var(--accent)' }}>
                {formatWeight(activePt.rollingAvg, state.weightUnit)}
              </strong>
            </span>
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 220 }}>
          {/* Y-axis grid lines (5 lines for clearer reference) */}
          {[maxY, midY, minY, (minY + maxY) / 4, (3 * (minY + maxY)) / 4].map((val, idx) => {
            const y = yFor(val);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--muted)"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}
          <text x={padL - 6} y={14} textAnchor="end" fontSize="9" fill="var(--muted)">
            {state.weightUnit}
          </text>

          {/* Target weight line (blue dashed) */}
          {targetDisp >= minY && targetDisp <= maxY && (
            <line
              x1={padL}
              x2={W - padR}
              y1={yFor(targetDisp)}
              y2={yFor(targetDisp)}
              stroke="var(--blue)"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.75"
            />
          )}

          {/* Target-pace reference trendline (green dashed, no blur) */}
          {endDays >= 1 && (
            <line
              x1={paceX1}
              y1={paceY1}
              x2={paceX2}
              y2={Math.min(H - padB, Math.max(padT, paceY2))}
              stroke="var(--green)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              opacity="0.8"
            />
          )}

          {/* Daily weight line (muted, clear) */}
          <path d={dailyPath} fill="none" stroke="var(--muted)" strokeWidth="1.4" opacity="0.5" />

          {/* Rolling average line (accent, prominent, no blur) */}
          <path
            d={avgPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Data points */}
          {plotted.map((p, i) => {
            const cx = xForTs(p.ts);
            const cy = yFor(toDisplayWeight(p.kg, state.weightUnit));
            const isSelected = i === activeIdx;
            const showLabel =
              plotted.length <= 8 || i === 0 || i === plotted.length - 1 || isSelected;
            return (
              <g
                key={p.dateKey}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedWeightIdx(i)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5 : 3}
                  fill={isSelected ? 'var(--accent)' : 'var(--surface-2)'}
                  stroke={isSelected ? 'var(--accent)' : 'var(--muted)'}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  filter={isSelected ? 'url(#glow)' : undefined}
                />
                {showLabel && (
                  <text
                    x={cx}
                    y={cy - 10}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="var(--muted)"
                  >
                    {toDisplayWeight(p.kg, state.weightUnit).toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}

          {/* X-axis line */}
          <line
            x1={padL}
            x2={W - padR}
            y1={H - padB}
            y2={H - padB}
            stroke="var(--border)"
            strokeWidth="1"
          />
          {tickKeys.map((key, idx) => {
            const x = xForTs(new Date(`${key}T12:00:00`).getTime());
            const anchor = idx === 0 ? 'start' : idx === tickKeys.length - 1 ? 'end' : 'middle';
            return (
              <g key={key}>
                <line
                  x1={x}
                  x2={x}
                  y1={H - padB}
                  y2={H - padB + 5}
                  stroke="var(--muted)"
                  strokeWidth="1.2"
                />
                <text
                  x={x}
                  y={H - 16}
                  textAnchor={anchor}
                  fontSize={dayKeys.length <= 8 ? '9' : '10'}
                  fill="var(--muted)"
                  fontWeight="600"
                >
                  {fmtShortDay(key)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="content">
      {/* Sub-navigation */}
      <div className="h-scroll">
        {(
          [
            ['overview', 'Overview'],
            ['calculators', 'Calculators'],
            ['skincare', 'Skincare'],
            ['wearables', 'WHOOP / Health'],
            ['summary', 'Weekly Card'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={`chip ${section === id ? 'active' : ''}`}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {section === 'overview' && (
        <>
          {/* Weight Trend */}
          <div className="card col" style={{ gap: 8 }}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Weight Trend</h2>
              <div className="segmented" style={{ width: 176 }}>
                {([7, 30, 90, 0] as const).map((r) => (
                  <button
                    key={r}
                    className={range === r ? 'active' : ''}
                    onClick={() => {
                      setRange(r);
                      setSelectedWeightIdx(null);
                    }}
                  >
                    {r === 0 ? 'All' : `${r}d`}
                  </button>
                ))}
              </div>
            </div>
            {renderWeightChart()}
            <div className="row small muted" style={{ gap: 12, flexWrap: 'wrap' }}>
              <span>● Daily weight</span>
              <span style={{ color: 'var(--accent)', fontWeight: 600 }}>━ 7-Day Rolling Avg</span>
              <span style={{ color: 'var(--green)', fontWeight: 600 }}>╌ Target pace</span>
            </div>
          </div>

          {/* Nutrition & Water Dashboard */}
          <NutritionDashboard state={state} updateState={updateState} />

          {/* Smart Weekly Insights & Milestone ETA */}
          {(() => {
            const last7Keys = lastNDays(7).map((d) => dateKeyFor(d, tz));
            const last7Set = new Set(last7Keys);
            const avgWaterL =
              state.drinks
                .filter(
                  (d) =>
                    last7Set.has(dateKeyFor(new Date(d.date), tz)) &&
                    (d.type === 'water' || d.type === 'electrolytes')
                )
                .reduce((s, d) => s + d.volumeML * d.count, 0) / 7000;
            const proteinDays = last7Keys
              .map((k) => (state.mealLogs?.[k] ?? []).reduce((s, m) => s + m.proteinG, 0))
              .filter((g) => g > 0);
            const avgProteinG = proteinDays.length
              ? Math.round(proteinDays.reduce((a, b) => a + b, 0) / proteinDays.length)
              : null;
            const sleepDays = state.wearables
              .filter(
                (w) =>
                  last7Set.has(w.dateKey) && typeof w.sleepHours === 'number' && w.sleepHours > 0
              )
              .map((w) => w.sleepHours as number);
            const avgSleepH = sleepDays.length
              ? sleepDays.reduce((a, b) => a + b, 0) / sleepDays.length
              : null;

            const plannedPace =
              (state.profile.paceMinKgPerWeek + state.profile.paceMaxKgPerWeek) / 2;
            const observedLossPerWk =
              wkDelta !== null && wkDelta < -0.15 ? Math.abs(wkDelta) : null;
            const etaPace = observedLossPerWk ?? plannedPace;
            const etaSource = observedLossPerWk
              ? `at your ${observedLossPerWk.toFixed(2)} kg/wk pace`
              : `at target ${plannedPace.toFixed(2)} kg/wk pace`;

            const target = state.profile.targetWeightKg;
            const m5 = startKg * 0.95;
            const m10 = startKg * 0.9;
            const nextMilestoneKg = curKg > m5 ? m5 : curKg > m10 ? m10 : target;
            const nextMilestoneLabel =
              curKg > m5 ? '5% Milestone' : curKg > m10 ? '10% Milestone' : 'Target Weight';
            const kgToNext = Math.max(0, curKg - nextMilestoneKg);
            const weeksToNext = etaPace > 0 ? kgToNext / etaPace : 0;
            const etaDate = new Date(Date.now() + weeksToNext * 7 * 86400_000);
            const etaText =
              kgToNext <= 0.1
                ? 'Reached!'
                : etaDate.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

            const paceHeadline =
              wkDelta === null
                ? 'Log morning weights for 7+ days to unlock your personal pace trend.'
                : wkDelta <= -state.profile.paceMinKgPerWeek &&
                    wkDelta >= -state.profile.paceMaxKgPerWeek
                  ? `Right in your sweet spot (${Math.abs(wkDelta).toFixed(2)} kg/wk lost — matches 0.5–1.0 kg/wk target).`
                  : wkDelta < -state.profile.paceMaxKgPerWeek
                    ? `Losing faster than 1.0 kg/wk (${Math.abs(wkDelta).toFixed(2)} kg/wk) — keep protein high to protect muscle.`
                    : wkDelta < 0
                      ? `Steady downward trend (${Math.abs(wkDelta).toFixed(2)} kg/wk). Keep hitting steps, water & protein.`
                      : `Scale up +${wkDelta.toFixed(2)} kg vs. last week — check sleep, salt, and liquid calories.`;

            return (
              <div className="card col" style={{ gap: 8 }}>
                <div className="row between">
                  <h2 style={{ margin: 0 }}>Weekly Insights &amp; ETA</h2>
                  <span
                    className="pill"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    Local Math
                  </span>
                </div>
                <div className="small" style={{ lineHeight: 1.45 }}>
                  {paceHeadline}
                </div>
                <div className="grid-2">
                  <div className="tile">
                    <span className="tile-label">{nextMilestoneLabel} ETA</span>
                    <span className="tile-value" style={{ fontSize: 15, color: 'var(--green)' }}>
                      {etaText}
                    </span>
                    <span className="tile-sub">
                      {formatWeight(nextMilestoneKg, state.weightUnit)} · {etaSource}
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">7-Day Avg Water</span>
                    <span className="tile-value" style={{ fontSize: 15 }}>
                      {avgWaterL.toFixed(1)} L/d
                    </span>
                    <span className="tile-sub">
                      Goal {(state.waterGoalML / 1000).toFixed(1)} L · AF streak {alcStreak.current}
                      d
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">7-Day Avg Protein</span>
                    <span className="tile-value" style={{ fontSize: 15 }}>
                      {avgProteinG !== null ? `${avgProteinG} g/d` : '—'}
                    </span>
                    <span className="tile-sub">
                      Target {Math.round(curKg * state.profile.proteinMinGPerKg)} g/d (
                      {state.profile.proteinMinGPerKg} g/kg)
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">7-Day WHOOP Sleep</span>
                    <span className="tile-value" style={{ fontSize: 15 }}>
                      {avgSleepH !== null ? `${avgSleepH.toFixed(1)} h` : '—'}
                    </span>
                    <span className="tile-sub">From WHOOP / Health import</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Milestones */}
          <div className="card col" style={{ gap: 8 }}>
            <h2 style={{ margin: 0 }}>Milestones</h2>
            {(() => {
              const target = state.profile.targetWeightKg;
              const pct =
                startKg > target
                  ? Math.min(Math.max((startKg - curKg) / (startKg - target), 0), 1)
                  : 0;
              const m5 = startKg * 0.95;
              const m10 = startKg * 0.9;
              return (
                <>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct * 100}%`, background: 'var(--green)' }}
                    />
                  </div>
                  <div className="small muted">
                    {Math.round(pct * 100)}% of the way to {formatWeight(target, state.weightUnit)}
                  </div>
                  <div className="grid-3">
                    <div className="tile">
                      <span className="tile-label">5% Loss</span>
                      <span
                        className="tile-value"
                        style={{ fontSize: 15, color: curKg <= m5 ? 'var(--green)' : undefined }}
                      >
                        {formatWeight(m5, state.weightUnit)}
                      </span>
                    </div>
                    <div className="tile">
                      <span className="tile-label">10% Loss</span>
                      <span
                        className="tile-value"
                        style={{ fontSize: 15, color: curKg <= m10 ? 'var(--green)' : undefined }}
                      >
                        {formatWeight(m10, state.weightUnit)}
                      </span>
                    </div>
                    <div className="tile">
                      <span className="tile-label">Target</span>
                      <span
                        className="tile-value"
                        style={{
                          fontSize: 15,
                          color: curKg <= target ? 'var(--green)' : undefined,
                        }}
                      >
                        {formatWeight(target, state.weightUnit)}
                      </span>
                    </div>
                  </div>
                  <div className="small muted">
                    Target pace: {state.profile.paceMinKgPerWeek}–{state.profile.paceMaxKgPerWeek}{' '}
                    kg/week
                  </div>
                </>
              );
            })()}
          </div>

          {/* Adherence & Heatmaps */}
          <div className="card col" style={{ gap: 10 }}>
            <h2 style={{ margin: 0 }}>Adherence</h2>
            <div className="grid-2">
              <div className="tile">
                <span className="tile-label">7-Day Average</span>
                <span className="tile-value">{Math.round(avg7 * 100)}%</span>
              </div>
              <div className="tile">
                <span className="tile-label">30-Day Average</span>
                <span className="tile-value">{Math.round(avg30 * 100)}%</span>
              </div>
            </div>
            <div className="small muted">Last 7 Days</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
              {series7.map((d) => (
                <div key={d.key} className="col" style={{ alignItems: 'center', gap: 3 }}>
                  <div
                    style={{
                      width: '100%',
                      height: 34,
                      borderRadius: 8,
                      background: heatColor(d.value),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      color: d.value > 0 ? '#fff' : 'var(--muted)',
                    }}
                  >
                    {Math.round(d.value * 100)}
                  </div>
                  <span className="small muted">
                    {d.date.toLocaleDateString(undefined, { weekday: 'narrow' })}
                  </span>
                </div>
              ))}
            </div>
            <div className="small muted">Last 30 Days Heatmap</div>
            <div className="heatmap-30">
              {series30.map((d) => (
                <div
                  key={d.key}
                  className="heatmap-cell"
                  title={`${d.key}: ${Math.round(d.value * 100)}%`}
                  style={{ background: heatColor(d.value) }}
                />
              ))}
            </div>
          </div>

          {/* Weekly Consistency Chart */}
          <div className="card col" style={{ gap: 8 }}>
            <h2 style={{ margin: 0 }}>Weekly Consistency (8 Weeks)</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gap: 6,
                alignItems: 'end',
                height: 130,
              }}
            >
              {weeks.map((w, i) => (
                <div
                  key={i}
                  className="col"
                  style={{
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end',
                    gap: 3,
                  }}
                >
                  <span style={{ fontSize: 10, color: 'var(--muted)' }}>{w.pct}%</span>
                  <div
                    style={{
                      width: '100%',
                      height: `${Math.max((w.pct / 100) * 90, 4)}px`,
                      borderRadius: 5,
                      background:
                        w.pct >= 80 ? 'var(--green)' : w.pct >= 50 ? 'var(--orange)' : 'var(--red)',
                    }}
                  />
                  <span style={{ fontSize: 8.5, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {w.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Per-Habit Streaks */}
          <div className="card col" style={{ gap: 6 }}>
            <h2 style={{ margin: 0 }}>Habit Streaks</h2>
            <div className="tile">
              <span className="tile-label">Overall (≥80% day)</span>
              <span className="tile-value" style={{ color: 'var(--orange)' }}>
                🔥 {overall.current} days (best {overall.longest})
              </span>
            </div>
            {state.habits
              .filter((h) => h.isActive)
              .map((h) => {
                const st = habitStreaks(state, h);
                return (
                  <div key={h.id} className="habit-item row between small">
                    <span style={{ fontWeight: 500 }}>{h.title}</span>
                    <span>
                      <strong>🔥 {st.current}</strong>{' '}
                      <span className="muted">(best {st.longest})</span>
                    </span>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {section === 'calculators' && (
        <>
          <div className="card col" style={{ gap: 10 }}>
            <div className="row">
              <Calculator size={18} color="var(--accent)" />
              <h2 style={{ margin: 0 }}>BMI &amp; Calorie Guardrails</h2>
            </div>
            <div className="grid-2">
              <div className="col">
                <label className="small muted">Height (cm)</label>
                <input
                  className="input"
                  type="number"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                />
              </div>
              <div className="col">
                <label className="small muted">Weight (kg)</label>
                <input
                  className="input"
                  type="number"
                  step="0.1"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                />
              </div>
            </div>
            {bmi !== null && (
              <div className="grid-2">
                <div className="tile">
                  <span className="tile-label">BMI</span>
                  <span className="tile-value">{bmi.toFixed(1)}</span>
                  <span className="tile-sub">{bmiCategory(bmi)}</span>
                </div>
                <div className="tile">
                  <span className="tile-label">Healthy Range</span>
                  <span className="tile-value">
                    {Math.round(healthyLow)}–{Math.round(healthyHigh)} kg
                  </span>
                  <span className="tile-sub">BMI 18.5–24.9</span>
                </div>
                <div className="tile">
                  <span className="tile-label">RMR / TDEE</span>
                  <span className="tile-value">
                    {Math.round(rmr)} / {Math.round(tdee)}
                  </span>
                  <span className="tile-sub">kcal/day</span>
                </div>
                <div className="tile">
                  <span className="tile-label">Calorie Target</span>
                  <span className="tile-value">
                    {Math.round(calLow)}–{Math.round(calHigh)}
                  </span>
                  <span className="tile-sub">Never &lt; RMR or 1,200</span>
                </div>
              </div>
            )}
            <div className="small muted">
              Protein floor ({state.profile.proteinMinGPerKg}–{state.profile.proteinMaxGPerKg}{' '}
              g/kg):{' '}
              <strong>
                {Math.round(state.profile.targetWeightKg * state.profile.proteinMinGPerKg)}–
                {Math.round(state.profile.targetWeightKg * state.profile.proteinMaxGPerKg)} g/day
              </strong>{' '}
              (goal weight reference).
            </div>
          </div>

          <div className="card col" style={{ gap: 10 }}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Body Measurements</h2>
              <div className="segmented" style={{ width: 92 }}>
                {(['cm', 'in'] as const).map((u) => (
                  <button
                    key={u}
                    className={measUnit === u ? 'active' : ''}
                    onClick={() => setMeasUnit(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder={`Waist at navel (${measUnit})`}
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
              />
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder={`Neck (${measUnit})`}
                value={neck}
                onChange={(e) => setNeck(e.target.value)}
              />
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder={`Hips (${measUnit})`}
                value={hips}
                onChange={(e) => setHips(e.target.value)}
              />
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder={`Chest (${measUnit})`}
                value={chest}
                onChange={(e) => setChest(e.target.value)}
              />
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder={`Thigh (${measUnit})`}
                value={thigh}
                onChange={(e) => setThigh(e.target.value)}
              />
            </div>
            {(whtr !== null || bodyFat !== null) && (
              <div className="grid-2">
                {whtr !== null && (
                  <div className="tile">
                    <span className="tile-label">Waist-to-Height</span>
                    <span className="tile-value">{whtr.toFixed(2)}</span>
                    <span className="tile-sub">
                      {whtr < 0.5 ? 'Healthy (< 0.50)' : 'Aim < 0.50'}
                    </span>
                  </div>
                )}
                {bodyFat !== null && (
                  <div className="tile">
                    <span className="tile-label">Body Fat (U.S. Navy)</span>
                    <span className="tile-value">{bodyFat.toFixed(1)}%</span>
                    <span className="tile-sub">
                      Lean ≈ {(wNum * (1 - bodyFat / 100)).toFixed(1)} kg
                    </span>
                  </div>
                )}
              </div>
            )}
            <button className="btn btn-primary" onClick={saveMeasurement} disabled={waistNum <= 0}>
              Save Measurements
            </button>
            {measMsg && (
              <div className="small" style={{ color: 'var(--green)' }}>
                {measMsg}
              </div>
            )}

            {state.measurements.length > 0 &&
              (() => {
                const metricMeta: Record<typeof measMetric, { label: string; unit: string }> = {
                  waistCm: { label: 'Waist', unit: 'cm' },
                  bodyFat: { label: 'Body Fat', unit: '%' },
                  chestCm: { label: 'Chest', unit: 'cm' },
                  hipsCm: { label: 'Hips', unit: 'cm' },
                  thighCm: { label: 'Thigh', unit: 'cm' },
                  neckCm: { label: 'Neck', unit: 'cm' },
                };
                const ordered = [...state.measurements].sort((a, b) =>
                  a.date.localeCompare(b.date)
                );
                const pts = ordered
                  .map((m) => {
                    const val =
                      measMetric === 'bodyFat'
                        ? (calcNavyBodyFat(
                            state.profile.sex,
                            state.profile.heightCm,
                            m.neckCm,
                            m.waistCm,
                            m.hipsCm
                          ) ?? 0)
                        : m[measMetric];
                    return {
                      id: m.id,
                      label: new Date(m.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      }),
                      val,
                    };
                  })
                  .filter((p) => p.val > 0);

                const W = 340;
                const H = 165;
                const padL = 42;
                const padR = 18;
                const padT = 20;
                const padB = 30;
                const plotW = W - padL - padR;
                const plotH = H - padT - padB;
                const vals = pts.map((p) => p.val);
                const minY = vals.length ? Math.min(...vals) - 1.5 : 0;
                const maxY = vals.length ? Math.max(...vals) + 1.5 : 100;
                const midY = (minY + maxY) / 2;
                const spanY = Math.max(maxY - minY, 1);
                const xFor = (i: number) =>
                  pts.length <= 1 ? padL + plotW / 2 : padL + (i / (pts.length - 1)) * plotW;
                const yFor = (v: number) => padT + plotH - ((v - minY) / spanY) * plotH;
                const linePath = pts
                  .map(
                    (p, i) =>
                      `${i === 0 ? 'M' : 'L'}${xFor(i).toFixed(1)},${yFor(p.val).toFixed(1)}`
                  )
                  .join(' ');

                return (
                  <div className="col" style={{ gap: 8, marginTop: 6 }}>
                    <div className="divider" />
                    <div className="row between">
                      <strong style={{ fontSize: 14 }}>Measurement Trend</strong>
                      <span className="small muted">
                        {metricMeta[measMetric].label} ({metricMeta[measMetric].unit})
                      </span>
                    </div>
                    <div className="h-scroll">
                      {(Object.keys(metricMeta) as (keyof typeof metricMeta)[]).map((k) => (
                        <button
                          key={k}
                          className={`chip ${measMetric === k ? 'active' : ''}`}
                          onClick={() => setMeasMetric(k)}
                        >
                          {metricMeta[k].label}
                        </button>
                      ))}
                    </div>
                    {pts.length === 0 ? (
                      <div className="small muted">
                        No {metricMeta[measMetric].label.toLowerCase()} readings logged yet.
                      </div>
                    ) : (
                      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 175 }}>
                        {[maxY, midY, minY].map((v, idx) => {
                          const y = yFor(v);
                          return (
                            <g key={idx}>
                              <line
                                x1={padL}
                                x2={W - padR}
                                y1={y}
                                y2={y}
                                stroke="var(--border)"
                                strokeWidth="1"
                              />
                              <text
                                x={padL - 6}
                                y={y + 3}
                                textAnchor="end"
                                fontSize="9.5"
                                fill="var(--muted)"
                              >
                                {v.toFixed(1)}
                              </text>
                            </g>
                          );
                        })}
                        {pts.length > 1 && (
                          <path
                            d={linePath}
                            fill="none"
                            stroke="var(--accent)"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                          />
                        )}
                        {pts.map((p, i) => {
                          const cx = xFor(i);
                          const cy = yFor(p.val);
                          return (
                            <g key={p.id}>
                              <circle cx={cx} cy={cy} r="4" fill="var(--accent)" />
                              <text
                                x={cx}
                                y={cy - 8}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontWeight="700"
                                fill="var(--text)"
                              >
                                {p.val.toFixed(1)}
                              </text>
                              {(pts.length <= 6 || i === 0 || i === pts.length - 1) && (
                                <text
                                  x={cx}
                                  y={H - 10}
                                  textAnchor="middle"
                                  fontSize="9"
                                  fill="var(--muted)"
                                  fontWeight="600"
                                >
                                  {p.label}
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </svg>
                    )}
                  </div>
                );
              })()}

            {state.measurements.slice(0, 8).map((m) => (
              <div key={m.id} className="habit-item row between small">
                <div>
                  <strong>{new Date(m.date).toLocaleDateString()}</strong> · Waist {m.waistCm} ·
                  Neck {m.neckCm} · Hips {m.hipsCm} cm
                </div>
                <button
                  className="btn-ghost"
                  onClick={() =>
                    updateState((p) => ({
                      ...p,
                      measurements: p.measurements.filter((x) => x.id !== m.id),
                    }))
                  }
                >
                  <Trash2 size={14} color="var(--muted)" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {section === 'skincare' && (
        <>
          {(['AM', 'PM'] as const).map((period) => {
            const required = period === 'AM' ? SKINCARE_AM : SKINCARE_PM;
            const steps =
              period === 'AM'
                ? [
                    {
                      name: SKINCARE_AM[0],
                      wait: 'Pat dry, leave skin slightly damp',
                    },
                    { name: SKINCARE_AM[1], wait: 'Wait 30–60 sec until dry to the touch' },
                    {
                      name: SKINCARE_AM[2],
                      wait: 'Apply to slightly damp skin',
                    },
                    { name: SKINCARE_AM[3], wait: 'Apply ~15 min before going outdoors' },
                  ]
                : [
                    {
                      name: SKINCARE_PM[0],
                      wait: 'Niacinamide: right away · Retinol: wait 1–2 min till dry',
                    },
                    { name: SKINCARE_PM[1], wait: 'Wait 1–2 min to settle before moisturizer' },
                    { name: SKINCARE_PM[2], wait: 'Wait 1–2 min to absorb before bed' },
                  ];
            const doneSet = new Set(state.skincare[`${todayKey}|${period}`]?.completedSteps ?? []);
            const complete = required.every((s) => doneSet.has(s));
            return (
              <div key={period} className="card col" style={{ gap: 8 }}>
                <div className="row between">
                  <div className="row">
                    <Sparkles
                      size={16}
                      color={period === 'AM' ? 'var(--orange)' : 'var(--purple)'}
                    />
                    <h2 style={{ margin: 0 }}>
                      {period === 'AM' ? 'Morning (08:15–08:25)' : 'Evening (20:30–20:40)'}
                    </h2>
                  </div>
                  {complete && (
                    <span className="small" style={{ color: 'var(--green)', fontWeight: 700 }}>
                      Complete ✓
                    </span>
                  )}
                </div>
                {steps.map((s, idx) => {
                  const checked = doneSet.has(s.name);
                  return (
                    <button
                      key={s.name}
                      className={`skin-step ${checked ? 'done' : ''}`}
                      onClick={() => toggleSkin(period, s.name, required)}
                    >
                      {checked ? (
                        <CheckCircle2 size={20} color="var(--green)" style={{ flexShrink: 0 }} />
                      ) : (
                        <Circle size={20} color="var(--muted)" style={{ flexShrink: 0 }} />
                      )}
                      <div className="col" style={{ gap: 2 }}>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>
                          {idx + 1}. {s.name}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 600 }}>
                          ⏱ {s.wait}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}

          <div className="card col" style={{ gap: 10 }}>
            <h2 style={{ margin: 0 }}>Skincare Streaks (14 Days)</h2>
            {(() => {
              const am = skincareStreak(state, 'AM', SKINCARE_AM);
              const pm = skincareStreak(state, 'PM', SKINCARE_PM);
              const d14 = lastNDays(14);
              return (
                <>
                  <div className="grid-2">
                    <div className="tile">
                      <span className="tile-label">AM Streak</span>
                      <span className="tile-value" style={{ color: 'var(--orange)' }}>
                        {am.current} d
                      </span>
                      <span className="tile-sub">best {am.longest} d</span>
                    </div>
                    <div className="tile">
                      <span className="tile-label">PM Streak</span>
                      <span className="tile-value" style={{ color: 'var(--purple)' }}>
                        {pm.current} d
                      </span>
                      <span className="tile-sub">best {pm.longest} d</span>
                    </div>
                  </div>
                  {(['AM', 'PM'] as const).map((period) => {
                    const req = period === 'AM' ? SKINCARE_AM : SKINCARE_PM;
                    return (
                      <div key={period} className="row" style={{ gap: 4 }}>
                        <span className="small" style={{ width: 24, fontWeight: 700 }}>
                          {period}
                        </span>
                        {d14.map((d) => {
                          const k = dateKeyFor(d, tz);
                          const set = new Set(
                            state.skincare[`${k}|${period}`]?.completedSteps ?? []
                          );
                          const ok = req.every((r) => set.has(r));
                          return (
                            <div
                              key={k}
                              style={{
                                flex: 1,
                                height: 14,
                                borderRadius: 3,
                                background: ok ? 'var(--green)' : 'rgba(156,163,175,0.22)',
                              }}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </>
              );
            })()}
          </div>

          {/* Targeted Skincare Concerns */}
          <div className="card col" style={{ gap: 8 }}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Targeted Concerns</h2>
              <span className="small muted">Optional add-ons</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {SKINCARE_CONCERNS.map((c) => (
                <div
                  key={c.name}
                  className="tile"
                  style={{
                    borderLeft: `4px solid ${
                      c.category === 'pore'
                        ? 'var(--green)'
                        : c.category === 'under-eye'
                        ? 'var(--purple)'
                        : 'var(--orange)'
                    }`,
                  }}
                >
                  <div className="row between small" style={{ marginBottom: 3 }}>
                    <span style={{ fontWeight: 700 }}>{c.name}</span>
                    <span className="badge" style={{ fontSize: 10 }}>
                      {c.category === 'pore'
                        ? 'Pores'
                        : c.category === 'under-eye'
                          ? 'Under-Eye'
                          : 'General'}
                    </span>
                  </div>
                  <span className="muted" style={{ fontSize: 10.5 }}>
                    {c.wait}
                  </span>
                  <span className="small muted" style={{ fontSize: 10, marginTop: 2, display: 'block' }}>
                    💡 {c.tip}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <FastingTracker state={state} updateState={updateState} />
          <BodyMeasurementChart state={state} updateState={updateState} />
          <MealPlanGenerator state={state} updateState={updateState} />
          <WeightLossCalculator state={state} />
          <div className="card col" style={{ gap: 8 }}>
            <div className="row">
              <Stethoscope size={18} color="var(--red)" />
              <h2 style={{ margin: 0 }}>Medical Check-In Reminder</h2>
            </div>
            <div className="small muted">
              Track baseline labs (CBC, ferritin/iron, vitamin D, B12, thyroid, lipid panel), blood
              pressure, and HbA1c every {state.profile.medicalCheckInIntervalDays} days.
            </div>
            <div className="small">
              Last check-in: <strong>{state.profile.lastMedicalCheckIn ?? 'Not logged yet'}</strong>
            </div>
            <button
              className="btn btn-primary"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  profile: { ...p.profile, lastMedicalCheckIn: todayKey },
                }))
              }
            >
              Mark Medical Check-In Completed Today
            </button>
          </div>
        </>
      )}

      {section === 'wearables' && (
        <div className="card col" style={{ gap: 10 }}>
          <div className="row">
            <Activity size={18} color="var(--accent)" />
            <h2 style={{ margin: 0 }}>WHOOP &amp; Apple Health Import</h2>
          </div>
          <div className="small muted">
            Import WHOOP CSV exports (<code>physiological_cycles.csv</code>, <code>sleeps.csv</code>
            ) or generic wearable CSV/JSON files (steps, active energy, sleep hours, resting HR,
            HRV, recovery). Everything is parsed locally in your browser — zero upload.
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,.txt"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleWearableUpload(f);
              e.target.value = '';
            }}
          />
          <button className="btn btn-primary" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Import WHOOP / Wearable CSV or JSON
          </button>
          {wearMsg && (
            <div className="small" style={{ color: 'var(--green)' }}>
              {wearMsg}
            </div>
          )}
          {state.wearables.length === 0 && (
            <div className="muted">No wearable data imported yet.</div>
          )}
          {state.wearables.slice(0, 30).map((m) => (
            <div key={m.id} className="habit-item col" style={{ gap: 2 }}>
              <strong className="small">
                {m.dateKey} · {m.source}
              </strong>
              <span className="small muted">
                {[
                  m.recoveryScore !== undefined ? `Recovery ${Math.round(m.recoveryScore)}%` : null,
                  m.strain !== undefined ? `Strain ${m.strain.toFixed(1)}` : null,
                  m.sleepHours !== undefined ? `Sleep ${m.sleepHours.toFixed(1)}h` : null,
                  m.restingHR !== undefined ? `RHR ${Math.round(m.restingHR)}` : null,
                  m.hrvMs !== undefined ? `HRV ${Math.round(m.hrvMs)}ms` : null,
                  m.steps !== undefined ? `${Math.round(m.steps)} steps` : null,
                  m.activeKcal !== undefined ? `${Math.round(m.activeKcal)} kcal` : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'No recognized columns'}
              </span>
            </div>
          ))}
        </div>
      )}

      {section === 'summary' &&
        (() => {
          const now = new Date();
          const endDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + weekOffset * 7,
            12,
            0,
            0
          );
          const weekDates = Array.from(
            { length: 7 },
            (_, i) =>
              new Date(
                endDate.getFullYear(),
                endDate.getMonth(),
                endDate.getDate() - 6 + i,
                12,
                0,
                0
              )
          );
          const startDate = weekDates[0];
          const weekKeys = weekDates.map((d) => dateKeyFor(d, tz));
          const weekKeySet = new Set(weekKeys);
          const fmtShort = (d: Date) =>
            d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          const weekRangeLabel = `${fmtShort(startDate)} – ${fmtShort(endDate)}`;

          // Prior 7-day window for weekly change comparison
          const priorKeys = new Set(
            Array.from({ length: 7 }, (_, i) =>
              dateKeyFor(
                new Date(
                  startDate.getFullYear(),
                  startDate.getMonth(),
                  startDate.getDate() - 7 + i,
                  12,
                  0,
                  0
                ),
                tz
              )
            )
          );

          const thisWeekWeights = state.weights.filter((w) =>
            weekKeySet.has(dateKeyFor(new Date(w.date), tz))
          );
          const priorWeekWeights = state.weights.filter((w) =>
            priorKeys.has(dateKeyFor(new Date(w.date), tz))
          );
          const selAvgWeight =
            thisWeekWeights.length > 0
              ? thisWeekWeights.reduce((s, w) => s + w.weightKg, 0) / thisWeekWeights.length
              : weekOffset === 0
                ? rolling7
                : undefined;
          const priorAvgWeight =
            priorWeekWeights.length > 0
              ? priorWeekWeights.reduce((s, w) => s + w.weightKg, 0) / priorWeekWeights.length
              : undefined;
          const selDelta =
            selAvgWeight !== undefined && priorAvgWeight !== undefined
              ? selAvgWeight - priorAvgWeight
              : weekOffset === 0
                ? wkDelta
                : null;

          const selAdherence = Math.round(
            (weekDates.reduce((s, d) => s + dayCompletion(state, d), 0) / 7) * 100
          );
          const selWorkouts = state.workouts.filter((w) =>
            weekKeySet.has(dateKeyFor(new Date(w.date), tz))
          );
          const selStrength = selWorkouts.filter((w) => w.dayType === 'strength').length;
          const selDrinks = state.drinks.filter((d) =>
            weekKeySet.has(dateKeyFor(new Date(d.date), tz))
          );
          const selAlcDays = new Set(
            selDrinks.filter((d) => d.isAlcohol).map((d) => dateKeyFor(new Date(d.date), tz))
          );
          const selAvgWater = Math.round(
            selDrinks
              .filter((d) => d.type === 'water' || d.type === 'electrolytes')
              .reduce((s, d) => s + d.volumeML * d.count, 0) / 7
          );
          const selProteinDays = weekKeys
            .map((k) => (state.mealLogs?.[k] ?? []).reduce((s, m) => s + m.proteinG, 0))
            .filter((g) => g > 0);
          const selAvgProtein = selProteinDays.length
            ? Math.round(selProteinDays.reduce((a, b) => a + b, 0) / selProteinDays.length)
            : undefined;

          return (
            <div className="col" style={{ gap: 12 }}>
              {/* Week Browser */}
              <div className="card row between" style={{ padding: '8px 12px' }}>
                <button
                  className="btn btn-sm"
                  style={{ padding: '5px 8px' }}
                  disabled={weekOffset <= -26}
                  onClick={() => setWeekOffset((w) => Math.max(-26, w - 1))}
                  aria-label="Previous week"
                >
                  <ChevronLeft size={15} />
                </button>
                <div className="col" style={{ alignItems: 'center', gap: 1 }}>
                  <strong style={{ fontSize: 13.5 }}>{weekRangeLabel}</strong>
                  <span className="small muted">
                    {weekOffset === 0
                      ? 'Current 7 Days'
                      : `${Math.abs(weekOffset)} week${Math.abs(weekOffset) === 1 ? '' : 's'} ago`}
                  </span>
                </div>
                <button
                  className="btn btn-sm"
                  style={{ padding: '5px 8px' }}
                  disabled={weekOffset >= 0}
                  onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
                  aria-label="Next week"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              <div className="summary-gradient col" style={{ gap: 12 }}>
                <div className="row between">
                  <div className="row" style={{ gap: 6 }}>
                    <img
                      src="./icon-192.png"
                      alt="HealthTrack"
                      width={20}
                      height={20}
                      style={{ borderRadius: 5 }}
                    />
                    <strong style={{ color: 'var(--accent)' }}>HealthTrack</strong>
                  </div>
                  <span className="small muted">{weekRangeLabel}</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Weekly Progress</div>
                <div className="grid-2">
                  <div className="tile">
                    <span className="tile-label">7-Day Avg Weight</span>
                    <span className="tile-value">
                      {selAvgWeight !== undefined
                        ? formatWeight(selAvgWeight, state.weightUnit)
                        : '—'}
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Weekly Change</span>
                    <span className="tile-value">
                      {selDelta !== null
                        ? `${selDelta >= 0 ? '+' : ''}${toDisplayWeight(selDelta, state.weightUnit).toFixed(2)} ${state.weightUnit}`
                        : '—'}
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Total Lost</span>
                    <span className="tile-value">{formatWeight(lostKg, state.weightUnit)}</span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Adherence</span>
                    <span className="tile-value">{selAdherence}%</span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Workouts</span>
                    <span className="tile-value">
                      {selWorkouts.length} ({selStrength} str)
                    </span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Alcohol-Free</span>
                    <span className="tile-value">{7 - selAlcDays.size}/7 days</span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Avg Water</span>
                    <span className="tile-value">{selAvgWater} mL</span>
                  </div>
                  <div className="tile">
                    <span className="tile-label">Avg Protein</span>
                    <span className="tile-value">
                      {selAvgProtein !== undefined ? `${selAvgProtein} g` : '—'}
                    </span>
                  </div>
                </div>
              </div>

              <button className="btn btn-primary" onClick={shareSummary}>
                <Share2 size={16} /> Share / Copy Weekly Summary
              </button>
              {shareMsg && (
                <div className="small" style={{ color: 'var(--green)', textAlign: 'center' }}>
                  {shareMsg}
                </div>
              )}

              {/* Auto-Saved Weekly Log Archive */}
              <div className="card col" style={{ gap: 8 }}>
                <div className="row between">
                  <h2 style={{ margin: 0 }}>Weekly Log</h2>
                  <span
                    className="pill"
                    style={{ background: 'var(--green-soft)', color: 'var(--green)' }}
                  >
                    Auto-Saved · {(state.weeklySnapshots ?? []).length}w
                  </span>
                </div>
                <div className="small muted">
                  Every Mon–Sun week is automatically saved on your iPhone as you log — no manual
                  saving needed.
                </div>
                {(state.weeklySnapshots ?? []).map((snap, idx) => (
                  <div
                    key={snap.id}
                    className="col"
                    style={{
                      gap: 4,
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: idx === 0 ? 'var(--accent-soft)' : 'var(--surface-2)',
                      border: idx === 0 ? '1px solid var(--accent)' : '1px solid var(--border)',
                    }}
                  >
                    <div className="row between">
                      <strong style={{ fontSize: 13.5 }}>{snap.weekLabel}</strong>
                      {idx === 0 && (
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>
                          This Week
                        </span>
                      )}
                    </div>
                    <div className="small muted" style={{ lineHeight: 1.45 }}>
                      Avg:{' '}
                      <strong style={{ color: 'var(--text)' }}>
                        {snap.avgWeightKg !== undefined
                          ? formatWeight(snap.avgWeightKg, state.weightUnit)
                          : '—'}
                      </strong>
                      {snap.weeklyDeltaKg !== undefined && (
                        <>
                          {' '}
                          ({snap.weeklyDeltaKg >= 0 ? '+' : ''}
                          {toDisplayWeight(snap.weeklyDeltaKg, state.weightUnit).toFixed(2)}{' '}
                          {state.weightUnit})
                        </>
                      )}{' '}
                      · Adherence{' '}
                      <strong style={{ color: 'var(--accent)' }}>{snap.adherencePct}%</strong> ·{' '}
                      {snap.workouts} workouts · {snap.alcoholFreeDays}d AF · {snap.avgWaterML} mL/d
                      {snap.avgProteinG !== undefined ? ` · ${snap.avgProteinG}g P` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
    </div>
  );
}
