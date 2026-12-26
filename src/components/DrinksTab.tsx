import { useState } from 'react';
import { Plus, Minus, Trash2, Shield, AlertTriangle, X, CheckCircle2, Circle } from 'lucide-react';
import type { AppState, DrinkType } from '../types';
import { DRINK_META, WATER_SCHEDULE_4L, activeTimeZone, dateKeyFor } from '../data/seed';
import { alcoholFreeStreak, lastNDays } from '../utils/analytics';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const DRINK_TYPES = Object.keys(DRINK_META) as DrinkType[];

export function DrinksTab({ state, updateState }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [quickQty, setQuickQty] = useState(1);
  const [type, setType] = useState<DrinkType>('water');
  const [count, setCount] = useState(1);
  const [volumeML, setVolumeML] = useState(500);
  const [kcal, setKcal] = useState(0);
  const [isAlcohol, setIsAlcohol] = useState(false);
  const [note, setNote] = useState('');

  const tz = activeTimeZone(state.profile);
  const todayKey = dateKeyFor(new Date(), tz);
  const todayDrinks = state.drinks.filter((d) => dateKeyFor(new Date(d.date), tz) === todayKey);

  const waterML = todayDrinks
    .filter((d) => d.type === 'water' || d.type === 'electrolytes')
    .reduce((s, d) => s + d.volumeML * d.count, 0);
  const totalCount = todayDrinks.reduce((s, d) => s + d.count, 0);
  const totalKcal = todayDrinks.reduce((s, d) => s + d.kcal * d.count, 0);
  const alcoholToday = todayDrinks.some((d) => d.isAlcohol && d.count > 0);
  const streak = alcoholFreeStreak(state.drinks, state.profile.startDate, tz);

  const quickAdd = (t: DrinkType, qtyOverride?: number) => {
    const qty = Math.max(1, qtyOverride ?? quickQty);
    const meta = DRINK_META[t];
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    updateState((prev) => {
      const nextLogs = { ...prev.habitLogs };
      if (t === 'water') {
        for (const h of prev.habits) {
          if (h.kind === 'water' && h.isActive && nowMin >= h.startMinutes - 30 && nowMin <= h.endMinutes + 60) {
            nextLogs[`${h.id}|${todayKey}`] = {
              habitID: h.id,
              dateKey: todayKey,
              status: 'done',
              updatedAt: now.toISOString(),
            };
          }
        }
      }
      return {
        ...prev,
        habitLogs: nextLogs,
        drinks: [
          {
            id: `dr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            date: now.toISOString(),
            type: t,
            count: qty,
            volumeML: meta.defaultVolumeML,
            kcal: meta.defaultKcal,
            isAlcohol: meta.isAlcohol,
            note: '',
          },
          ...prev.drinks,
        ],
      };
    });
    if (qtyOverride === undefined && quickQty !== 1) setQuickQty(1);
  };

  const updateDrinkCount = (id: string, delta: number) => {
    updateState((prev) => ({
      ...prev,
      drinks: prev.drinks
        .map((d) => (d.id === id ? { ...d, count: d.count + delta } : d))
        .filter((d) => d.count > 0),
    }));
  };

  const saveCustom = () => {
    updateState((prev) => ({
      ...prev,
      drinks: [
        {
          id: `dr-${Date.now()}`,
          date: new Date().toISOString(),
          type,
          count: Math.max(count, 1),
          volumeML: Math.max(volumeML, 0),
          kcal: Math.max(kcal, 0),
          isAlcohol,
          note: note.trim(),
        },
        ...prev.drinks,
      ],
    }));
    setNote('');
    setShowAdd(false);
  };

  // 7-day stacked bar chart data
  const days = lastNDays(7);
  const dayData = days.map((d) => {
    const k = dateKeyFor(d, tz);
    const items = state.drinks.filter((x) => dateKeyFor(new Date(x.date), tz) === k);
    const byType = DRINK_TYPES.map((t) => ({
      type: t,
      ml: items.filter((x) => x.type === t).reduce((s, x) => s + x.volumeML * x.count, 0),
    })).filter((x) => x.ml > 0);
    const total = byType.reduce((s, x) => s + x.ml, 0);
    return { date: d, key: k, byType, total };
  });
  const maxDayML = Math.max(state.waterGoalML, ...dayData.map((d) => d.total), 1000);

  return (
    <div className="content">
      {/* Summary */}
      <div className="card col" style={{ gap: 10 }}>
        <div className="row between">
          <div>
            <div className="small muted">Hydration Today</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>
              {waterML} / {state.waterGoalML} mL
            </div>
          </div>
          <div className="row" style={{ gap: 4 }}>
            <button
              className="btn btn-sm"
              onClick={() => updateState((p) => ({ ...p, waterGoalML: Math.max(1000, p.waterGoalML - 250) }))}
            >
              −250
            </button>
            <button
              className="btn btn-sm"
              onClick={() => updateState((p) => ({ ...p, waterGoalML: Math.min(6000, p.waterGoalML + 250) }))}
            >
              +250
            </button>
          </div>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${Math.min((waterML / Math.max(state.waterGoalML, 1)) * 100, 100)}%`, background: 'var(--blue)' }}
          />
        </div>
        <div className="grid-3">
          <div className="tile">
            <span className="tile-label">Drinks</span>
            <span className="tile-value">{totalCount}</span>
          </div>
          <div className="tile">
            <span className="tile-label">Liquid kcal</span>
            <span className="tile-value" style={{ color: totalKcal > 0 ? 'var(--orange)' : 'var(--green)' }}>
              {totalKcal}
            </span>
          </div>
          <div className="tile">
            <span className="tile-label">Alcohol-Free</span>
            <span className="tile-value" style={{ color: alcoholToday ? 'var(--red)' : 'var(--green)' }}>
              {streak.current} d
            </span>
            <span className="tile-sub">best {streak.longest} d</span>
          </div>
        </div>
        {alcoholToday ? (
          <div className="row small" style={{ color: 'var(--red)' }}>
            <AlertTriangle size={15} /> Alcohol logged today — back on track tomorrow.
          </div>
        ) : (
          <div className="row small muted">
            <Shield size={15} /> Guardrail active: Alcohol pause &amp; zero liquid calories.
          </div>
        )}
      </div>

      {/* 4L Hydration Schedule */}
      <div className="card col" style={{ gap: 6 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>4 L Hydration Schedule</h2>
          <button className="btn btn-primary btn-sm" onClick={() => quickAdd('water', 1)}>
            +500 mL
          </button>
        </div>
        <div className="small muted">8 × 500 mL checkpoints · taper after 19:30 for uninterrupted sleep</div>
        {WATER_SCHEDULE_4L.map((slot) => {
          const reached = waterML >= slot.cumulativeML;
          return (
            <div key={slot.time} className="habit-item row between small">
              <div className="row" style={{ gap: 8 }}>
                {reached ? (
                  <CheckCircle2 size={17} color="var(--green)" />
                ) : (
                  <Circle size={17} color="var(--muted)" />
                )}
                <div>
                  <strong>{slot.time}</strong> · {slot.label}
                </div>
              </div>
              <span style={{ color: reached ? 'var(--green)' : 'var(--muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {(slot.cumulativeML / 1000).toFixed(1)} L
              </span>
            </div>
          );
        })}
      </div>

      {/* Quick Add */}
      <div className="card col" style={{ gap: 10 }}>
        <div className="row between" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>Quick Add</h2>
          <div className="row" style={{ gap: 6 }}>
            <div
              className="row"
              style={{
                gap: 4,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '2px 4px',
              }}
            >
              <span className="small muted" style={{ paddingLeft: 4, fontSize: 11.5 }}>Qty</span>
              <button
                className="btn-ghost"
                style={{ padding: 4 }}
                disabled={quickQty <= 1}
                onClick={() => setQuickQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quick add quantity"
              >
                <Minus size={13} />
              </button>
              <strong style={{ minWidth: 16, textAlign: 'center', fontSize: 13 }}>{quickQty}</strong>
              <button
                className="btn-ghost"
                style={{ padding: 4 }}
                onClick={() => setQuickQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quick add quantity"
              >
                <Plus size={13} />
              </button>
            </div>
            <button className="btn btn-sm" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Custom
            </button>
          </div>
        </div>
        <div className="grid-2">
          {DRINK_TYPES.map((t) => {
            const m = DRINK_META[t];
            return (
              <button
                key={t}
                className="btn"
                style={{
                  justifyContent: 'space-between',
                  background: m.isAlcohol ? 'var(--red-soft)' : 'var(--surface-2)',
                  color: m.isAlcohol ? 'var(--red)' : 'var(--text)',
                }}
                onClick={() => quickAdd(t)}
              >
                <span style={{ fontSize: 13 }}>
                  {quickQty > 1 ? `${quickQty}× ` : ''}
                  {m.label}
                </span>
                <span className="small muted">{m.defaultVolumeML * quickQty}mL</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7-Day Breakdown Chart */}
      <div className="card col" style={{ gap: 10 }}>
        <h2 style={{ margin: 0 }}>Last 7 Days (mL)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, alignItems: 'end', height: 150, paddingTop: 12 }}>
          {dayData.map((d) => (
            <div key={d.key} className="col" style={{ alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 4 }}>
              <div
                style={{
                  width: '100%',
                  maxWidth: 32,
                  height: `${Math.max((d.total / maxDayML) * 110, d.total > 0 ? 6 : 2)}px`,
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  borderRadius: 6,
                  overflow: 'hidden',
                  background: d.total === 0 ? 'var(--surface-2)' : 'transparent',
                }}
              >
                {d.byType.map((seg) => (
                  <div
                    key={seg.type}
                    style={{
                      height: `${(seg.ml / Math.max(d.total, 1)) * 100}%`,
                      background: DRINK_META[seg.type].color,
                    }}
                  />
                ))}
              </div>
              <span className="small muted">
                {d.date.toLocaleDateString(undefined, { weekday: 'narrow' })}
              </span>
            </div>
          ))}
        </div>
        <div className="row wrap small muted" style={{ gap: 10 }}>
          {DRINK_TYPES.filter((t) => state.drinks.some((d) => d.type === t)).map((t) => (
            <span key={t} className="row" style={{ gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: DRINK_META[t].color, display: 'inline-block' }} />
              {DRINK_META[t].label}
            </span>
          ))}
        </div>
      </div>

      {/* Today's Log */}
      <div className="card col" style={{ gap: 4 }}>
        <h2 style={{ margin: 0 }}>Today&apos;s Log</h2>
        {todayDrinks.length === 0 && <div className="muted">Nothing logged yet today.</div>}
        {todayDrinks.map((d) => (
          <div key={d.id} className="habit-item row between" style={{ gap: 8 }}>
            <div className="col" style={{ gap: 2, minWidth: 0, flex: 1 }}>
              <strong style={{ fontSize: 14, color: d.isAlcohol ? 'var(--red)' : 'var(--text)' }}>
                {d.count}× {DRINK_META[d.type].label}
              </strong>
              <span className="small muted">
                {d.volumeML * d.count} mL · {d.kcal * d.count} kcal
                {d.isAlcohol ? ' · alcohol' : ''}
                {d.note ? ` · ${d.note}` : ''}
                {' · '}
                {new Date(d.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="row" style={{ gap: 4, flexShrink: 0 }}>
              <div
                className="row"
                style={{
                  gap: 2,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '2px 3px',
                }}
              >
                <button
                  className="btn-ghost"
                  style={{ padding: 5 }}
                  onClick={() => updateDrinkCount(d.id, -1)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} />
                </button>
                <strong style={{ minWidth: 18, textAlign: 'center', fontSize: 13 }}>{d.count}</strong>
                <button
                  className="btn-ghost"
                  style={{ padding: 5 }}
                  onClick={() => updateDrinkCount(d.id, 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={13} />
                </button>
              </div>
              <button
                className="btn-ghost"
                onClick={() => updateState((p) => ({ ...p, drinks: p.drinks.filter((x) => x.id !== d.id) }))}
                aria-label="Delete drink"
              >
                <Trash2 size={15} color="var(--muted)" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Entry Modal */}
      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Log Drink</h2>
              <button className="btn-ghost" onClick={() => setShowAdd(false)}>
                <X size={20} />
              </button>
            </div>
            <select
              className="input"
              value={type}
              onChange={(e) => {
                const next = e.target.value as DrinkType;
                setType(next);
                setVolumeML(DRINK_META[next].defaultVolumeML);
                setKcal(DRINK_META[next].defaultKcal);
                setIsAlcohol(DRINK_META[next].isAlcohol);
              }}
            >
              {DRINK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {DRINK_META[t].label}
                </option>
              ))}
            </select>
            <div className="grid-3">
              <div className="col">
                <label className="small muted">Count</label>
                <input className="input" type="number" min={1} value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} />
              </div>
              <div className="col">
                <label className="small muted">mL each</label>
                <input className="input" type="number" min={0} value={volumeML} onChange={(e) => setVolumeML(Number(e.target.value) || 0)} />
              </div>
              <div className="col">
                <label className="small muted">kcal each</label>
                <input className="input" type="number" min={0} value={kcal} onChange={(e) => setKcal(Number(e.target.value) || 0)} />
              </div>
            </div>
            <label className="row small">
              <input type="checkbox" checked={isAlcohol} onChange={(e) => setIsAlcohol(e.target.checked)} />
              Contains alcohol
            </label>
            <input className="input" placeholder="Optional note" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-primary" onClick={saveCustom}>
              Save Drink
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
