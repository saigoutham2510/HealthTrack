import { useRef, useState } from 'react';
import { X, Download, Upload, Bell, RotateCcw, Plus, Trash2, Calendar } from 'lucide-react';
import type { AppState, AppTheme, DietPreference, HabitBlock, Sex } from '../types';
import { defaultHabits } from '../data/seed';
import { formatMinutes } from '../utils/analytics';
import { exportCSVBundle, exportJSONBackup, exportRoutineICS, parseWeightCSV } from '../utils/transfer';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
  onClose: () => void;
}

export function SettingsModal({ state, updateState, onClose }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const weightCsvRef = useRef<HTMLInputElement>(null);

  const requestNotifs = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      new Notification('HealthTrack', { body: 'Local routine reminders enabled (5-min heads-up + start time).' });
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

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Settings</h2>
          <button className="btn-ghost" onClick={onClose}>
            <X size={20} />
          </button>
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
                type="number"
                value={state.profile.age}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, age: Number(e.target.value) || 33 } }))
                }
              />
            </div>
            <div className="col">
              <label className="small muted">Sex</label>
              <select
                className="input"
                value={state.profile.sex}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, sex: e.target.value as Sex } }))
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
                type="number"
                value={state.profile.heightCm}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, heightCm: Number(e.target.value) || 173 } }))
                }
              />
            </div>
            <div className="col">
              <label className="small muted">Start Weight (kg)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={state.profile.startingWeightKg}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, startingWeightKg: Number(e.target.value) || 99 } }))
                }
              />
            </div>
            <div className="col">
              <label className="small muted">Target Weight (kg)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={state.profile.targetWeightKg}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, targetWeightKg: Number(e.target.value) || 75 } }))
                }
              />
            </div>
            <div className="col">
              <label className="small muted">Diet Default</label>
              <select
                className="input"
                value={state.profile.diet}
                onChange={(e) =>
                  updateState((p) => ({ ...p, profile: { ...p.profile, diet: e.target.value as DietPreference } }))
                }
              >
                <option value="nonVeg">Telugu Non-Veg</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="vegetarian">Vegetarian</option>
              </select>
            </div>
          </div>
          <label className="row small">
            <input
              type="checkbox"
              checked={state.profile.useDeviceTimeZone}
              onChange={(e) =>
                updateState((p) => ({ ...p, profile: { ...p.profile, useDeviceTimeZone: e.target.checked } }))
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
              setMsg('Downloaded HealthTrack-Routine.ics — tap it to add all 5-min-before alerts to iPhone Calendar.');
            }}
          >
            <Calendar size={14} /> Add Routine to iPhone Calendar (.ics)
          </button>
          <div className="small muted">
            Best for iPhone lock-screen alerts: adds every active routine block (M/W/F Strength, T/T/S Recovery, 4 L Water, Meals &amp; Skincare) to Apple Calendar with 5-min-before notifications.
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
          {state.habits.map((h) => (
            <div key={h.id} className="habit-item row between" style={{ gap: 6 }}>
              <input
                className="input"
                style={{ fontSize: 13, padding: '6px 8px' }}
                value={h.title}
                onChange={(e) =>
                  updateState((p) => ({
                    ...p,
                    habits: p.habits.map((x) => (x.id === h.id ? { ...x, title: e.target.value } : x)),
                  }))
                }
              />
              <span className="small muted" style={{ whiteSpace: 'nowrap' }}>
                {formatMinutes(h.startMinutes)}
              </span>
              <button
                className="btn-ghost"
                onClick={() => updateState((p) => ({ ...p, habits: p.habits.filter((x) => x.id !== h.id) }))}
              >
                <Trash2 size={15} color="var(--muted)" />
              </button>
            </div>
          ))}
        </div>

        {/* Backup & Export */}
        <div className="card col" style={{ gap: 8 }}>
          <div className="row between">
            <h3 style={{ margin: 0 }}>Backup, Export &amp; Import</h3>
            <span className="small muted">
              {state.lastBackupAt
                ? `Saved ${new Date(state.lastBackupAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                : 'Not backed up yet'}
            </span>
          </div>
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
          {msg && <div className="small" style={{ color: 'var(--green)' }}>{msg}</div>}
          <div className="small muted">
            Zero database, zero backend, zero login. Everything stays on your device in localStorage.
          </div>
        </div>
      </div>
    </div>
  );
}
