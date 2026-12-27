import { useState } from 'react';
import { Timer } from 'lucide-react';
import type { AppState, FastingEntry, FastingType } from '../types';
import { activeTimeZone, dateKeyFor } from '../data/seed';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const FASTING_TYPES: { id: FastingType; label: string; fastHours: number; eatHours: number }[] = [
  { id: '12:12', label: '12:12', fastHours: 12, eatHours: 12 },
  { id: '14:10', label: '14:10', fastHours: 14, eatHours: 10 },
  { id: '16:8', label: '16:8', fastHours: 16, eatHours: 8 },
  { id: '18:6', label: '18:6', fastHours: 18, eatHours: 6 },
  { id: '20:4', label: '20:4', fastHours: 20, eatHours: 4 },
  { id: '23:1', label: '23:1 (OMAD)', fastHours: 23, eatHours: 1 },
  { id: 'custom', label: 'Custom', fastHours: 16, eatHours: 8 },
];

const MINUTES_PER_HOUR = 60;

export function FastingTracker({ state, updateState }: Props) {
  const tz = activeTimeZone(state.profile);
  const todayKey = dateKeyFor(new Date(), tz);
  const [newFastType, setNewFastType] = useState<FastingType>('16:8');
  const [newStartHour, setNewStartHour] = useState(20);
  const [newStartMinute, setNewStartMinute] = useState(0);
  const [customFastHours, setCustomFastHours] = useState(16);

  const todaysFastings = state.fastings.filter((f) => f.dateKey === todayKey);
  const activeFasting = todaysFastings.find((f) => !f.completed);
  const completedToday = todaysFastings.filter((f) => f.completed).length;

  const formatTime = (mins: number) => {
    const h = Math.floor(mins / 60) % 12 || 12;
    const m = String(mins % 60).padStart(2, '0');
    const ampm = mins < 720 ? 'AM' : 'PM';
    return `${h}:${m} ${ampm}`;
  };

  const startFast = () => {
    const startMins = newStartHour * 60 + newStartMinute;
    const typeInfo = FASTING_TYPES.find((f) => f.id === newFastType)!;
    const endMins = startMins + typeInfo.fastHours * MINUTES_PER_HOUR;

    const entry: FastingEntry = {
      id: `fast-${Date.now()}`,
      dateKey: todayKey,
      type: newFastType,
      startMinutes: startMins,
      endMinutes: endMins > 1440 ? undefined : endMins,
      completed: false,
    };

    updateState((prev) => ({
      ...prev,
      fastings: [...prev.fastings, entry],
    }));
  };

  const endFast = (entry: FastingEntry) => {
    const now = new Date();
    const endMins = now.getHours() * 60 + now.getMinutes();
    updateState((prev) => ({
      ...prev,
      fastings: prev.fastings.map((f) =>
        f.id === entry.id ? { ...f, endMinutes: endMins, completed: true } : f
      ),
    }));
  };

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div className="row between small" style={{ gap: 6 }}>
        <Timer size={16} color="var(--orange)" />
        <strong style={{ fontSize: 13 }}>Fasting Tracker</strong>
      </div>

      {activeFasting && (
        <div className="tile" style={{ borderLeft: '4px solid var(--orange)', background: 'var(--orange-soft)' }}>
          <div className="row small" style={{ gap: 6, marginBottom: 6 }}>
            <span style={{ fontWeight: 700 }}>Active Fast</span>
            <span className="badge" style={{ fontSize: 10, background: 'var(--orange)', color: '#fff' }}>
              {activeFasting.type}
            </span>
          </div>
          <div className="row between small muted" style={{ fontSize: 11 }}>
            <span>Started</span>
            <span>{formatTime(activeFasting.startMinutes)}</span>
          </div>
          <div className="row between small muted" style={{ fontSize: 11 }}>
            <span>Target end</span>
            <span>{activeFasting.endMinutes ? formatTime(activeFasting.endMinutes) : 'Next day'}</span>
          </div>
          <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: 12, marginTop: 6 }} onClick={() => endFast(activeFasting)}>
            End Fast
          </button>
        </div>
      )}

      {!activeFasting && (
        <div className="col" style={{ gap: 6 }}>
          <div className="row small" style={{ gap: 6 }}>
            <span style={{ fontWeight: 700 }}>Start New Fast</span>
          </div>
          <div className="segmented" style={{ width: '100%' }}>
            {FASTING_TYPES.map((t) => (
              <button
                key={t.id}
                className={`chip ${newFastType === t.id ? 'active' : ''}`}
                onClick={() => {
                  setNewFastType(t.id);
                  if (t.id === 'custom') setCustomFastHours(16);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {newFastType === 'custom' && (
            <div className="row" style={{ gap: 6 }}>
              <input
                className="input"
                type="number"
                placeholder="Hours"
                value={String(customFastHours)}
                onChange={(e) => setCustomFastHours(Math.max(1, Math.min(48, Number(e.target.value) || 1)))}
                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
              />
            </div>
          )}
          <div className="row" style={{ gap: 6 }}>
            <input
              className="input"
              type="time"
              value={`${String(newStartHour).padStart(2, '0')}:${String(newStartMinute).padStart(2, '0')}`}
              onChange={(e) => {
                const [h, m] = e.target.value.split(':').map(Number);
                setNewStartHour(h);
                setNewStartMinute(m);
              }}
              style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
            />
          </div>
          <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: 12 }} onClick={startFast}>
            Start Fast
          </button>
        </div>
      )}

      {todaysFastings.length > 0 && (
        <div className="col" style={{ gap: 4, marginTop: 4 }}>
          <div className="row small" style={{ gap: 6 }}>
            <span style={{ fontWeight: 700 }}>Today</span>
            <span className="muted">{completedToday} completed</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {todaysFastings.map((f) => (
              <div key={f.id} className="tile" style={{ borderLeft: `4px solid ${f.completed ? 'var(--green)' : 'var(--orange)'}`, padding: '6px 8px' }}>
                <div className="row between small" style={{ marginBottom: 2 }}>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{f.type}</span>
                  <span className="badge" style={{ fontSize: 9, background: f.completed ? 'var(--green)' : 'var(--orange)', color: '#fff' }}>
                    {f.completed ? 'Done' : 'Active'}
                  </span>
                </div>
                <span className="muted" style={{ fontSize: 9.5 }}>
                  {formatTime(f.startMinutes)} → {f.endMinutes ? formatTime(f.endMinutes) : 'ongoing'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {todaysFastings.length > 0 && (
        <div className="row between small muted" style={{ marginTop: 4 }}>
          <span>Completed today</span>
          <span style={{ fontWeight: 700 }}>{completedToday}</span>
        </div>
      )}
    </div>
  );
}
