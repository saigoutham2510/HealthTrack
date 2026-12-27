import { useMemo, useState } from 'react';
import { Shuffle, Plus, Wand2, Trash2, X, Sparkles, Share2, Utensils } from 'lucide-react';
import type {
  AppState,
  DietPreference,
  MealLogEntry,
  MealPlanDay,
  MealType,
  Recipe,
} from '../types';
import { RECIPES, allowedDiets, decodeRecipeText } from '../data/recipes';
import { dateKeyFor, activeTimeZone } from '../data/seed';
import { PlateVisual } from './PlateVisual';

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function RecipesTab({ state, updateState }: Props) {
  const [diet, setDiet] = useState<DietPreference>(state.profile.diet);
  const [meal, setMeal] = useState<MealType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [logging, setLogging] = useState<Recipe | null>(null);
  const [logMeal, setLogMeal] = useState<MealType>('lunch');
  const [logDate, setLogDate] = useState<string>(
    dateKeyFor(new Date(), activeTimeZone(state.profile))
  );
  const [logMsg, setLogMsg] = useState<string | null>(null);
  const [showPlan, setShowPlan] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  // Add/Decode form
  const [pasted, setPasted] = useState('');
  const [title, setTitle] = useState('');
  const [newDiet, setNewDiet] = useState<DietPreference>('nonVeg');
  const [newMeal, setNewMeal] = useState<MealType>('lunch');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [steps, setSteps] = useState('');
  const [tip, setTip] = useState('');

  const allRecipes = useMemo(() => [...state.customRecipes, ...RECIPES], [state.customRecipes]);
  const allowed = useMemo(() => allowedDiets(diet), [diet]);
  const filtered = useMemo(
    () =>
      allRecipes.filter(
        (r) =>
          allowed.has(r.diet) &&
          (meal === 'all' || r.mealType === meal) &&
          (!search.trim() ||
            r.title.toLowerCase().includes(search.toLowerCase()) ||
            r.ingredients.some((i) => i.toLowerCase().includes(search.toLowerCase())) ||
            r.hairNutrients.some((n) => n.toLowerCase().includes(search.toLowerCase())))
      ),
    [allRecipes, allowed, meal, search]
  );

  const shuffleMealPlan = () => {
    const pool = allRecipes.filter((r) => allowed.has(r.diet));
    const pick = (type: MealType, avoid?: string) => {
      let cands = pool.filter((r) => r.mealType === type);
      if (type !== 'breakfast' && cands.length < 2) {
        cands = pool.filter((r) => r.mealType === 'lunch' || r.mealType === 'dinner');
      }
      const alt = cands.filter((r) => r.id !== avoid);
      const list = alt.length ? alt : cands;
      return list[Math.floor(Math.random() * list.length)]?.id;
    };
    const days: MealPlanDay[] = [];
    let lb: string | undefined;
    let ll: string | undefined;
    let ld: string | undefined;
    for (let i = 0; i < 7; i++) {
      const b = pick('breakfast', lb);
      const l = pick('lunch', ll);
      let d = pick('dinner', ld);
      if (d === l) d = pick('dinner', l);
      days.push({ day: i, breakfast: b, lunch: l, dinner: d });
      lb = b;
      ll = l;
      ld = d;
    }
    updateState((prev) => ({ ...prev, mealPlan: days }));
    setShowPlan(true);
  };

  const handleDecode = () => {
    const res = decodeRecipeText(pasted);
    setTitle(res.title);
    setNewDiet(res.diet);
    setNewMeal(res.mealType);
    if (res.kcal) setKcal(String(res.kcal));
    if (res.proteinG) setProtein(String(res.proteinG));
    if (res.ingredients.length) setIngredients(res.ingredients.join('\n'));
    if (res.steps.length) setSteps(res.steps.join('\n'));
    if (!res.ingredients.length && !res.steps.length) setTip(pasted);
  };

  const saveCustom = () => {
    if (!title.trim()) return;
    const recipe: Recipe = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      diet: newDiet,
      mealType: newMeal,
      kcal: Math.max(Number(kcal) || 0, 0),
      proteinG: Math.max(Number(protein) || 0, 0),
      prepMinutes: 0,
      hairNutrients: [],
      ingredients: ingredients
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      steps: steps
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      tip: tip.trim(),
      isCustom: true,
    };
    updateState((prev) => ({ ...prev, customRecipes: [recipe, ...prev.customRecipes] }));
    setPasted('');
    setTitle('');
    setKcal('');
    setProtein('');
    setIngredients('');
    setSteps('');
    setTip('');
    setShowAdd(false);
  };

  const handleLogMeal = () => {
    if (!logging) return;
    const entry: MealLogEntry = {
      id: `meal-${Date.now()}`,
      dateKey: logDate,
      meal: logMeal,
      title: logging.title,
      proteinG: logging.proteinG,
      carbsG: 0,
      fatG: 0,
      fiberG: 0,
      sugarG: 0,
      sodiumMg: 0,
      kcal: logging.kcal,
      recipeId: logging.id,
    };
    updateState((prev) => {
      const existing = prev.mealLogs[logDate] || [];
      return { ...prev, mealLogs: { ...prev.mealLogs, [logDate]: [...existing, entry] } };
    });
    setLogMsg(`Logged “${logging.title}” as ${logMeal[0].toUpperCase() + logMeal.slice(1)}`);
    setLogging(null);
    setTimeout(() => setLogMsg(null), 3000);
  };

  const shareRecipe = async (r: Recipe) => {
    const text = `${r.title}\n${r.kcal} kcal · ${r.proteinG}g protein\n\nIngredients:\n${r.ingredients.map((i) => `• ${i}`).join('\n')}\n\nSteps:\n${r.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
    if (navigator.share) {
      await navigator.share({ title: r.title, text }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(text);
    }
  };

  return (
    <div className="content">
      {/* Visual Plate Ratio & Macro Split */}
      <div className="card col" style={{ gap: 8 }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Telugu Plate Ratio</h2>
          <span className="small" style={{ color: 'var(--accent)', fontWeight: 700 }}>
            P 35% · C 40% · F 25%
          </span>
        </div>
        <div className="segmented" style={{ width: '100%' }}>
          {(['breakfast', 'lunch', 'dinner'] as const).map((pm) => {
            const active =
              (meal === 'breakfast' || meal === 'lunch' || meal === 'dinner'
                ? meal
                : 'breakfast') === pm;
            return (
              <button key={pm} className={active ? 'active' : ''} onClick={() => setMeal(pm)}>
                {pm[0].toUpperCase() + pm.slice(1)}
              </button>
            );
          })}
        </div>
        <PlateVisual
          meal={meal === 'breakfast' || meal === 'lunch' || meal === 'dinner' ? meal : 'breakfast'}
        />
        <div className="grid-2 small">
          <div>
            <strong style={{ color: 'var(--green)' }}>50% Kura / Salad:</strong> Palakura,
            bendakaya/beerakaya fry, perugu pachadi
          </div>
          <div>
            <strong style={{ color: 'var(--accent)' }}>30% Protein:</strong> Guddu Porutu, Kodi
            Vepudu, Miriyala Kodi, Chepala Pulusu
          </div>
          <div>
            <strong style={{ color: 'var(--orange)' }}>15% Carbs:</strong> Pesarattu/ragi dosa (AM)
            or ½ cup rice + pappu (PM)
          </div>
          <div>
            <strong style={{ color: 'var(--purple)' }}>5% Fat:</strong> 1–2 tsp measured groundnut /
            sesame oil
          </div>
        </div>
      </div>

      <div className="card col" style={{ gap: 10 }}>
        <div className="segmented" style={{ width: '100%' }}>
          {(
            [
              ['nonVeg', 'Non-Veg'],
              ['eggetarian', 'Eggetarian'],
              ['vegetarian', 'Vegetarian'],
            ] as const
          ).map(([val, label]) => (
            <button key={val} className={diet === val ? 'active' : ''} onClick={() => setDiet(val)}>
              {label}
            </button>
          ))}
        </div>
        <input
          className="input"
          placeholder="Search recipes, ingredients, nutrients (biotin, iron)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="h-scroll">
          {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((m) => (
            <button
              key={m}
              className={`chip ${meal === m ? 'active' : ''}`}
              onClick={() => setMeal(m)}
            >
              {m === 'all' ? 'All Meals' : m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={shuffleMealPlan}>
            <Shuffle size={15} /> Shuffle 7-Day Plan
          </button>
          <button className="btn" onClick={() => setShowAdd(true)}>
            <Plus size={15} /> Add / Decode
          </button>
        </div>
      </div>

      {/* 7-Day Shuffled Meal Plan */}
      {showPlan && state.mealPlan.length > 0 && (
        <div className="card col" style={{ gap: 8 }}>
          <div className="row between">
            <h2 style={{ margin: 0 }}>7-Day Meal Plan</h2>
            <div className="row">
              <button className="btn btn-sm" onClick={shuffleMealPlan}>
                <Shuffle size={13} /> Reshuffle
              </button>
              <button className="btn-ghost" onClick={() => setShowPlan(false)}>
                <X size={16} />
              </button>
            </div>
          </div>
          {state.mealPlan.map((d) => {
            const meals = [d.breakfast, d.lunch, d.dinner]
              .map((id) => allRecipes.find((r) => r.id === id))
              .filter((r): r is Recipe => Boolean(r));
            const dayIdx = (new Date().getDay() + d.day) % 7;
            const totKcal = meals.reduce((s, r) => s + r.kcal, 0);
            const totProt = meals.reduce((s, r) => s + r.proteinG, 0);
            return (
              <div key={d.day} className="habit-item col" style={{ gap: 4 }}>
                <div className="row between">
                  <strong>{WEEKDAYS[dayIdx]}</strong>
                  <span className="small muted">
                    ≈ {totKcal} kcal · {totProt}g protein
                  </span>
                </div>
                {meals.map((r) => (
                  <div
                    key={r.id}
                    className="small"
                    style={{ cursor: 'pointer', color: 'var(--accent)' }}
                    onClick={() => setSelected(r)}
                  >
                    <strong style={{ color: 'var(--muted)' }}>{r.mealType}: </strong>
                    {r.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Recipe List */}
      <div className="card col" style={{ gap: 4 }}>
        <h2 style={{ margin: 0 }}>{filtered.length} Recipes</h2>
        {filtered.map((r) => (
          <div
            key={r.id}
            className="habit-item row between"
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            onClick={() => setSelected(r)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelected(r);
              }
            }}
          >
            <div className="col" style={{ gap: 4 }}>
              <strong style={{ fontSize: 14 }}>{r.title}</strong>
              <div className="row wrap small muted" style={{ gap: 6 }}>
                <span className={`badge badge-${r.diet}`}>
                  {r.diet === 'nonVeg' ? 'Non-Veg' : r.diet === 'eggetarian' ? 'Egg' : 'Veg'}
                </span>
                <span>{r.mealType}</span>
                <span>{r.kcal} kcal</span>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  {r.proteinG}g protein
                </span>
              </div>
            </div>
            {r.isCustom && (
              <button
                className="btn-ghost"
                aria-label="Delete recipe"
                onClick={(e) => {
                  e.stopPropagation();
                  updateState((p) => ({
                    ...p,
                    customRecipes: p.customRecipes.filter((c) => c.id !== r.id),
                  }));
                }}
              >
                <Trash2 size={16} color="var(--muted)" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Recipe Detail Modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 style={{ margin: 0, flex: 1 }}>{selected.title}</h2>
              <button
                className="btn-ghost"
                aria-label="Log as meal"
                onClick={() => {
                  setLogging(selected);
                  setLogMeal(selected.mealType);
                  setLogDate(dateKeyFor(new Date(), activeTimeZone(state.profile)));
                }}
              >
                <Utensils size={18} />
              </button>
              <button
                className="btn-ghost"
                aria-label="Share recipe"
                onClick={() => shareRecipe(selected)}
              >
                <Share2 size={18} />
              </button>
              <button className="btn-ghost" aria-label="Close" onClick={() => setSelected(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="grid-3">
              <div className="tile">
                <span className="tile-label">Calories</span>
                <span className="tile-value">{selected.kcal}</span>
                <span className="tile-sub">kcal est.</span>
              </div>
              <div className="tile">
                <span className="tile-label">Protein</span>
                <span className="tile-value" style={{ color: 'var(--accent)' }}>
                  {selected.proteinG}g
                </span>
                <span className="tile-sub">est.</span>
              </div>
              <div className="tile">
                <span className="tile-label">Prep</span>
                <span className="tile-value">{selected.prepMinutes || '—'}</span>
                <span className="tile-sub">mins</span>
              </div>
            </div>
            {selected.hairNutrients.length > 0 && (
              <div className="row small" style={{ color: 'var(--purple)', fontWeight: 600 }}>
                <Sparkles size={14} /> {selected.hairNutrients.join(' · ')}
              </div>
            )}
            <div className="card col" style={{ gap: 6 }}>
              <h3 style={{ margin: 0 }}>Ingredients (measured oil/ghee)</h3>
              {selected.ingredients.map((ing, i) => (
                <div key={i} className="small">
                  • {ing}
                </div>
              ))}
            </div>
            <div className="card col" style={{ gap: 8 }}>
              <h3 style={{ margin: 0 }}>Procedure</h3>
              {selected.steps.map((st, i) => (
                <div key={i} className="small">
                  <strong>{i + 1}.</strong> {st}
                </div>
              ))}
            </div>
            {selected.tip && (
              <div className="card small">
                <strong>Tip:</strong> {selected.tip}
              </div>
            )}
            {logging && (
              <div className="card col" style={{ gap: 8, marginTop: 12 }}>
                <h3 style={{ margin: 0 }}>Log as Meal</h3>
                <div className="row" style={{ gap: 8 }}>
                  <select
                    className="input"
                    value={logMeal}
                    onChange={(e) => setLogMeal(e.target.value as MealType)}
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                  <input
                    className="input"
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                  />
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn btn-primary" onClick={handleLogMeal}>
                    Log Meal
                  </button>
                  <button className="btn-ghost" onClick={() => setLogging(null)}>
                    Cancel
                  </button>
                </div>
                {logMsg && (
                  <div className="small" style={{ color: 'var(--green)' }}>
                    {logMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Paste Recipe Decoder Modal */}
      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Add / Decode Recipe</h2>
              <button className="btn-ghost" aria-label="Close" onClick={() => setShowAdd(false)}>
                <X size={20} />
              </button>
            </div>
            <textarea
              className="input"
              rows={4}
              placeholder="Paste an Instagram/YouTube caption or recipe notes here..."
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
            />
            <button className="btn" onClick={handleDecode} disabled={!pasted.trim()}>
              <Wand2 size={15} /> Decode Pasted Text
            </button>
            <input
              className="input"
              placeholder="Recipe title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="grid-2">
              <select
                className="input"
                value={newDiet}
                onChange={(e) => setNewDiet(e.target.value as DietPreference)}
              >
                <option value="nonVeg">Non-Veg</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="vegetarian">Vegetarian</option>
              </select>
              <select
                className="input"
                value={newMeal}
                onChange={(e) => setNewMeal(e.target.value as MealType)}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
              <input
                className="input"
                type="number"
                placeholder="Calories (kcal)"
                value={kcal}
                onChange={(e) => setKcal(e.target.value)}
              />
              <input
                className="input"
                type="number"
                placeholder="Protein (g)"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
            </div>
            <textarea
              className="input"
              rows={4}
              placeholder="Ingredients (one per line)"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
            />
            <textarea
              className="input"
              rows={4}
              placeholder="Steps (one per line)"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
            />
            <input
              className="input"
              placeholder="Notes / Tip"
              value={tip}
              onChange={(e) => setTip(e.target.value)}
            />
            <button className="btn btn-primary" onClick={saveCustom} disabled={!title.trim()}>
              Save Recipe
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
