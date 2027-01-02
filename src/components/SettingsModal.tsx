import { useEffect, useRef, useState } from 'react';
import { X, Download, Upload, Bell, RotateCcw, Plus, Trash2, Calendar } from 'lucide-react';
import type { AppState, AppTheme, DietPreference, HabitBlock, Sex } from '../types';
import { defaultHabits, createInitialState, activeTimeZone, dateKeyFor } from '../data/seed';
import { formatMinutes, toDisplayWeight, fromDisplayWeight } from '../utils/analytics';
import {
  exportCSVBundle,
  exportJSONBackup,
  exportRoutineICS,
  exportAllCSV,
  parseWeightCSV,
} from '../utils/transfer';
import { APP_VERSION } from '../version';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
  onClose?: () => void;
  fullPage?: boolean;
}

const fmt1 = (n: number) => Number(n.toFixed(1)).toString();

export function SettingsModal({ state, updateState, onClose, fullPage = false }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [timeErrors, setTimeErrors] = useState<Record<string, string | null>>({});
  const [ageDraft, setAgeDraft] = useState(String(state.profile.age));
  const [heightDraft, setHeightDraft] = useState(String(state.profile.heightCm));
  const [startWtDraft, setStartWtDraft] = useState(
    fmt1(toDisplayWeight(state.profile.startingWeightKg, state.weightUnit))
  );
  const [targetWtDraft, setTargetWtDraft] = useState(
    fmt1(toDisplayWeight(state.profile.targetWeightKg, state.weightUnit))
  );
  const [paceMinDraft, setPaceMinDraft] = useState(String(state.profile.paceMinKgPerWeek));
  const [paceMaxDraft, setPaceMaxDraft] = useState(String(state.profile.paceMaxKgPerWeek));
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const weightLabel = state.weightUnit === 'kg' ? 'kg' : 'lbs';
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const weightCsvRef = useRef<HTMLInputElement>(null);

  // Re-format weight drafts when toggling KG <-> LBS
  useEffect(() => {
    setStartWtDraft(fmt1(toDisplayWeight(state.profile.startingWeightKg, state.weightUnit)));
    setTargetWtDraft(fmt1(toDisplayWeight(state.profile.targetWeightKg, state.weightUnit)));
  }, [state.weightUnit]);

  const parseDraftNum = (raw: string): number | null => {
    const cleaned = raw.trim().replace(',', '.');
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  };

  const requestNotifs = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      new Notification('HealthTrack', {
        body: 'Local routine reminders enabled (5-min heads-up + start time).',
      });
    }
  };

  const restoreJSON = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<AppState>;
      if (!parsed.profile || !Array.isArray(parsed.habits)) {
        throw new Error('Not a valid HealthTrack JSON backup.');
      }
      updateState((prev) => ({
        ...prev,
        ...parsed,
        profile: { ...prev.profile, ...parsed.profile },
      }));
      setMsg('JSON backup restored!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Restore failed.');
    }
  };

  const importWeights = async (file: File) => {
    try {
      const { added, message } = parseWeightCSV(await file.text(), state.weights);
      updateState((prev) => ({ ...prev, weights: [...prev.weights, ...added] }));
      setMsg(message);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'CSV import failed.');
    }
  };

  const addHabit = () => {
    const newBlock: HabitBlock = {
      id: `habit-${Date.now()}`,
      title: 'New Custom Habit',
      details: 'Tap to customize details.',
      kind: 'custom',
      startMinutes: 9 * 60,
      endMinutes: 9 * 60 + 15,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: state.habits.length + 1,
      isActive: true,
    };
    updateState((prev) => ({ ...prev, habits: [...prev.habits, newBlock] }));
  };

  const content = (
    <>
      {!fullPage && (
        <div className="row between">
          <h2 style={{ margin: 0 }}>Settings</h2>
          <button className="btn-ghost" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
      )}

      {/* Version */}
      <div
        className="row between small muted"
        style={{
          marginTop: 12,
          marginBottom: 16,
          paddingBottom: 10,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <span>HealthTrack</span>
        <span>v{APP_VERSION}</span>
      </div>

      {/* Appearance */}
      <div className="card col" style={{ gap: 10 }}>
        <h3 style={{ margin: 0 }}>Appearance &amp; Units</h3>
        <div className="segmented" style={{ width: '100%' }}>
          {(['system', 'light', 'dark'] as AppTheme[]).map((t) => (
            <button
              key={t}
              className={state.theme === t ? 'active' : ''}
              onClick={() => updateState((p) => ({ ...p, theme: t }))}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="segmented" style={{ width: '100%' }}>
          {(['kg', 'lbs'] as const).map((u) => (
            <button
              key={u}
              className={state.weightUnit === u ? 'active' : ''}
              onClick={() => updateState((p) => ({ ...p, weightUnit: u }))}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Baseline Profile */}
      <div className="card col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>Baseline Profile</h3>
        <div className="grid-2">
          <div className="col">
            <label className="small muted">Age</label>
            <input
              className="input"
              type="text"
              inputMode="numeric"
              value={ageDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setAgeDraft(raw);
                const n = parseDraftNum(raw);
                if (n !== null && n >= 13 && n <= 120) {
                  updateState((p) => ({ ...p, profile: { ...p.profile, age: Math.round(n) } }));
                }
              }}
              onBlur={() => {
                const n = parseDraftNum(ageDraft);
                if (n === null || n < 13 || n > 120) setAgeDraft(String(state.profile.age));
              }}
            />
          </div>
          <div className="col">
            <label className="small muted">Sex</label>
            <select
              className="input"
              value={state.profile.sex}
              onChange={(e) =>
                updateState((p) => ({
                  ...p,
                  profile: { ...p.profile, sex: e.target.value as Sex },
                }))
              }
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div className="col">
            <label className="small muted">Height (cm)</label>
            <input
              className="input"
              type="text"
              inputMode="decimal"
              value={heightDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setHeightDraft(raw);
                const n = parseDraftNum(raw);
                if (n !== null && n >= 100 && n <= 250) {
                  updateState((p) => ({ ...p, profile: { ...p.profile, heightCm: n } }));
                }
              }}
              onBlur={() => {
                const n = parseDraftNum(heightDraft);
                if (n === null || n < 100 || n > 250) setHeightDraft(String(state.profile.heightCm));
              }}
            />
          </div>
          <div className="col">
            <label className="small muted">Start Weight ({weightLabel})</label>
            <input
              className="input"
              type="text"
              inputMode="decimal"
              value={startWtDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setStartWtDraft(raw);
                const n = parseDraftNum(raw);
                if (n !== null) {
                  const kg = fromDisplayWeight(n, state.weightUnit);
                  if (kg >= 25 && kg <= 350) {
                    updateState((p) => {
                      const onlySeed = p.weights.length === 0 || p.weights.every((w) => w.source === 'seed');
                      const todayKey = dateKeyFor(new Date(), activeTimeZone(p.profile));
                      const todayIso = new Date().toISOString();
                      const nextWeights = onlySeed
                        ? [{ id: 'seed-1', date: todayIso, weightKg: kg, note: 'Starting weight', source: 'seed' as const }]
                        : p.weights.map((w) => (w.id === 'seed-1' ? { ...w, weightKg: kg } : w));
                      return {
                        ...p,
                        weights: nextWeights,
                        profile: {
                          ...p.profile,
                          startingWeightKg: kg,
                          startDate: onlySeed ? todayKey : p.profile.startDate,
                        },
                      };
                    });
                  }
                }
              }}
              onBlur={() => {
                const n = parseDraftNum(startWtDraft);
                const kg = n !== null ? fromDisplayWeight(n, state.weightUnit) : 0;
                if (n === null || kg < 25 || kg > 350) {
                  setStartWtDraft(fmt1(toDisplayWeight(state.profile.startingWeightKg, state.weightUnit)));
                }
              }}
            />
          </div>
          <div className="col">
            <label className="small muted">Target Weight ({weightLabel})</label>
            <input
              className="input"
              type="text"
              inputMode="decimal"
              value={targetWtDraft}
              onChange={(e) => {
                const raw = e.target.value;
                setTargetWtDraft(raw);
                const n = parseDraftNum(raw);
                if (n !== null) {
                  const kg = fromDisplayWeight(n, state.weightUnit);
                  if (kg >= 25 && kg <= 350) {
                    updateState((p) => ({ ...p, profile: { ...p.profile, targetWeightKg: kg } }));
                  }
                }
              }}
              onBlur={() => {
                const n = parseDraftNum(targetWtDraft);
                const kg = n !== null ? fromDisplayWeight(n, state.weightUnit) : 0;
                if (n === null || kg < 25 || kg > 350) {
                  setTargetWtDraft(fmt1(toDisplayWeight(state.profile.targetWeightKg, state.weightUnit)));
                }
              }}
            />
          </div>
          <div className="col">
            <label className="small muted">Diet Default</label>
            <select
              className="input"
              value={state.profile.diet}
              onChange={(e) =>
                updateState((p) => ({
                  ...p,
                  profile: { ...p.profile, diet: e.target.value as DietPreference },
                }))
              }
            >
              <option value="nonVeg">Telugu Non-Veg</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="vegetarian">Vegetarian</option>
            </select>
          </div>
          <div className="col">
            <label className="small muted">Start Date</label>
            <input
              className="input"
              type="date"
              value={state.profile.startDate}
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  updateState((p) => {
                    const startIso = new Date(`${val}T07:30:00`).toISOString();
                    const onlySeed = p.weights.length === 0 || p.weights.every((w) => w.source === 'seed');
                    const nextWeights = onlySeed
                      ? [{ id: 'seed-1', date: startIso, weightKg: p.profile.startingWeightKg, note: 'Starting weight', source: 'seed' as const }]
                      : p.weights.map((w) => (w.id === 'seed-1' ? { ...w, date: startIso } : w));
                    return {
                      ...p,
                      weights: nextWeights,
                      profile: { ...p.profile, startDate: val },
                    };
                  });
                }
              }}
            />
          </div>
          <div className="col">
            <label className="small muted">Target Pace (kg/wk)</label>
            <div className="row" style={{ gap: 6 }}>
              <input
                className="input"
                type="text"
                inputMode="decimal"
                style={{ padding: '10px 8px', textAlign: 'center' }}
                value={paceMinDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  setPaceMinDraft(raw);
                  const n = parseDraftNum(raw);
                  if (n !== null && n >= 0.1 && n <= 2.0) {
                    updateState((p) => ({ ...p, profile: { ...p.profile, paceMinKgPerWeek: n } }));
                  }
                }}
                onBlur={() => {
                  const n = parseDraftNum(paceMinDraft);
                  if (n === null || n < 0.1 || n > 2.0) setPaceMinDraft(String(state.profile.paceMinKgPerWeek));
                }}
              />
              <span className="small muted">–</span>
              <input
                className="input"
                type="text"
                inputMode="decimal"
                style={{ padding: '10px 8px', textAlign: 'center' }}
                value={paceMaxDraft}
                onChange={(e) => {
                  const raw = e.target.value;
                  setPaceMaxDraft(raw);
                  const n = parseDraftNum(raw);
                  if (n !== null && n >= 0.2 && n <= 2.5) {
                    updateState((p) => ({ ...p, profile: { ...p.profile, paceMaxKgPerWeek: n } }));
                  }
                }}
                onBlur={() => {
                  const n = parseDraftNum(paceMaxDraft);
                  if (n === null || n < 0.2 || n > 2.5) setPaceMaxDraft(String(state.profile.paceMaxKgPerWeek));
                }}
              />
            </div>
          </div>
        </div>
        <label className="row small">
          <input
            type="checkbox"
            checked={state.profile.useDeviceTimeZone}
            onChange={(e) =>
              updateState((p) => ({
                ...p,
                profile: { ...p.profile, useDeviceTimeZone: e.target.checked },
              }))
            }
          />
          Use device local time zone (unchecked = America/Chicago)
        </label>
      </div>

      {/* Notifications */}
      <div className="card col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>Local Reminders &amp; iPhone Alerts</h3>
        <label className="row small">
          <input
            type="checkbox"
            checked={state.notificationsEnabled}
            onChange={(e) => updateState((p) => ({ ...p, notificationsEnabled: e.target.checked }))}
          />
          Enable 5-min heads-up &amp; start alerts (while open / installed PWA)
        </label>
        <button className="btn btn-sm" onClick={requestNotifs}>
          <Bell size={14} /> Enable Browser / iOS PWA Notifications ({notifStatus})
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            exportRoutineICS(state);
            setMsg(
              'Downloaded HealthTrack-Routine.ics — tap it to add all 5-min-before alerts to iPhone Calendar.'
            );
          }}
        >
          <Calendar size={14} /> Add Routine to iPhone Calendar (.ics)
        </button>
        <div className="small muted">
          Best for iPhone lock-screen alerts: adds every active routine block (M/W/F Strength, T/T/S
          Recovery, 4 L Water, Meals &amp; Skincare) to Apple Calendar with 5-min-before
          notifications.
        </div>
      </div>

      {/* Routine Editor */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between">
          <h3 style={{ margin: 0 }}>Routine Blocks ({state.habits.length})</h3>
          <div className="row">
            <button className="btn btn-sm" onClick={addHabit}>
              <Plus size={14} /> Add
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => updateState((p) => ({ ...p, habits: defaultHabits() }))}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>
        {state.habits.map((h) => {
          const timeErr = timeErrors[h.id];
          return (
            <div
              key={h.id}
              className="habit-item row between"
              style={{ gap: 6, alignItems: 'center' }}
            >
              <input
                className="input"
                style={{ fontSize: 13, padding: '6px 8px', flex: 1 }}
                value={h.title}
                onChange={(e) =>
                  updateState((p) => ({
                    ...p,
                    habits: p.habits.map((x) =>
                      x.id === h.id ? { ...x, title: e.target.value } : x
                    ),
                  }))
                }
              />
              <div className="row" style={{ gap: 3, alignItems: 'center', minWidth: 150 }}>
                <input
                  className="input"
                  type="time"
                  style={{ width: 70, fontSize: 12, padding: '2px 6px' }}
                  value={formatMinutes(h.startMinutes)}
                  onChange={(e) => {
                    const [hh, mm] = e.target.value.split(':').map(Number);
                    if (hh == null || mm == null) return;
                    const start = hh * 60 + mm;
                    updateState((p) => ({
                      ...p,
                      habits: p.habits.map((x) =>
                        x.id === h.id
                          ? {
                              ...x,
                              startMinutes: start,
                              endMinutes: Math.max(x.endMinutes, start + 10),
                            }
                          : x
                      ),
                    }));
                    setTimeErrors((prev) => ({ ...prev, [h.id]: null }));
                  }}
                />
                <span className="small muted" style={{ fontSize: 11 }}>
                  –
                </span>
                <input
                  className="input"
                  type="time"
                  style={{ width: 70, fontSize: 12, padding: '2px 6px' }}
                  value={formatMinutes(h.endMinutes)}
                  onChange={(e) => {
                    const [hh, mm] = e.target.value.split(':').map(Number);
                    if (hh == null || mm == null) return;
                    const end = hh * 60 + mm;
                    updateState((p) => ({
                      ...p,
                      habits: p.habits.map((x) => (x.id === h.id ? { ...x, endMinutes: end } : x)),
                    }));
                    setTimeErrors((prev) => ({
                      ...prev,
                      [h.id]: end <= h.startMinutes ? 'End must be after start' : null,
                    }));
                  }}
                />
              </div>
              {timeErr && (
                <span
                  className="small"
                  style={{ color: 'var(--red)', fontSize: 11, whiteSpace: 'nowrap' }}
                >
                  {timeErr}
                </span>
              )}
              <button
                className="btn-ghost"
                onClick={() =>
                  updateState((p) => ({ ...p, habits: p.habits.filter((x) => x.id !== h.id) }))
                }
              >
                <Trash2 size={15} color="var(--muted)" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Data safety notice */}
      <div
        className="card col"
        style={{ gap: 8, border: '1px solid var(--border-strong)', borderRadius: 10 }}
      >
        <div
          className="row between small muted"
          style={{ padding: '8px 12px', background: 'var(--accent-soft)', borderRadius: 8 }}
        >
          <span>💾 Your data is safe across updates</span>
        </div>
        <div className="small muted" style={{ padding: '0 12px 12px 12px', lineHeight: 1.5 }}>
          HealthTrack stores everything in your browser's localStorage (weights, habits, profile,
          meals, check-ins). Deploying a new version only replaces the app code — it never deletes
          your data. You will not lose anything when the app updates.
        </div>
        <div className="small muted" style={{ padding: '0 12px 12px 12px' }}>
          Still, it's good practice to export a backup occasionally. You can restore it anytime
          using
          <strong>Restore JSON Backup</strong> below.
        </div>
        <div className="small muted" style={{ padding: '0 12px 12px 12px', color: 'var(--blue)' }}>
          📱 On iPhone: save your backup to Files / iCloud Drive so your data is safe even if you
          clear Safari data or get a new device.
        </div>
      </div>

      {/* Backup & Export */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between">
          <h3 style={{ margin: 0 }}>Backup, Export &amp; Import</h3>
          <span className="small muted">
            {state.lastBackupAt
              ? `Last backup: ${new Date(state.lastBackupAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
              : 'Not backed up yet'}
          </span>
        </div>
        {(!state.lastBackupAt ||
          (() => {
            const d = Date.now() - Date.parse(state.lastBackupAt);
            return d > 30 * 86400_000;
          })()) && (
          <div className="small" style={{ color: 'var(--orange)', marginBottom: 6 }}>
            ⚠️ No backup in the last 30 days — export a backup to be safe.
          </div>
        )}
        <button
          className="btn btn-primary"
          onClick={() => {
            const nowIso = new Date().toISOString();
            exportJSONBackup({ ...state, lastBackupAt: nowIso });
            updateState((p) => ({ ...p, lastBackupAt: nowIso, backupDismissedUntil: undefined }));
            setMsg('Exported JSON backup!');
          }}
        >
          <Download size={15} /> Export Full JSON Backup
        </button>
        <div className="row wrap">
          {(['weights', 'habits', 'drinks', 'workouts', 'measurements'] as const).map((k) => (
            <button key={k} className="btn btn-sm" onClick={() => exportCSVBundle(state, k)}>
              CSV: {k}
            </button>
          ))}
        </div>
        <button
          className="btn btn-sm btn-primary"
          style={{ width: '100%', marginTop: 4 }}
          onClick={() => {
            exportAllCSV(state);
            setMsg('Exporting all CSVs…');
          }}
        >
          <Download size={14} /> Export All CSVs
        </button>
        <div className="divider" />
        <input
          ref={jsonInputRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) restoreJSON(f);
            e.target.value = '';
          }}
        />
        <input
          ref={weightCsvRef}
          type="file"
          accept=".csv,.txt"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importWeights(f);
            e.target.value = '';
          }}
        />
        <div className="row wrap">
          <button className="btn btn-sm" onClick={() => jsonInputRef.current?.click()}>
            <Upload size={14} /> Restore JSON Backup
          </button>
          <button className="btn btn-sm" onClick={() => weightCsvRef.current?.click()}>
            <Upload size={14} /> Import Weight CSV
          </button>
        </div>
        {msg && (
          <div className="small" style={{ color: 'var(--green)' }}>
            {msg}
          </div>
        )}
        <div className="small muted">
          Zero database, zero backend, zero login. Everything stays on your device in localStorage.
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card col" style={{ gap: 8, marginTop: 12 }}>
        <h3 style={{ margin: 0 }}>Danger Zone</h3>
        <button
          className="btn btn-sm btn-danger"
          style={{ width: '100%' }}
          onClick={() => {
            if (
              !window.confirm(
                'This will permanently erase ALL your data (profile, weights, habits, workouts, meals, check-ins, backups). It cannot be undone. Continue?'
              )
            )
              return;
            const typed = window.prompt('Type RESET to confirm a full data reset:');
            if (typed !== 'RESET') return;
            updateState(() => createInitialState());
            setMsg('All data reset to defaults.');
          }}
        >
          Reset All Data
        </button>
      </div>
    </>
  );

  return fullPage ? (
    <div style={{ gap: 0 }} onClick={(e) => e.stopPropagation()}>
      {content}
    </div>
  ) : (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
}
