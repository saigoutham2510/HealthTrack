import { useState } from 'react';
import { Ruler, Trash2 } from 'lucide-react';
import type { AppState, BodyMeasurement } from '../types';
import { activeTimeZone, dateKeyFor } from '../data/seed';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const MEASUREMENT_TYPES: { id: keyof BodyMeasurement; label: string }[] = [
  { id: 'waistCm', label: 'Waist (cm)' },
  { id: 'neckCm', label: 'Neck (cm)' },
  { id: 'hipsCm', label: 'Hips (cm)' },
  { id: 'chestCm', label: 'Chest (cm)' },
  { id: 'thighCm', label: 'Thigh (cm)' },
];

export function BodyMeasurementChart({ state, updateState }: Props) {
  const tz = activeTimeZone(state.profile);
  const todayKey = dateKeyFor(new Date(), tz);
  const [newMeasurement, setNewMeasurement] = useState<Record<string, string>>({});
  const [selectedMetric, setSelectedMetric] = useState<keyof BodyMeasurement>('waistCm');

  const todaysMeasurement = state.measurements.find((m) => dateKeyFor(new Date(m.date), tz) === todayKey);

  const chartData = (metric: keyof BodyMeasurement) => {
    const sorted = [...state.measurements].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sorted.map((m) => ({ date: dateKeyFor(new Date(m.date), tz), value: Number(m[metric]) }));
  };

  const addMeasurement = () => {
    const values: Record<string, number> = {};
    let hasValue = false;
    for (const [key, val] of Object.entries(newMeasurement)) {
      const n = Number(val);
      if (!isNaN(n) && n > 0) {
        values[key] = n;
        hasValue = true;
      }
    }
    if (!hasValue) return;

    const entry: BodyMeasurement = {
      id: `meas-${Date.now()}`,
      date: new Date().toISOString(),
      waistCm: values.waistCm ?? 0,
      neckCm: values.neckCm ?? 0,
      hipsCm: values.hipsCm ?? 0,
      chestCm: values.chestCm ?? 0,
      thighCm: values.thighCm ?? 0,
    };

    updateState((prev) => ({
      ...prev,
      measurements: [entry, ...prev.measurements],
    }));
    setNewMeasurement({});
  };

  const deleteMeasurement = (id: string) => {
    updateState((prev) => ({
      ...prev,
      measurements: prev.measurements.filter((m) => m.id !== id),
    }));
  };

  const data = chartData(selectedMetric);
  const maxVal = Math.max(...data.map((d) => Number(d.value)), 1);
  const minVal = Math.min(...data.map((d) => Number(d.value)), 0);
  const range = maxVal - minVal || 1;

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div className="row between small" style={{ gap: 6 }}>
        <Ruler size={16} color="var(--blue)" />
        <strong style={{ fontSize: 13 }}>Body Measurements</strong>
      </div>

      <div className="col" style={{ gap: 6, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px' }}>
        <div className="row small" style={{ gap: 6, marginBottom: 6 }}>
          <span style={{ fontWeight: 700 }}>Log New Measurement</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {MEASUREMENT_TYPES.map((m) => (
            <div key={m.id} className="col" style={{ gap: 2 }}>
              <span className="muted" style={{ fontSize: 9 }}>{m.label.split(' ')[0]}</span>
              <input
                className="input"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={newMeasurement[m.id] || ''}
                onChange={(e) => setNewMeasurement({ ...newMeasurement, [m.id]: e.target.value })}
                style={{ padding: '6px 6px', fontSize: 11 }}
              />
            </div>
          ))}
        </div>
        <button
          className="btn btn-primary btn-sm"
          style={{ padding: '4px 10px', fontSize: 12 }}
          onClick={addMeasurement}
        >
          Save Measurement
        </button>
        {todaysMeasurement && (
          <div className="row small muted" style={{ marginTop: 4 }}>
            <span>Logged today</span>
            <span className="muted">{new Date(todaysMeasurement.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}
      </div>

      <div className="col" style={{ gap: 6, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
        <div className="row between small" style={{ gap: 6, marginBottom: 6 }}>
          <span style={{ fontWeight: 700 }}>Trend</span>
          <div className="segmented" style={{ width: 150 }}>
            {MEASUREMENT_TYPES.map((m) => (
              <button
                key={m.id}
                className={`chip ${selectedMetric === m.id ? 'active' : ''}`}
                onClick={() => setSelectedMetric(m.id)}
              >
                {m.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 140, display: 'flex', alignItems: 'flex-end', gap: 8, padding: '10px 4px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface-2)', overflowX: 'auto', minWidth: 200 }}>
          {data.map((d, i) => {
            const pct = ((Number(d.value) - minVal) / range) * 100;
            const isLast = i === data.length - 1;
            return (
              <div key={d.date} className="col" style={{ gap: 4, alignItems: 'flex-end', flex: 1, minWidth: 30 }}>
                <div style={{ height: `${pct}%`, background: isLast ? 'var(--accent)' : 'var(--border-strong)', borderRadius: '2px 2px 0 0', transition: 'height 0.3s ease' }} />
                <span className="muted" style={{ fontSize: 8, whiteSpace: 'nowrap', transform: 'rotate(-45deg)', transformOrigin: 'bottom right' }}>
                  {d.date}
                </span>
                <span className="small muted" style={{ fontSize: 10, fontWeight: 600 }}>
                  {Number(d.value).toFixed(1)}
                </span>
              </div>
            );
          })}
          {data.length === 0 && (
            <div className="col muted" style={{ alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              No data yet. Log your first measurement above.
            </div>
          )}
        </div>

        {data.length > 0 && (
          <div className="col" style={{ gap: 3, marginTop: 4 }}>
            {data.slice().reverse().slice(0, 5).map((d) => {
              const entry = state.measurements.find((m) => dateKeyFor(new Date(m.date), tz) === d.date);
              return (
                <div key={d.date} className="row between small" style={{ gap: 6, padding: '4px 6px', borderRadius: 6, background: 'var(--surface)' }}>
                  <span className="muted" style={{ fontSize: 10.5 }}>
                    {new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700 }}>{Number(d.value).toFixed(1)} cm</span>
                  <button className="btn-ghost" style={{ padding: 2 }} onClick={() => deleteMeasurement(entry!.id)}>
                    <Trash2 size={12} color="var(--muted)" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
