import { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  Unlock,
  Shuffle,
  Play,
  Timer,
  Trash2,
  CheckCircle2,
  Circle,
  Plus,
  BookOpen,
  X,
  Video,
  ExternalLink,
  Building2,
  Home,
} from 'lucide-react';
import type {
  AppState,
  EquipmentTag,
  WorkoutDayType,
  WorkoutLocation,
  WorkoutSetEntry,
} from '../types';
import {
  EXERCISES,
  STYLE_BLURB,
  exerciseVideoURL,
  matchesEquipment,
  shuffleWorkout,
  type Exercise,
  type TrainingStyle,
} from '../data/exercises';
import { EQUIPMENT_META, GYM_GEAR, HOME_GEAR, activeTimeZone, dateKeyFor } from '../data/seed';
import { ExerciseVisual } from './ExerciseVisual';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

interface DraftExercise {
  exercise: Exercise;
  suggestion: string;
  sets: { reps: number; loadKg: number; minutes: number; done: boolean }[];
}

function playRestChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.2);
    });
  } catch {
    // ignore audio restrictions
  }
}

export function WorkoutsTab({ state, updateState }: Props) {
  const defaultDay: WorkoutDayType = [1, 3, 5].includes(new Date().getDay())
    ? 'strength'
    : 'recovery';
  const [dayType, setDayType] = useState<WorkoutDayType>(defaultDay);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [showTimer, setShowTimer] = useState(false);
  const [autoRest, setAutoRest] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(state.defaultRestSeconds);
  const [timerLeft, setTimerLeft] = useState(state.defaultRestSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  // History search + paging
  const [histSearch, setHistSearch] = useState('');
  const [histPage, setHistPage] = useState(0);
  const HIST_PAGE_SIZE = 10;

  // Active logger
  const [logging, setLogging] = useState(false);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [drafts, setDrafts] = useState<DraftExercise[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playRestChime();
          if ('vibrate' in navigator) navigator.vibrate?.([200, 100, 200]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const lockedSet = useMemo(() => new Set(state.lockedExercises), [state.lockedExercises]);
  const ownedSet = useMemo(
    () => new Set<EquipmentTag>(['bodyweight', ...state.ownedEquipment]),
    [state.ownedEquipment]
  );
  const planIDs = dayType === 'strength' ? state.strengthPlan : state.recoveryPlan;
  const plan = useMemo(() => {
    return planIDs
      .map((id) => EXERCISES.find((e) => e.id === id))
      .filter((e): e is Exercise => Boolean(e && e.dayType === dayType));
  }, [planIDs, dayType]);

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

  const toggleLock = (id: string) => {
    updateState((prev) => {
      const has = prev.lockedExercises.includes(id);
      return {
        ...prev,
        lockedExercises: has
          ? prev.lockedExercises.filter((x) => x !== id)
          : [...prev.lockedExercises, id],
      };
    });
  };

  const doShuffle = () => {
    const next = shuffleWorkout(dayType, lockedSet, state.workoutLocation, ownedSet);
    updateState((prev) =>
      dayType === 'strength' ? { ...prev, strengthPlan: next } : { ...prev, recoveryPlan: next }
    );
  };

  const lastPerf = (exID: string): string | null => {
    for (const s of state.workouts) {
      const sets = s.sets.filter((x) => x.exerciseID === exID && x.completed);
      if (!sets.length) continue;
      if (sets[0].durationMinutes > 0) return `Last: ${sets[0].durationMinutes} min`;
      const top = sets.reduce(
        (best, cur) => (cur.loadKg > best.loadKg || cur.reps > best.reps ? cur : best),
        sets[0]
      );
      return `Last: ${sets.length}×${top.reps} @ ${top.loadKg} kg`;
    }
    return null;
  };

  const startWorkout = () => {
    const built: DraftExercise[] = plan.map((ex) => {
      let reps = ex.defaultReps;
      let load = ex.defaultLoadKg;
      let suggestion = ex.progressionRule;
      for (const s of state.workouts) {
        const sets = s.sets.filter((x) => x.exerciseID === ex.id && x.completed);
        if (!sets.length) continue;
        if (ex.defaultMinutes > 0) {
          suggestion = `Last time ${sets[0].durationMinutes} min — aim for +2 min or slightly brisker pace.`;
        } else {
          const top = sets.reduce(
            (b, c) => (c.loadKg > b.loadKg || c.reps > b.reps ? c : b),
            sets[0]
          );
          if (top.reps >= ex.defaultReps + 2 && top.loadKg > 0) {
            reps = Math.max(ex.defaultReps - 2, 8);
            load = top.loadKg + 2;
            suggestion = `Hit ${top.reps} reps last time → bump to ${load} kg × ${reps}.`;
          } else {
            reps = top.reps + 1;
            load = top.loadKg;
            suggestion = `Last: ${top.reps} reps @ ${load} kg → aim for ${reps} reps (+1 overload).`;
          }
        }
        break;
      }
      return {
        exercise: ex,
        suggestion,
        sets: Array.from({ length: Math.max(ex.defaultSets, 1) }, () => ({
          reps,
          loadKg: load,
          minutes: ex.defaultMinutes,
          done: false,
        })),
      };
    });
    setDrafts(built);
    setStartedAt(Date.now());
    setNotes('');
    setLogging(true);
  };

  const finishWorkout = () => {
    const flatSets: WorkoutSetEntry[] = [];
    drafts.forEach((d, order) => {
      d.sets.forEach((s, idx) => {
        flatSets.push({
          exerciseID: d.exercise.id,
          exerciseName: d.exercise.name,
          exerciseOrder: order,
          setIndex: idx,
          reps: Math.max(s.reps, 0),
          loadKg: Math.max(s.loadKg, 0),
          durationMinutes: Math.max(s.minutes, 0),
          completed: s.done,
        });
      });
    });
    const mins = Math.max(Math.round((Date.now() - startedAt) / 60000), 1);
    const tz = activeTimeZone(state.profile);
    const todayKey = dateKeyFor(new Date(), tz);
    const matchingHabit = state.habits.find(
      (h) => h.kind === (dayType === 'strength' ? 'strength' : 'recovery') && h.isActive
    );

    updateState((prev) => {
      const nextLogs = { ...prev.habitLogs };
      if (matchingHabit) {
        nextLogs[`${matchingHabit.id}|${todayKey}`] = {
          habitID: matchingHabit.id,
          dateKey: todayKey,
          status: 'done',
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...prev,
        habitLogs: nextLogs,
        workouts: [
          {
            id: `wo-${Date.now()}`,
            date: new Date(startedAt).toISOString(),
            dayType,
            durationMinutes: mins,
            notes,
            sets: flatSets,
          },
          ...prev.workouts,
        ],
      };
    });
    setLogging(false);
  };

  const startTimer = (sec: number, openModal = true) => {
    setTimerSeconds(sec);
    setTimerLeft(sec);
    setTimerRunning(true);
    if (openModal) setShowTimer(true);
  };

  const styles = Object.keys(STYLE_BLURB) as TrainingStyle[];

  // Current week Mon..Sun split strip
  const tz = activeTimeZone(state.profile);
  const now = new Date();
  const todayKey = dateKeyFor(now, tz);
  const mondayOffset = (now.getDay() + 6) % 7; // Mon=0 .. Sun=6
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - mondayOffset + i,
      12,
      0,
      0
    );
    const key = dateKeyFor(d, tz);
    const dow = d.getDay();
    const expected: 'strength' | 'recovery' | 'rest' = [1, 3, 5].includes(dow)
      ? 'strength'
      : [2, 4, 6].includes(dow)
        ? 'recovery'
        : 'rest';
    const loggedSession = state.workouts.find((w) => dateKeyFor(new Date(w.date), tz) === key);
    const habitDone = state.habits.some(
      (h) =>
        (h.kind === 'strength' || h.kind === 'recovery') &&
        state.habitLogs[`${h.id}|${key}`]?.status === 'done'
    );
    return {
      key,
      label: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i],
      expected,
      done: Boolean(loggedSession || habitDone),
      isToday: key === todayKey,
    };
  });
  const weekDoneCount = weekDays.filter((d) => d.expected !== 'rest' && d.done).length;

  return (
    <div className="content">
      {/* Weekly Workout Split Strip */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between">
          <strong style={{ fontSize: 14 }}>This Week&apos;s Split</strong>
          <span className="small muted">{weekDoneCount} / 6 workouts done</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {weekDays.map((d) => (
            <div
              key={d.key}
              className="col"
              style={{
                alignItems: 'center',
                gap: 3,
                padding: '6px 2px',
                borderRadius: 10,
                background: d.done
                  ? 'var(--green-soft)'
                  : d.isToday
                    ? 'var(--accent-soft)'
                    : 'var(--surface-2)',
                border: d.isToday
                  ? '1.5px solid var(--accent)'
                  : d.done
                    ? '1px solid var(--green)'
                    : '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: d.isToday ? 'var(--accent)' : 'var(--text)',
                }}
              >
                {d.label}
              </span>
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 600,
                  color: d.done ? 'var(--green)' : 'var(--muted)',
                }}
              >
                {d.done
                  ? '✓'
                  : d.expected === 'strength'
                    ? 'Str'
                    : d.expected === 'recovery'
                      ? 'Rec'
                      : 'Rest'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card col" style={{ gap: 10 }}>
        <div className="segmented" style={{ width: '100%' }}>
          <button
            className={state.workoutLocation === 'gym' ? 'active' : ''}
            onClick={() => switchLocation('gym')}
          >
            <span className="row" style={{ justifyContent: 'center', gap: 6 }}>
              <Building2 size={14} /> Gym
            </span>
          </button>
          <button
            className={state.workoutLocation === 'home' ? 'active' : ''}
            onClick={() => switchLocation('home')}
          >
            <span className="row" style={{ justifyContent: 'center', gap: 6 }}>
              <Home size={14} /> Home
            </span>
          </button>
        </div>
        <div className="col" style={{ gap: 6 }}>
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
                  onClick={() => toggleGear(item.id)}
                  disabled={item.id === 'bodyweight'}
                >
                  <span className="gear-chip-dot">{active ? '✓' : ''}</span>
                  <span
                    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="divider" />
        <div className="segmented" style={{ width: '100%' }}>
          <button
            className={dayType === 'strength' ? 'active' : ''}
            onClick={() => setDayType('strength')}
          >
            Strength (M/W/F)
          </button>
          <button
            className={dayType === 'recovery' ? 'active' : ''}
            onClick={() => setDayType('recovery')}
          >
            Active Recovery (T/Th/S)
          </button>
        </div>
        <div className="small muted">
          {dayType === 'strength'
            ? '07:00–07:35 · Full-body circuit tailored to your selected equipment.'
            : '07:00–07:30 · Zone-2 cardio + mobility tailored to your selected equipment.'}
        </div>
      </div>

      {/* Today's Plan */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Today&apos;s Plan</h2>
          <button className="btn btn-sm" onClick={doShuffle}>
            <Shuffle size={14} /> Shuffle
          </button>
        </div>
        {plan.map((ex) => {
          const locked = lockedSet.has(ex.id);
          const last = lastPerf(ex.id);
          return (
            <div key={ex.id} className="habit-item row between">
              <div
                className="col"
                style={{ gap: 2, flex: 1, cursor: 'pointer' }}
                onClick={() => setSelectedExercise(ex)}
              >
                <strong style={{ fontSize: 14 }}>{ex.name}</strong>
                <span className="small muted">
                  {ex.defaultMinutes > 0
                    ? `${ex.defaultMinutes} min · ${ex.tempo}`
                    : `${ex.defaultSets} × ${ex.repRange}${ex.defaultLoadKg > 0 ? ` @ ${ex.defaultLoadKg} kg` : ' · BW'} · Rest ${ex.restSeconds}s`}
                </span>
                <span className="small muted">{ex.cues[0]}</span>
                {last && (
                  <span className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                    {last}
                  </span>
                )}
              </div>
              <div className="row" style={{ gap: 4 }}>
                <button
                  className="btn btn-sm"
                  title="Form diagram & video"
                  onClick={() => setSelectedExercise(ex)}
                >
                  <Video size={14} /> Guide
                </button>
                <button
                  className="btn-ghost"
                  aria-label={locked ? 'Unlock' : 'Lock favorite'}
                  onClick={() => toggleLock(ex.id)}
                >
                  {locked ? (
                    <Lock size={18} color="var(--orange)" />
                  ) : (
                    <Unlock size={18} color="var(--muted)" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
        <div className="row wrap" style={{ marginTop: 6 }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={startWorkout}>
            <Play size={16} /> Start &amp; Log
          </button>
          <button className="btn" onClick={() => setShowTimer(true)}>
            <Timer size={16} /> Rest Timer
          </button>
          <button className="btn" onClick={() => setShowLibrary((v) => !v)}>
            <BookOpen size={16} /> {showLibrary ? 'Hide' : 'Library'}
          </button>
        </div>
      </div>

      {/* Exercise Library */}
      {showLibrary && (
        <div className="card col" style={{ gap: 10 }}>
          <h2 style={{ margin: 0 }}>Exercise Library (Coach Styles)</h2>
          <input
            className="input"
            placeholder="Search exercises or muscles..."
            value={libSearch}
            onChange={(e) => setLibSearch(e.target.value)}
          />
          {styles.map((style) => {
            const list = EXERCISES.filter(
              (e) =>
                e.style === style &&
                matchesEquipment(e, state.workoutLocation, ownedSet) &&
                (!libSearch.trim() ||
                  e.name.toLowerCase().includes(libSearch.toLowerCase()) ||
                  e.muscles.toLowerCase().includes(libSearch.toLowerCase()))
            );
            if (!list.length) return null;
            return (
              <div key={style} className="col" style={{ gap: 4 }}>
                <strong style={{ fontSize: 13, color: 'var(--accent)' }}>{style}</strong>
                <span className="small muted">{STYLE_BLURB[style]}</span>
                {list.map((ex) => {
                  const locked = lockedSet.has(ex.id);
                  const inPlan = planIDs.includes(ex.id);
                  return (
                    <div key={ex.id} className="habit-item row between">
                      <div
                        className="col"
                        style={{ gap: 1, flex: 1, cursor: 'pointer' }}
                        onClick={() => setSelectedExercise(ex)}
                      >
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{ex.name}</span>
                        <span className="small muted">
                          {ex.muscles} · {ex.equipment}
                        </span>
                      </div>
                      <div className="row" style={{ gap: 4 }}>
                        <button
                          className={`btn btn-sm ${inPlan ? 'btn-primary' : ''}`}
                          onClick={() => {
                            updateState((prev) => {
                              const key =
                                ex.dayType === 'strength' ? 'strengthPlan' : 'recoveryPlan';
                              const cur = prev[key];
                              const next = cur.includes(ex.id)
                                ? cur.filter((id) => id !== ex.id)
                                : [...cur, ex.id];
                              return { ...prev, [key]: next };
                            });
                          }}
                        >
                          {inPlan ? 'In Plan' : '+ Plan'}
                        </button>
                        <button
                          className="btn btn-sm"
                          aria-label="Form guide"
                          onClick={() => setSelectedExercise(ex)}
                        >
                          <Video size={13} />
                        </button>
                        <button
                          className="btn-ghost"
                          aria-label={locked ? 'Unlock' : 'Lock favorite'}
                          onClick={() => toggleLock(ex.id)}
                        >
                          {locked ? (
                            <Lock size={16} color="var(--orange)" />
                          ) : (
                            <Unlock size={16} color="var(--muted)" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* History */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>Workout History</h2>
          <input
            className="input"
            style={{ width: 220, fontSize: 12 }}
            placeholder="Search date, type, notes..."
            value={histSearch}
            onChange={(e) => {
              setHistSearch(e.target.value);
              setHistPage(0);
            }}
          />
        </div>
        {(() => {
          const term = histSearch.toLowerCase().trim();
          const filtered = state.workouts.filter(
            (s) =>
              !term ||
              new Date(s.date).toLocaleDateString().toLowerCase().includes(term) ||
              s.dayType.toLowerCase().includes(term) ||
              (s.notes || '').toLowerCase().includes(term)
          );
          if (filtered.length === 0) return <div className="muted">No matching workouts.</div>;
          const totalPages = Math.max(1, Math.ceil(filtered.length / HIST_PAGE_SIZE));
          const page = Math.min(Math.max(histPage, 0), totalPages - 1);
          const pageItems = filtered.slice(page * HIST_PAGE_SIZE, (page + 1) * HIST_PAGE_SIZE);
          return (
            <div style={{ gap: 4 }}>
              {pageItems.map((s) => {
                const completed = s.sets.filter((x) => x.completed);
                const vol = completed.reduce((acc, x) => acc + x.reps * x.loadKg, 0);
                return (
                  <div key={s.id} className="habit-item row between">
                    <div className="col" style={{ gap: 2 }}>
                      <strong style={{ fontSize: 14 }}>
                        {s.dayType === 'strength' ? 'Strength' : 'Active Recovery'} ·{' '}
                        {new Date(s.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </strong>
                      <span className="small muted">
                        {completed.length} sets · {Math.round(vol)} kg volume · {s.durationMinutes}{' '}
                        min
                      </span>
                      {s.notes && <span className="small muted">{s.notes}</span>}
                    </div>
                    <button
                      className="btn-ghost"
                      aria-label="Delete workout"
                      onClick={() =>
                        updateState((p) => ({
                          ...p,
                          workouts: p.workouts.filter((w) => w.id !== s.id),
                        }))
                      }
                    >
                      <Trash2 size={16} color="var(--muted)" />
                    </button>
                  </div>
                );
              })}
              <div
                className="row wrap"
                style={{ justifyContent: 'center', gap: 6, marginTop: 8, fontSize: 12 }}
              >
                <button
                  className="btn btn-sm"
                  disabled={page <= 0}
                  onClick={() => setHistPage(page - 1)}
                >
                  Prev
                </button>
                <span className="small muted">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  className="btn btn-sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setHistPage(page + 1)}
                >
                  Next
                </button>
                <span className="small muted">({filtered.length} total)</span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Active Workout Logger Modal */}
      {logging &&
        (() => {
          const totalSets = drafts.reduce((s, d) => s + d.sets.length, 0);
          const doneSets = drafts.reduce((s, d) => s + d.sets.filter((x) => x.done).length, 0);
          const setPct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;
          return (
            <div className="modal-backdrop">
              <div className="modal-sheet">
                <div className="row between">
                  <h2 style={{ margin: 0 }}>
                    {dayType === 'strength' ? 'Guided Strength' : 'Guided Recovery'}
                  </h2>
                  <div className="row" style={{ gap: 6 }}>
                    <button
                      className={`chip ${autoRest ? 'active' : ''}`}
                      style={{ fontSize: 11, padding: '4px 8px' }}
                      onClick={() => setAutoRest((v) => !v)}
                      title="Auto-start rest timer when you check off a set"
                    >
                      <Timer size={12} /> Auto-Rest {autoRest ? 'ON' : 'OFF'}
                    </button>
                    <button className="btn btn-sm" onClick={() => setLogging(false)}>
                      Cancel
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={finishWorkout}>
                      Finish
                    </button>
                  </div>
                </div>

                {/* Sets Progress */}
                <div className="col" style={{ gap: 4 }}>
                  <div className="row between small">
                    <span className="muted">Session Progress</span>
                    <strong>
                      {doneSets} / {totalSets} sets ({setPct}%)
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${setPct}%`,
                        background: setPct === 100 ? 'var(--green)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>

                {/* Inline Rest Countdown Banner */}
                {(timerRunning || timerLeft === 0) && (
                  <div
                    className="row between"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: timerLeft === 0 ? 'var(--green-soft)' : 'var(--accent-soft)',
                      border: `1px solid ${timerLeft === 0 ? 'var(--green)' : 'var(--accent)'}`,
                    }}
                  >
                    <div className="row" style={{ gap: 8 }}>
                      <Timer size={16} color={timerLeft === 0 ? 'var(--green)' : 'var(--accent)'} />
                      <strong style={{ fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>
                        {timerLeft === 0
                          ? 'Rest Done — Next Set!'
                          : `Rest ${Math.floor(timerLeft / 60)}:${String(timerLeft % 60).padStart(2, '0')}`}
                      </strong>
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      {timerRunning && (
                        <button
                          className="btn btn-sm"
                          style={{ padding: '4px 8px', fontSize: 11.5 }}
                          onClick={() => setTimerLeft((t) => t + 15)}
                        >
                          +15s
                        </button>
                      )}
                      <button
                        className="btn btn-sm"
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerLeft(state.defaultRestSeconds);
                        }}
                      >
                        {timerLeft === 0 ? 'OK' : 'Skip'}
                      </button>
                    </div>
                  </div>
                )}

                {drafts.map((d, dIdx) => (
                  <div key={d.exercise.id} className="card col" style={{ gap: 8 }}>
                    <div className="row between">
                      <strong>{d.exercise.name}</strong>
                      <span className="small muted">
                        Rest {d.exercise.restSeconds || state.defaultRestSeconds}s
                      </span>
                    </div>
                    <span className="small" style={{ color: 'var(--accent)' }}>
                      {d.suggestion}
                    </span>
                    {d.sets.map((s, sIdx) => (
                      <div key={sIdx} className="row between" style={{ gap: 6 }}>
                        <span className="small muted" style={{ width: 22 }}>
                          #{sIdx + 1}
                        </span>
                        {d.exercise.defaultMinutes > 0 ? (
                          <input
                            className="input"
                            type="number"
                            style={{ width: 90 }}
                            value={s.minutes}
                            onChange={(e) => {
                              const v = Number(e.target.value) || 0;
                              setDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === dIdx
                                    ? {
                                        ...item,
                                        sets: item.sets.map((st, j) =>
                                          j === sIdx ? { ...st, minutes: v } : st
                                        ),
                                      }
                                    : item
                                )
                              );
                            }}
                          />
                        ) : (
                          <>
                            <input
                              className="input"
                              type="number"
                              style={{ width: 72 }}
                              value={s.reps}
                              onChange={(e) => {
                                const v = Number(e.target.value) || 0;
                                setDrafts((prev) =>
                                  prev.map((item, i) =>
                                    i === dIdx
                                      ? {
                                          ...item,
                                          sets: item.sets.map((st, j) =>
                                            j === sIdx ? { ...st, reps: v } : st
                                          ),
                                        }
                                      : item
                                  )
                                );
                              }}
                            />
                            <span className="small muted">reps</span>
                            <input
                              className="input"
                              type="number"
                              step="0.5"
                              style={{ width: 76 }}
                              value={s.loadKg}
                              onChange={(e) => {
                                const v = Number(e.target.value) || 0;
                                setDrafts((prev) =>
                                  prev.map((item, i) =>
                                    i === dIdx
                                      ? {
                                          ...item,
                                          sets: item.sets.map((st, j) =>
                                            j === sIdx ? { ...st, loadKg: v } : st
                                          ),
                                        }
                                      : item
                                  )
                                );
                              }}
                            />
                            <span className="small muted">kg</span>
                          </>
                        )}
                        <button
                          className="btn-ghost"
                          onClick={() => {
                            const nextDone = !s.done;
                            setDrafts((prev) =>
                              prev.map((item, i) =>
                                i === dIdx
                                  ? {
                                      ...item,
                                      sets: item.sets.map((st, j) =>
                                        j === sIdx ? { ...st, done: nextDone } : st
                                      ),
                                    }
                                  : item
                              )
                            );
                            if (nextDone && autoRest && d.exercise.defaultMinutes === 0) {
                              startTimer(d.exercise.restSeconds || state.defaultRestSeconds, false);
                            }
                          }}
                        >
                          {s.done ? (
                            <CheckCircle2 size={22} color="var(--green)" />
                          ) : (
                            <Circle size={22} color="var(--muted)" />
                          )}
                        </button>
                      </div>
                    ))}
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        setDrafts((prev) =>
                          prev.map((item, i) =>
                            i === dIdx
                              ? {
                                  ...item,
                                  sets: [
                                    ...item.sets,
                                    {
                                      ...(item.sets[item.sets.length - 1] ?? {
                                        reps: 10,
                                        loadKg: 0,
                                        minutes: 0,
                                      }),
                                      done: false,
                                    },
                                  ],
                                }
                              : item
                          )
                        )
                      }
                    >
                      <Plus size={14} /> Add Set
                    </button>
                  </div>
                ))}
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Notes (RPE, energy, form cues)..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          );
        })()}

      {/* Rest Timer Sheet */}
      {showTimer && (
        <div className="modal-backdrop" onClick={() => setShowTimer(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Rest Timer</h2>
              <button className="btn-ghost" aria-label="Close" onClick={() => setShowTimer(false)}>
                <X size={20} />
              </button>
            </div>
            <div
              style={{
                textAlign: 'center',
                fontSize: 48,
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {Math.floor(timerLeft / 60)}:{String(timerLeft % 60).padStart(2, '0')}
            </div>
            <div className="row wrap" style={{ justifyContent: 'center' }}>
              {[30, 45, 60, 90, 120, 180].map((sec) => (
                <button
                  key={sec}
                  className={`chip ${timerSeconds === sec ? 'active' : ''}`}
                  onClick={() => startTimer(sec)}
                >
                  {sec}s
                </button>
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (timerRunning) setTimerRunning(false);
                  else {
                    if (timerLeft === 0) setTimerLeft(timerSeconds);
                    setTimerRunning(true);
                  }
                }}
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                className="btn"
                onClick={() => {
                  setTimerLeft((t) => t + 15);
                  setTimerSeconds((t) => t + 15);
                }}
              >
                +15s
              </button>
              <button
                className="btn"
                onClick={() => updateState((p) => ({ ...p, defaultRestSeconds: timerSeconds }))}
              >
                Set Default
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Exercise Form & Video Guide Sheet */}
      {selectedExercise && (
        <div className="modal-backdrop" onClick={() => setSelectedExercise(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 style={{ margin: 0, flex: 1 }}>{selectedExercise.name}</h2>
              <button
                className="btn-ghost"
                aria-label="Close"
                onClick={() => setSelectedExercise(null)}
              >
                <X size={20} />
              </button>
            </div>
            <ExerciseVisual pattern={selectedExercise.pattern} name={selectedExercise.name} />
            <div className="grid-2">
              <div className="tile">
                <span className="tile-label">Sets &amp; Reps</span>
                <span className="tile-value" style={{ fontSize: 15 }}>
                  {selectedExercise.defaultMinutes > 0
                    ? `${selectedExercise.defaultMinutes} min`
                    : `${selectedExercise.defaultSets} × ${selectedExercise.repRange}`}
                </span>
              </div>
              <div className="tile">
                <span className="tile-label">Starting Weight</span>
                <span className="tile-value" style={{ fontSize: 15, color: 'var(--accent)' }}>
                  {selectedExercise.defaultLoadKg > 0
                    ? `${selectedExercise.defaultLoadKg} kg (${Math.round(selectedExercise.defaultLoadKg * 2.2)} lb)`
                    : selectedExercise.defaultMinutes > 0
                      ? 'Zone 2'
                      : 'Bodyweight'}
                </span>
              </div>
              <div className="tile">
                <span className="tile-label">Tempo &amp; Rest</span>
                <span className="tile-value" style={{ fontSize: 13 }}>
                  {selectedExercise.tempo}
                  {selectedExercise.restSeconds > 0 ? ` · ${selectedExercise.restSeconds}s` : ''}
                </span>
              </div>
              <div className="tile">
                <span className="tile-label">Equipment</span>
                <span className="tile-value" style={{ fontSize: 13 }}>
                  {selectedExercise.equipment}
                </span>
              </div>
            </div>
            <div className="card col" style={{ gap: 4 }}>
              <strong style={{ fontSize: 13, color: 'var(--accent)' }}>
                Trainer Progression Rule
              </strong>
              <span className="small">{selectedExercise.progressionRule}</span>
              <span className="small muted">
                <strong>Muscles:</strong> {selectedExercise.muscles}
              </span>
            </div>
            <div className="card col" style={{ gap: 6 }}>
              <h3 style={{ margin: 0 }}>Form Cues</h3>
              {selectedExercise.cues.map((c, i) => (
                <div key={i} className="small">
                  <strong>{i + 1}.</strong> {c}
                </div>
              ))}
            </div>
            <a
              className="btn btn-primary"
              href={exerciseVideoURL(selectedExercise)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <Video size={16} /> Watch Form Video on YouTube <ExternalLink size={14} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
