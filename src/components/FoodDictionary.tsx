import { useState } from 'react';
import { CheckCircle2, Flame, Info, Leaf, Sparkles } from 'lucide-react';
import type { AppState, MealType } from '../types';
import { dateKeyFor, activeTimeZone } from '../data/seed';

interface FoodItem {
  name: string;
  benefit: string;
  keyNutrient: string;
  category: 'skin' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'vitamin' | 'mineral';
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  kcal: number;
}

const SKIN_FOODS: FoodItem[] = [
  {
    name: 'Fatty Fish (salmon, mackerel, sardines)',
    benefit: 'Reduces inflammation, keeps skin supple',
    keyNutrient: 'Omega-3 fatty acids',
    category: 'skin',
    proteinG: 22,
    carbsG: 0,
    fatG: 13,
    fiberG: 0,
    kcal: 206,
  },
  {
    name: 'Avocado',
    benefit: 'Improves skin elasticity and hydration',
    keyNutrient: 'Healthy fats, vitamin E',
    category: 'skin',
    proteinG: 2,
    carbsG: 9,
    fatG: 15,
    fiberG: 7,
    kcal: 160,
  },
  {
    name: 'Walnuts',
    benefit: 'Fights inflammation, supports skin barrier',
    keyNutrient: 'Omega-3, zinc',
    category: 'skin',
    proteinG: 4,
    carbsG: 4,
    fatG: 18,
    fiberG: 2,
    kcal: 185,
  },
  {
    name: 'Sweet Potato',
    benefit: 'Natural sun protection, skin glow',
    keyNutrient: 'Beta-carotene (vitamin A)',
    category: 'skin',
    proteinG: 2,
    carbsG: 20,
    fatG: 0,
    fiberG: 3,
    kcal: 86,
  },
  {
    name: 'Bell Peppers',
    benefit: 'Collagen production, skin firmness',
    keyNutrient: 'Vitamin C',
    category: 'skin',
    proteinG: 1,
    carbsG: 6,
    fatG: 0,
    fiberG: 2,
    kcal: 26,
  },
  {
    name: 'Tomatoes',
    benefit: 'Protects against UV damage',
    keyNutrient: 'Lycopene',
    category: 'skin',
    proteinG: 1,
    carbsG: 4,
    fatG: 0,
    fiberG: 1,
    kcal: 18,
  },
  {
    name: 'Papaya',
    benefit: 'Exfoliates dead skin, brightens',
    keyNutrient: 'Papain, vitamin C',
    category: 'skin',
    proteinG: 0,
    carbsG: 11,
    fatG: 0,
    fiberG: 2,
    kcal: 43,
  },
  {
    name: 'Dark Chocolate (70%+)',
    benefit: 'Better hydration, less rough skin',
    keyNutrient: 'Antioxidants, flavanols',
    category: 'skin',
    proteinG: 2,
    carbsG: 13,
    fatG: 9,
    fiberG: 3,
    kcal: 170,
  },
];

const MACRO_FOODS: FoodItem[] = [
  {
    name: 'Eggs',
    benefit: 'Complete protein, all 9 amino acids',
    keyNutrient: 'Protein (6g per egg)',
    category: 'protein',
    proteinG: 6,
    carbsG: 1,
    fatG: 5,
    fiberG: 0,
    kcal: 78,
  },
  {
    name: 'Chicken Breast',
    benefit: 'Lean protein for muscle repair',
    keyNutrient: 'Protein (~25g per 100g)',
    category: 'protein',
    proteinG: 25,
    carbsG: 0,
    fatG: 3,
    fiberG: 0,
    kcal: 123,
  },
  {
    name: 'Fish (pomfret, rohu, surmai)',
    benefit: 'Lean protein, omega-3',
    keyNutrient: 'Protein (~20g per 100g)',
    category: 'protein',
    proteinG: 20,
    carbsG: 0,
    fatG: 5,
    fiberG: 0,
    kcal: 120,
  },
  {
    name: 'Paneer',
    benefit: 'Vegetarian protein source',
    keyNutrient: 'Protein (~18g per 100g)',
    category: 'protein',
    proteinG: 18,
    carbsG: 3,
    fatG: 20,
    fiberG: 0,
    kcal: 265,
  },
  {
    name: 'Tofu',
    benefit: 'Plant-based complete protein',
    keyNutrient: 'Protein (~8g per 100g)',
    category: 'protein',
    proteinG: 8,
    carbsG: 2,
    fatG: 4,
    fiberG: 1,
    kcal: 76,
  },
  {
    name: 'Moong Dal',
    benefit: 'Plant protein + fiber',
    keyNutrient: 'Protein, fiber',
    category: 'protein',
    proteinG: 7,
    carbsG: 15,
    fatG: 0,
    fiberG: 3,
    kcal: 105,
  },
  {
    name: 'Chickpeas (chole)',
    benefit: 'Plant protein + fiber',
    keyNutrient: 'Protein, fiber',
    category: 'protein',
    proteinG: 9,
    carbsG: 27,
    fatG: 3,
    fiberG: 8,
    kcal: 164,
  },
  {
    name: 'Brown Rice',
    benefit: 'Complex carbs, steady energy',
    keyNutrient: 'Complex carbs, fiber',
    category: 'carbs',
    proteinG: 3,
    carbsG: 45,
    fatG: 2,
    fiberG: 2,
    kcal: 216,
  },
  {
    name: 'Ragi (finger millet)',
    benefit: 'Complex carbs, calcium-rich',
    keyNutrient: 'Complex carbs, calcium',
    category: 'carbs',
    proteinG: 3,
    carbsG: 35,
    fatG: 2,
    fiberG: 3,
    kcal: 170,
  },
  {
    name: 'Jowar (sorghum)',
    benefit: 'Gluten-free complex carbs',
    keyNutrient: 'Complex carbs',
    category: 'carbs',
    proteinG: 3,
    carbsG: 38,
    fatG: 1,
    fiberG: 3,
    kcal: 169,
  },
  {
    name: 'Oats',
    benefit: 'Slow-digesting carbs, keeps you full',
    keyNutrient: 'Complex carbs, beta-glucan',
    category: 'carbs',
    proteinG: 5,
    carbsG: 27,
    fatG: 3,
    fiberG: 4,
    kcal: 150,
  },
  {
    name: 'Groundnut Oil',
    benefit: 'Healthy cooking fat',
    keyNutrient: 'Monounsaturated fats',
    category: 'fat',
    proteinG: 0,
    carbsG: 0,
    fatG: 14,
    fiberG: 0,
    kcal: 124,
  },
  {
    name: 'Sesame Oil',
    benefit: 'Healthy cooking fat',
    keyNutrient: 'Monounsaturated fats',
    category: 'fat',
    proteinG: 0,
    carbsG: 0,
    fatG: 14,
    fiberG: 0,
    kcal: 124,
  },
  {
    name: 'Ghee',
    benefit: 'Fat-soluble vitamin absorption',
    keyNutrient: 'Saturated fat, butyrate',
    category: 'fat',
    proteinG: 0,
    carbsG: 0,
    fatG: 14,
    fiberG: 0,
    kcal: 123,
  },
  {
    name: 'Almonds',
    benefit: 'Healthy fats, vitamin E',
    keyNutrient: 'Omega-3, vitamin E',
    category: 'fat',
    proteinG: 3,
    carbsG: 2,
    fatG: 10,
    fiberG: 2,
    kcal: 98,
  },
  {
    name: 'Chia Seeds',
    benefit: 'Omega-3, fiber',
    keyNutrient: 'Omega-3, fiber',
    category: 'fat',
    proteinG: 2,
    carbsG: 3,
    fatG: 5,
    fiberG: 4,
    kcal: 58,
  },
];

const MICRO_FOODS: FoodItem[] = [
  {
    name: 'Spinach (palak)',
    benefit: 'Iron, folate, skin repair',
    keyNutrient: 'Iron, vitamin K, folate',
    category: 'mineral',
    proteinG: 1,
    carbsG: 2,
    fatG: 0,
    fiberG: 1,
    kcal: 7,
  },
  {
    name: 'Orange',
    benefit: 'Collagen synthesis, brightens skin',
    keyNutrient: 'Vitamin C',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 12,
    fatG: 0,
    fiberG: 2,
    kcal: 47,
  },
  {
    name: 'Lemon',
    benefit: 'Vitamin C, aids iron absorption',
    keyNutrient: 'Vitamin C',
    category: 'vitamin',
    proteinG: 0,
    carbsG: 3,
    fatG: 0,
    fiberG: 1,
    kcal: 8,
  },
  {
    name: 'Carrots',
    benefit: 'Skin cell turnover, glow',
    keyNutrient: 'Vitamin A (beta-carotene)',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 6,
    fatG: 0,
    fiberG: 2,
    kcal: 25,
  },
  {
    name: 'Pumpkin',
    benefit: 'Skin cell turnover',
    keyNutrient: 'Vitamin A (beta-carotene)',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 5,
    fatG: 0,
    fiberG: 1,
    kcal: 20,
  },
  {
    name: 'Almonds',
    benefit: 'Skin barrier, UV protection',
    keyNutrient: 'Vitamin E',
    category: 'vitamin',
    proteinG: 3,
    carbsG: 2,
    fatG: 10,
    fiberG: 2,
    kcal: 98,
  },
  {
    name: 'Sunflower Seeds',
    benefit: 'Skin barrier, UV protection',
    keyNutrient: 'Vitamin E',
    category: 'vitamin',
    proteinG: 2,
    carbsG: 2,
    fatG: 4,
    fiberG: 1,
    kcal: 51,
  },
  {
    name: 'Pumpkin Seeds',
    benefit: 'Oil control, wound healing',
    keyNutrient: 'Zinc',
    category: 'mineral',
    proteinG: 3,
    carbsG: 2,
    fatG: 4,
    fiberG: 1,
    kcal: 46,
  },
  {
    name: 'Chickpeas',
    benefit: 'Zinc, plant protein',
    keyNutrient: 'Zinc, protein',
    category: 'mineral',
    proteinG: 9,
    carbsG: 27,
    fatG: 3,
    fiberG: 8,
    kcal: 164,
  },
  {
    name: 'Curd (perugu)',
    benefit: 'Gut health = clear skin',
    keyNutrient: 'Probiotics, calcium',
    category: 'mineral',
    proteinG: 4,
    carbsG: 5,
    fatG: 3,
    fiberG: 0,
    kcal: 61,
  },
  {
    name: 'Buttermilk (majjiga)',
    benefit: 'Gut health, cooling',
    keyNutrient: 'Probiotics, calcium',
    category: 'mineral',
    proteinG: 1,
    carbsG: 5,
    fatG: 1,
    fiberG: 0,
    kcal: 30,
  },
  {
    name: 'Bell Peppers',
    benefit: 'Antioxidant protection',
    keyNutrient: 'Vitamin C, sulforaphane',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 6,
    fatG: 0,
    fiberG: 2,
    kcal: 26,
  },
  {
    name: 'Broccoli',
    benefit: 'Antioxidant protection',
    keyNutrient: 'Vitamin C, sulforaphane',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 4,
    fatG: 0,
    fiberG: 1,
    kcal: 21,
  },
  {
    name: 'Apple',
    benefit: 'Fiber for gut health, vitamin C for skin',
    keyNutrient: 'Fiber, vitamin C, quercetin',
    category: 'vitamin',
    proteinG: 0,
    carbsG: 14,
    fatG: 0,
    fiberG: 4,
    kcal: 95,
  },
  {
    name: 'Banana',
    benefit: 'Potassium, quick energy, skin repair',
    keyNutrient: 'Potassium, vitamin B6',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 27,
    fatG: 0,
    fiberG: 3,
    kcal: 105,
  },
  {
    name: 'Watermelon',
    benefit: 'Hydration, skin moisture, lycopene',
    keyNutrient: 'Lycopene, water, vitamin C',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 8,
    fatG: 0,
    fiberG: 1,
    kcal: 30,
  },
];

const HAIR_FOODS: FoodItem[] = [
  {
    name: 'Eggs',
    benefit: 'Biotin & protein for hair growth',
    keyNutrient: 'Biotin, protein',
    category: 'protein',
    proteinG: 6,
    carbsG: 1,
    fatG: 5,
    fiberG: 0,
    kcal: 78,
  },
  {
    name: 'Spinach',
    benefit: 'Iron prevents hair fall',
    keyNutrient: 'Iron, folate',
    category: 'mineral',
    proteinG: 1,
    carbsG: 2,
    fatG: 0,
    fiberG: 1,
    kcal: 7,
  },
  {
    name: 'Fatty Fish',
    benefit: 'Omega-3 for scalp health',
    keyNutrient: 'Omega-3, vitamin D',
    category: 'skin',
    proteinG: 22,
    carbsG: 0,
    fatG: 13,
    fiberG: 0,
    kcal: 206,
  },
  {
    name: 'Sweet Potato',
    benefit: 'Vitamin A for sebum production',
    keyNutrient: 'Beta-carotene',
    category: 'skin',
    proteinG: 2,
    carbsG: 20,
    fatG: 0,
    fiberG: 3,
    kcal: 86,
  },
  {
    name: 'Avocado',
    benefit: 'Healthy fats for hair shine',
    keyNutrient: 'Vitamin E, healthy fats',
    category: 'skin',
    proteinG: 2,
    carbsG: 9,
    fatG: 15,
    fiberG: 7,
    kcal: 160,
  },
  {
    name: 'Nuts & Seeds',
    benefit: 'Zinc & selenium for hair strength',
    keyNutrient: 'Zinc, selenium, vitamin E',
    category: 'fat',
    proteinG: 3,
    carbsG: 2,
    fatG: 10,
    fiberG: 2,
    kcal: 98,
  },
  {
    name: 'Beans & Lentils',
    benefit: 'Protein, iron, biotin',
    keyNutrient: 'Protein, iron, biotin',
    category: 'protein',
    proteinG: 9,
    carbsG: 20,
    fatG: 0,
    fiberG: 8,
    kcal: 115,
  },
  {
    name: 'Greek Yogurt',
    benefit: 'Protein & vitamin B5',
    keyNutrient: 'Protein, vitamin B5',
    category: 'mineral',
    proteinG: 10,
    carbsG: 6,
    fatG: 0,
    fiberG: 0,
    kcal: 59,
  },
  {
    name: 'Oysters',
    benefit: 'Zinc for hair growth cycle',
    keyNutrient: 'Zinc',
    category: 'mineral',
    proteinG: 9,
    carbsG: 3,
    fatG: 2,
    fiberG: 0,
    kcal: 69,
  },
  {
    name: 'Carrots',
    benefit: 'Vitamin A for scalp health',
    keyNutrient: 'Vitamin A',
    category: 'vitamin',
    proteinG: 1,
    carbsG: 6,
    fatG: 0,
    fiberG: 2,
    kcal: 25,
  },
];

interface Props {
  state: AppState;
  updateState: (fn: (prev: AppState) => AppState) => void;
}

export function FoodDictionary({ state, updateState }: Props) {
  const [activeTab, setActiveTab] = useState<'skin' | 'macros' | 'micros' | 'hair'>('skin');
  const [loggedFoods, setLoggedFoods] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');

  const tz = activeTimeZone(state.profile);
  const todayKey = dateKeyFor(new Date(), tz);

  const tabs: { id: 'skin' | 'macros' | 'micros' | 'hair'; label: string; icon: any }[] = [
    { id: 'skin', label: 'Skin Food', icon: Sparkles },
    { id: 'macros', label: 'Macros', icon: Flame },
    { id: 'micros', label: 'Micros', icon: Leaf },
    { id: 'hair', label: 'Hair Food', icon: Sparkles },
  ];

  const allFoods = activeTab === 'skin' ? SKIN_FOODS : activeTab === 'macros' ? MACRO_FOODS : activeTab === 'hair' ? HAIR_FOODS : MICRO_FOODS;
  const foods = allFoods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  const logFood = (f: FoodItem, meal: MealType) => {
    const id = `food-${f.name}-${Date.now()}`;
    updateState((prev) => {
      const existing = prev.mealLogs?.[todayKey] ?? [];
      return {
        ...prev,
        mealLogs: {
          ...prev.mealLogs,
          [todayKey]: [
            ...existing,
            {
              id,
              dateKey: todayKey,
              meal,
              title: f.name,
              proteinG: f.proteinG,
              carbsG: f.carbsG,
              fatG: f.fatG,
              fiberG: f.fiberG,
              sugarG: 0,
              sodiumMg: 0,
              kcal: f.kcal,
            },
          ],
        },
      };
    });
    setLoggedFoods((prev) => ({ ...prev, [f.name]: true }));
  };

  const isLogged = (name: string) => loggedFoods[name];

  const getMealType = (): MealType => {
    if (activeTab === 'skin') return 'snack';
    if (activeTab === 'macros') return 'lunch';
    return 'snack';
  };

  const colorMap: Record<string, string> = {
    skin: 'var(--purple)',
    protein: 'var(--green)',
    carbs: 'var(--orange)',
    fat: 'var(--blue)',
    fiber: 'var(--green)',
    vitamin: 'var(--blue)',
    mineral: 'var(--orange)',
  };

  return (
    <div className="card col" style={{ gap: 8, marginTop: 8 }}>
      <div className="row between small" style={{ gap: 6 }}>
        <Info size={14} color="var(--blue)" />
        <strong style={{ fontSize: 13 }}>Food Dictionary</strong>
      </div>

      <input
        className="input"
        type="text"
        placeholder="Search foods…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ fontSize: 12, padding: '6px 8px' }}
      />

      <div className="segmented" style={{ width: '100%' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`chip ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {foods.length === 0 && (
        <div className="small muted">No foods found</div>
      )}

      <div className="row small muted" style={{ marginTop: 6, lineHeight: 1.4 }}>
        💡 Tap any food to log it as a meal. Logged items appear with a ✓.
      </div>

      {/* Data Points at bottom */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 8 }}>
        {foods.map((f) => {
          const done = isLogged(f.name);
          return (
            <div key={f.name} className="tile" style={{ borderLeft: `4px solid ${colorMap[f.category]}`, opacity: done ? 0.6 : 1 }}>
              <div className="row small" style={{ gap: 6, cursor: 'pointer' }} onClick={() => logFood(f, getMealType())}>
                <span style={{ fontWeight: 700 }}>{f.name}</span>
                {done ? <CheckCircle2 size={12} color="var(--green)" style={{ flexShrink: 0 }} /> : null}
              </div>
              <span className="muted" style={{ fontSize: 10.5 }}>{f.benefit}</span>
              <span className="small muted" style={{ fontSize: 10, marginTop: 2, display: 'block', fontWeight: 600 }}>
                {f.keyNutrient}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
