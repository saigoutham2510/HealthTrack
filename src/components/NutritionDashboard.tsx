import React, { useMemo, useState, useCallback } from 'react';
import { Droplets, Flame } from 'lucide-react';
import type { AppState } from '../types';
import { activeTimeZone, dateKeyFor } from '../data/seed';
import { MacroMicroExplainer } from './MacroMicroExplainer';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const WATER_CUP_ML = 250; // one "cup" = 250 mL

const MACRO_COLORS: Record<'protein' | 'carbs' | 'fat', string> = {
  protein: 'var(--accent)',
  carbs: 'var(--orange)',
  fat: 'var(--blue)',
};

export const NutritionDashboard = React.memo(function NutritionDashboard({ state, updateState }: Props) {
  const tz = activeTimeZone(state.profile);
  const todayKey = dateKeyFor(new Date(), tz);
  const [waterInput, setWaterInput] = useState('');

  // Expensive computations memoized — only recompute when relevant state changes
  const todayDrinks = useMemo(
    () =>
      state.drinks.filter(
        (d) =>
          dateKeyFor(new Date(d.date), tz) === todayKey &&
          (d.type === 'water' || d.type === 'electrolytes')
      ),
    [state.drinks, tz, todayKey]
  );

  const todayWaterML = useMemo(
    () => todayDrinks.reduce((s, d) => s + d.volumeML * d.count, 0),
    [todayDrinks]
  );

  const cups = useMemo(() => Math.round(todayWaterML / WATER_CUP_ML), [todayWaterML]);
  const goalCups = useMemo(() => Math.round(state.waterGoalML / WATER_CUP_ML), [
    state.waterGoalML,
  ]);
  const pct = useMemo(() => Math.min(1, todayWaterML / state.waterGoalML), [
    todayWaterML,
    state.waterGoalML,
  ]);

  const todayMeals = useMemo(() => state.mealLogs?.[todayKey] ?? [], [
    state.mealLogs,
    todayKey,
  ]);

  const totals = useMemo(
    () =>
      todayMeals.reduce(
        (acc, m) => ({
          protein: acc.protein + m.proteinG,
          carbs: acc.carbs + m.carbsG,
          fat: acc.fat + m.fatG,
          fiber: acc.fiber + m.fiberG,
          sugar: acc.sugar + m.sugarG,
          sodium: acc.sodium + m.sodiumMg,
          kcal: acc.kcal + m.kcal,
        }),
        { protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, kcal: 0 }
      ),
    [todayMeals]
  );

  const weightKg = state.profile.startingWeightKg;
  const proteinTarget = Math.round(weightKg * state.profile.proteinMinGPerKg);
  const kcalTarget = Math.round(
    (state.profile.startingWeightKg * state.profile.activityFactor * 25) / 1.1 // rough maintenance target
  );

  const addWater = useCallback(() => {
    const ml = Number(waterInput.replace(',', '.'));
    if (!Number.isFinite(ml) || ml <= 0) return;
    updateState((prev) => ({
      ...prev,
      drinks: [
        {
          id: `dr-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'water',
          count: 1,
          volumeML: ml,
          kcal: 0,
          isAlcohol: false,
          note: 'Quick log',
        },
        ...prev.drinks,
      ],
    }));
    setWaterInput('');
  }, [waterInput, updateState]);

  const macroBar = (label: string, key: 'protein' | 'carbs' | 'fat', target: number) => {
    const val = totals[key];
    const pct = Math.min(1, target > 0 ? val / target : 0);
    return (
      <div key={key} className="col" style={{ gap: 4 }}>
        <div className="row between small">
          <span>{label}</span>
          <span>{Math.round(val)}g / {target}g</span>
        </div>
        <div
          className="progress-track"
          style={{ height: 10, width: '100%' }}
        >
          <div
            className="progress-fill"
            style={{
              width: `${pct * 100}%`,
              background: MACRO_COLORS[key],
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        <div className="small muted">{pct >= 1 ? 'Goal met' : `${Math.max(0, target - val)}g to go`}</div>
      </div>
    );
  };

  return (
    <div className="card col" style={{ gap: 10 }}>
      {/* Water Tracker */}
      <div className="row between" style={{ gap: 8 }}>
        <div className="col" style={{ gap: 2, flex: 1 }}>
          <div className="row small" style={{ gap: 6 }}>
            <Droplets size={16} color="var(--blue)" />
            <strong>Water Intake</strong>
          </div>
          <span className="muted">
            {todayWaterML} mL / {state.waterGoalML} mL ({cups} / {goalCups} cups)
          </span>
        </div>
        <div className="row" style={{ gap: 6, alignItems: 'center' }}>
          <input
            className="input"
            type="number"
            inputMode="numeric"
            placeholder="mL"
            value={waterInput}
            onChange={(e) => setWaterInput(e.target.value)}
            style={{ flex: 1, padding: '6px 8px', fontSize: 13 }}
          />
          <button
            className="btn btn-primary btn-sm"
            style={{ padding: '6px 10px', fontSize: 12 }}
            onClick={addWater}
          >
            Add
          </button>
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)',
          gap: 4,
          marginTop: 4,
        }}
      >
        {Array.from({ length: goalCups }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 16,
              borderRadius: 4,
              background: i < cups ? 'var(--blue)' : 'rgba(15, 23, 42, 0.08)',
              border: '1px solid var(--border)',
              opacity: i < cups ? 1 : 0.4,
            }}
          />
        ))}
      </div>
      <div className="row small muted" style={{ marginTop: 4, justifyContent: 'center' }}>
        {pct >= 1 ? '🎯 Goal met!' : `${Math.max(0, state.waterGoalML - todayWaterML)} mL to go`}
      </div>

      {/* Macro Tracker */}
      <div style={{ borderTop: '1px solid var(--border)', marginTop: 4, paddingTop: 8 }}>
        <div className="row small" style={{ gap: 6, marginBottom: 6 }}>
          <Flame size={14} color="var(--orange)" />
          <strong>Macros</strong>
        </div>
        <div className="grid-3" style={{ gap: 8 }}>
          {macroBar('Protein', 'protein', proteinTarget)}
          {macroBar('Carbs', 'carbs', 200)}
          {macroBar('Fat', 'fat', 70)}
        </div>

        {/* Micros */}
        <div
          className="grid-3"
          style={{
            marginTop: 8,
            gap: 8,
            borderTop: '1px solid var(--border)',
            paddingTop: 6,
          }}
        >
          <div className="tile">
            <span className="tile-label">Fiber</span>
            <span className="tile-value">{Math.round(totals.fiber)}g</span>
            <span className="tile-sub">Target 25 g</span>
          </div>
          <div className="tile">
            <span className="tile-label">Sugar</span>
            <span className="tile-value">{Math.round(totals.sugar)}g</span>
            <span className="tile-sub">Aim &lt; 50 g</span>
          </div>
          <div className="tile">
            <span className="tile-label">Sodium</span>
            <span className="tile-value">{Math.round(totals.sodium)} mg</span>
            <span className="tile-sub">Aim &lt; 2300 mg</span>
          </div>
        </div>

        {/* Calories */}
        <div className="row between small muted" style={{ marginTop: 6 }}>
          <span>Calories</span>
          <span>{Math.round(totals.kcal)} kcal / {kcalTarget} kcal</span>
        </div>

        {/* Meal breakdown */}
        {todayMeals.length > 0 && (
          <div
            style={{
              borderTop: '1px solid var(--border)',
              marginTop: 8,
              paddingTop: 6,
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 6,
            }}
          >
            {['breakfast', 'lunch', 'dinner', 'snack'].map((meal) => {
              const items = todayMeals.filter((m) => m.meal === meal);
              const sum = items.reduce(
                (a, m) => ({
                  protein: a.protein + m.proteinG,
                  carbs: a.carbs + m.carbsG,
                  fat: a.fat + m.fatG,
                  kcal: a.kcal + m.kcal,
                }),
                { protein: 0, carbs: 0, fat: 0, kcal: 0 }
              );
              return (
                <div key={meal} className="col" style={{ gap: 2 }}>
                  <div className="row small">
                    <strong style={{ textTransform: 'uppercase', fontSize: 10 }}>
                      {meal}
                    </strong>
                    <span className="muted">{items.length}</span>
                  </div>
                  <div className="small muted">
                    {sum.kcal} kcal · {sum.protein}P · {sum.carbs}C · {sum.fat}F
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Macro & Micro Explainer */}
      <MacroMicroExplainer state={state} />

    </div>
  );
});
