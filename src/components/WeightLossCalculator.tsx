import { useState } from 'react';
import { Target } from 'lucide-react';
import type { AppState } from '../types';

const KCAL_PER_KG = 7700; // calories in 1 kg of body fat

interface Props {
  state: AppState;
}

const FASTING_OPTIONS: { label: string; kgPerWeek: number; description: string }[] = [
  { label: 'Conservative (0.5 kg/week)', kgPerWeek: 0.5, description: 'Safest, most sustainable' },
  { label: 'Moderate (0.75 kg/week)', kgPerWeek: 0.75, description: 'Recommended balance' },
  { label: 'Aggressive (1.0 kg/week)', kgPerWeek: 1.0, description: 'Faster, needs discipline' },
  { label: 'Very Aggressive (1.25 kg/week)', kgPerWeek: 1.25, description: 'Hard, medical supervision advised' },
];

export function WeightLossCalculator({ state }: Props) {
  const latestWeight = state.weights
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .pop();
  const currentWeight = latestWeight?.weightKg ?? state.profile.startingWeightKg;
  const currentKg = state.profile.targetWeightKg;

  const weightToLose = currentWeight - currentKg;

  const [selectedRate, setSelectedRate] = useState(0.75);
  const weeksToReach = weightToLose / selectedRate;
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + weeksToReach * 7);

  const dailyDeficit = weightToLose > 0 ? (weightToLose * KCAL_PER_KG) / (weeksToReach * 7) : 0;
  const dailyCalories = Math.max(1200, state.profile.startingWeightKg * state.profile.activityFactor * 25 - dailyDeficit);
  const monthsToReach = weeksToReach / 4.33;

  const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  const presets = [
    { label: '10 kg in 2 months', kgPerWeek: 10 / 8.66 },
    { label: '20 kg in 4 months', kgPerWeek: 20 / 17.33 },
    { label: '5 kg in 1 month', kgPerWeek: 5 / 4.33 },
  ];

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div className="row between small" style={{ gap: 6 }}>
        <Target size={16} color="var(--red)" />
        <strong style={{ fontSize: 13 }}>Weight Loss Calculator</strong>
      </div>

      <div className="col" style={{ gap: 6 }}>
        <div className="grid-2" style={{ gap: 6 }}>
          <div className="tile">
            <span className="tile-label">Current Weight</span>
            <span className="tile-value">{currentWeight.toFixed(1)} kg</span>
          </div>
          <div className="col" style={{ gap: 4 }}>
            <label className="small muted">Target Weight (kg)</label>
            <span className="tile-value">{currentKg.toFixed(1)} kg</span>
          </div>
        </div>

        <div className="col" style={{ gap: 4 }}>
          <div className="row small" style={{ gap: 6, marginBottom: 4 }}>
            <span style={{ fontWeight: 600 }}>Weekly Loss Rate</span>
            <span className="badge" style={{ fontSize: 10 }}>{selectedRate} kg/week</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 4 }}>
            {FASTING_OPTIONS.map((o) => (
              <button
                key={o.label}
                className={`chip ${selectedRate === o.kgPerWeek ? 'active' : ''}`}
                onClick={() => setSelectedRate(o.kgPerWeek)}
                style={{ padding: '6px 4px', fontSize: 10.5 }}
              >
                {o.label.split(' ')[0]} ({o.label.split('(')[1]?.replace(')', '')})
              </button>
            ))}
          </div>
          <div className="small muted" style={{ marginTop: 2 }}>
            {FASTING_OPTIONS.find((o) => o.kgPerWeek === selectedRate)?.description}
          </div>
        </div>
      </div>

      <div className="col" style={{ gap: 6, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
        <div className="grid-3">
          <div className="tile">
            <span className="tile-label">Weight to Lose</span>
            <span className="tile-value">{weightToLose.toFixed(1)} kg</span>
          </div>
          <div className="tile">
            <span className="tile-label">Time to Reach</span>
            <span className="tile-value">{weeksToReach.toFixed(1)} wk</span>
            <span className="tile-sub">{monthsToReach.toFixed(1)} months</span>
          </div>
          <div className="tile">
            <span className="tile-label">Target Date</span>
            <span className="tile-value">{fmtDate(targetDate)}</span>
          </div>
        </div>

        <div className="row between small muted" style={{ marginTop: 4, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
          <span>Daily Calorie Deficit</span>
          <span style={{ fontWeight: 700 }}>{Math.round(dailyDeficit)} kcal/day</span>
        </div>
        <div className="row between small muted">
          <span>Daily Calorie Target</span>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{Math.round(dailyCalories)} kcal/day</span>
        </div>

        <div className="col" style={{ gap: 4, marginTop: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
          <div className="row small" style={{ gap: 6, marginBottom: 4 }}>
            <span style={{ fontWeight: 700 }}>Quick Targets</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {presets.map((p) => {
              const weeks = weightToLose / p.kgPerWeek;
              const date = new Date();
              date.setDate(date.getDate() + weeks * 7);
              return (
                <button
                  key={p.label}
                  className="btn btn-sm btn-ghost"
                  style={{ padding: '6px 8px', fontSize: 11, textAlign: 'left' }}
                  onClick={() => {
                    setSelectedRate(p.kgPerWeek);
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 700 }}>{p.label}</div>
                  <div style={{ fontSize: 9, color: 'var(--muted)' }}>
                    {weeks.toFixed(1)} wk • {fmtDate(date)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="row small muted" style={{ marginTop: 4, lineHeight: 1.4, padding: '6px 8px', background: 'var(--surface-2)', borderRadius: 8, border: '1px solid var(--border)' }}>
        💡 {weightToLose > 0
          ? `Create a ~${Math.round(dailyDeficit)} kcal/day deficit through food + exercise. Weigh yourself every morning and track weekly average.`
          : 'You are already at or below your target weight.'}
      </div>
    </div>
  );
}
