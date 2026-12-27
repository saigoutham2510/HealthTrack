import { useState } from 'react';
import { Shuffle, Utensils } from 'lucide-react';
import type { AppState, MealType, Recipe } from '../types';
import { RECIPES, allowedDiets } from '../data/recipes';
import { activeTimeZone, dateKeyFor } from '../data/seed';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner'];

export function MealPlanGenerator({ state, updateState }: Props) {
  const [diet, setDiet] = useState<typeof state.profile.diet>(state.profile.diet);
  const [showPlan, setShowPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<Record<string, Record<string, Recipe | null>>>({});

  const allowed = allowedDiets(diet);
  const allRecipes = [...state.customRecipes, ...RECIPES].filter((r) => allowed.has(r.diet));

  const pickRecipe = (type: MealType, avoid?: string): Recipe | null => {
    let cands = allRecipes.filter((r) => r.mealType === type);
    if (type !== 'breakfast' && cands.length < 2) {
      cands = allRecipes.filter((r) => r.mealType === 'lunch' || r.mealType === 'dinner');
    }
    const alt = cands.filter((r) => r.id !== avoid);
    const list = alt.length ? alt : cands;
    return list.length ? list[Math.floor(Math.random() * list.length)] : null;
  };

  const generatePlan = () => {
    const plan: Record<string, Record<string, Recipe | null>> = {};
    let lb: string | undefined;
    let ll: string | undefined;
    let ld: string | undefined;

    for (let i = 0; i < 7; i++) {
      const dayKey = `day${i}`;
      const b = pickRecipe('breakfast', lb);
      const l = pickRecipe('lunch', ll);
      let d = pickRecipe('dinner', ld);
      if (d === l) d = pickRecipe('dinner', ll);
      plan[dayKey] = { breakfast: b, lunch: l, dinner: d };
      lb = b?.id;
      ll = l?.id;
      ld = d?.id;
    }
    setGeneratedPlan(plan);
    setShowPlan(true);
  };

  const logMealPlan = () => {
    const todayKey = dateKeyFor(new Date(), activeTimeZone(state.profile));
    const dayIndex = new Date().getDay() - 1;
    const dayKey = `day${dayIndex < 0 ? 6 : dayIndex}`;
    const dayPlan = generatedPlan[dayKey];

    if (!dayPlan) return;

    updateState((prev) => {
      const nextLogs = { ...(prev.mealLogs ?? {}) };
      const todayMeals = [...(nextLogs[todayKey] ?? [])];

      MEALS.forEach((meal) => {
        const recipe = dayPlan[meal];
        if (!recipe) return;
        const filtered = todayMeals.filter((m) => !(m.id.startsWith(`plan-${todayKey}-`) && m.meal === meal));
        nextLogs[todayKey] = [
          ...filtered,
          {
            id: `plan-${todayKey}-${meal}`,
            dateKey: todayKey,
            meal,
            title: recipe.title,
            proteinG: recipe.proteinG,
            carbsG: 0,
            fatG: 0,
            fiberG: 0,
            sugarG: 0,
            sodiumMg: 0,
            kcal: recipe.kcal,
            recipeId: recipe.id,
          },
        ];
      });

      return { ...prev, mealLogs: nextLogs };
    });
  };

  const dailyTotals = (dayKey: string) => {
    const dayPlan = generatedPlan[dayKey];
    if (!dayPlan) return { kcal: 0, protein: 0 };
    return Object.values(dayPlan).reduce(
      (acc, r) => ({ kcal: acc.kcal + (r?.kcal ?? 0), protein: acc.protein + (r?.proteinG ?? 0)}),
      { kcal: 0, protein: 0 }
    );
  };

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div className="row between small" style={{ gap: 6 }}>
        <Utensils size={16} color="var(--accent)" />
        <strong style={{ fontSize: 13 }}>Meal Plan Generator</strong>
      </div>

      <div className="col" style={{ gap: 6 }}>
        <div className="segmented" style={{ width: '100%' }}>
          {(['nonVeg', 'eggetarian', 'vegetarian'] as const).map((v) => (
            <button key={v} className={`chip ${diet === v ? 'active' : ''}`} onClick={() => setDiet(v)}>
              {v === 'nonVeg' ? 'Non-Veg' : v === 'eggetarian' ? 'Eggetarian' : 'Vegetarian'}
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: 12, width: '100%' }} onClick={generatePlan}>
          <Shuffle size={14} /> Generate 7-Day Plan
        </button>
      </div>

      {showPlan && Object.keys(generatedPlan).length > 0 && (
        <div className="col" style={{ gap: 6, marginTop: 4 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {DAYS.map((day, i) => {
              const dayKey = `day${i}`;
              const dayPlan = generatedPlan[dayKey];
              const totals = dailyTotals(dayKey);
              return (
                <div key={dayKey} className="col" style={{ gap: 2 }}>
                  <div className="row small" style={{ gap: 2 }}>
                    <strong style={{ fontSize: 10, textTransform: 'uppercase' }}>{day}</strong>
                    <span className="muted">{totals.kcal} kcal</span>
                  </div>
                  <div className="col" style={{ gap: 2 }}>
                    {MEALS.map((m) => {
                      const r = dayPlan?.[m];
                      return (
                        <div
                          key={m}
                          className="row between small"
                          style={{
                            gap: 4,
                            padding: '3px 6px',
                            borderRadius: 6,
                            background: r ? 'var(--surface)' : 'var(--surface-2)',
                            border: '1px solid var(--border)',
                          }}
                          onClick={() => {
                            if (r) {
                              updateState((prev) => {
                                const nextLogs = { ...(prev.mealLogs ?? {}) };
                                const todayKey = dateKeyFor(new Date(), activeTimeZone(state.profile));
                                const existing = nextLogs[todayKey] ?? [];
                                const filtered = existing.filter((m2) => !(m2.id.startsWith(`plan-${todayKey}-`) && m2.meal === m));
                                nextLogs[todayKey] = [
                                  ...filtered,
                                  {
                                    id: `plan-${todayKey}-${m}`,
                                    dateKey: todayKey,
                                    meal: m,
                                    title: r.title,
                                    proteinG: r.proteinG,
                                    carbsG: 0,
                                    fatG: 0,
                                    fiberG: 0,
                                    sugarG: 0,
                                    sodiumMg: 0,
                                    kcal: r.kcal,
                                    recipeId: r.id,
                                  },
                                ];
                                return { ...prev, mealLogs: nextLogs };
                              });
                            }
                          }}
                        >
                          <span className="small" style={{ fontSize: 9.5, textTransform: 'uppercase' }}>{m[0]}</span>
                          <span className="muted" style={{ fontSize: 9 }}>{r ? r.title.split(' ')[0] : '—'}</span>
                          <span style={{ fontSize: 9, fontWeight: 700 }}>{r?.kcal ?? '-'}kcal</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: 12, width: '100%', marginTop: 4 }} onClick={logMealPlan}>
            Log Today's Plan Meals
          </button>
          <div className="row small muted" style={{ marginTop: 2 }}>
            <span>Tap any meal to log it individually</span>
          </div>
        </div>
      )}
    </div>
  );
}
