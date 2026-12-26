import type { DietPreference, MealType, Recipe } from '../types';

export function allowedDiets(pref: DietPreference): Set<DietPreference> {
  if (pref === 'nonVeg') return new Set(['nonVeg', 'eggetarian', 'vegetarian']);
  if (pref === 'eggetarian') return new Set(['eggetarian', 'vegetarian']);
  return new Set(['vegetarian']);
}

export const RECIPES: Recipe[] = [
  {
    id: 'egg-bhurji-palak',
    title: 'Egg Bhurji with Palak & Tomatoes + 2 Phulkas',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 430,
    proteinG: 30,
    prepMinutes: 15,
    hairNutrients: ['Biotin', 'Iron', 'Vitamin C', 'Protein'],
    ingredients: ['3 whole eggs + 2 egg whites', '1 cup chopped palak (spinach)', '1 medium tomato, chopped', '1 small onion, chopped', '1 green chilli, slit', '¼ tsp turmeric, ½ tsp garam masala, salt', '1 tsp ghee or mustard oil (measured)', 'Fresh coriander', '2 phulkas (whole-wheat, no ghee on top)'],
    steps: ['Heat 1 tsp ghee in a non-stick kadai on medium.', 'Sauté onion and chilli 2 minutes until translucent.', 'Add tomato, turmeric and salt; cook 2–3 minutes until soft.', 'Fold in palak and cook until just wilted (preserves vitamin C).', 'Pour in whisked eggs + whites; stir gently until soft curds form.', 'Finish with garam masala and coriander. Serve with 2 dry phulkas.'],
    tip: 'Squeeze lemon on top — vitamin C boosts iron absorption from palak.',
  },
  {
    id: 'masala-omelette',
    title: 'Masala Omelette (Palak & Tomato) + Phulka',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 380,
    proteinG: 27,
    prepMinutes: 10,
    hairNutrients: ['Biotin', 'Iron', 'Vitamin C'],
    ingredients: ['2 whole eggs + 3 egg whites', '½ cup chopped palak', '¼ cup tomato & onion, finely chopped', '1 green chilli, coriander, pinch of turmeric & salt', '1 tsp oil (measured)', '1 phulka'],
    steps: ['Whisk eggs, whites, spices and vegetables together.', 'Heat 1 tsp oil in a non-stick pan on medium-low.', 'Pour mixture, cover and cook 2 minutes until the base sets.', 'Flip carefully and cook 1 more minute.', 'Serve with 1 phulka and cucumber slices.'],
    tip: 'Cooking low and covered keeps the omelette fluffy with minimal oil.',
  },
  {
    id: 'moong-chilla-egg',
    title: 'Moong Dal Chilla Stuffed with Egg Whites + Mint Chutney',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 410,
    proteinG: 32,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Zinc', 'Folate', 'Protein'],
    ingredients: ['½ cup yellow moong dal, soaked 4 hrs', '4 egg whites', '1 small onion & capsicum, chopped', '1-inch ginger, 1 green chilli', 'Salt, cumin', '1 tsp oil (measured, for 2 chillas)', 'Mint chutney: 1 cup mint + coriander, 2 tbsp hung curd, lemon, salt'],
    steps: ['Grind soaked moong with ginger, chilli, cumin and salt into a smooth batter.', 'Scramble egg whites with onion and capsicum in a dry non-stick pan; set aside.', 'Heat tawa, brush with ½ tsp oil and spread a ladle of batter thinly.', 'Cook until edges lift, flip, cook 1 minute.', 'Fill with egg-white scramble, fold and serve with mint chutney.'],
    tip: 'Moong + egg whites gives a complete amino-acid profile for keratin building.',
  },
  {
    id: 'eggs-oats-upma',
    title: 'Boiled Eggs + Vegetable Oats Upma',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 420,
    proteinG: 26,
    prepMinutes: 20,
    hairNutrients: ['Biotin', 'Zinc', 'Selenium'],
    ingredients: ['3 boiled eggs', '½ cup rolled oats, dry-roasted', '½ cup mixed veg (carrot, peas, beans)', '1 tsp oil, ½ tsp mustard seeds, curry leaves', 'Green chilli, ginger, salt, lemon'],
    steps: ['Boil eggs 9 minutes, cool in water, peel.', 'Dry-roast oats 2 minutes; set aside.', 'Heat 1 tsp oil; crackle mustard seeds and curry leaves; add chilli and ginger.', 'Add vegetables, sauté 3 minutes, add 1 cup water and salt; bring to boil.', 'Stir in oats and cook 2–3 minutes until thick. Finish with lemon and serve with eggs.'],
    tip: 'Egg yolks are one of the richest food sources of biotin.',
  },
  {
    id: 'eggs-ragi-dosa',
    title: 'Boiled Eggs + Ragi Dosa with Sambar',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 450,
    proteinG: 27,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Calcium', 'Biotin'],
    ingredients: ['2 boiled eggs + 2 egg whites', '2 ragi dosas (½ cup ragi flour + 2 tbsp urad, curd)', '1 cup sambar (toor dal + vegetables)', '1 tsp oil for the tawa (measured)'],
    steps: ['Mix ragi flour, urad flour, curd, salt and water; rest 30 min (or overnight).', 'Heat tawa, wipe with ½ tsp oil and spread batter thin.', 'Cook until crisp at edges.', 'Serve with sambar and boiled eggs.'],
    tip: 'Ragi adds iron and calcium; sambar adds plant protein and fibre.',
  },
  {
    id: 'tandoori-chicken',
    title: 'Tandoori Chicken + Kachumber Salad + Phulkas',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 520,
    proteinG: 48,
    prepMinutes: 40,
    hairNutrients: ['Protein', 'Zinc', 'Vitamin B12', 'Vitamin C'],
    ingredients: ['200 g skinless chicken (leg or breast)', '3 tbsp hung curd', '1 tbsp ginger-garlic paste', '1 tsp Kashmiri chilli, ½ tsp garam masala, ½ tsp kasuri methi, salt, lemon', '1 tsp mustard oil (measured)', 'Kachumber: cucumber, onion, tomato, lemon, chaat masala', '2 phulkas'],
    steps: ['Score chicken; rub with lemon and salt for 10 minutes.', 'Mix hung curd, ginger-garlic, spices and 1 tsp mustard oil; marinate chicken ≥1 hr.', 'Bake at 220 °C / air-fry at 200 °C for 20–25 minutes, turning once, until 74 °C inside.', 'Toss kachumber vegetables with lemon and chaat masala.', 'Serve chicken with kachumber and 2 phulkas.'],
    tip: 'Grilling instead of frying saves ~150 kcal versus restaurant tandoori.',
  },
  {
    id: 'baked-fish-curry',
    title: 'Low-Oil Grilled/Baked Masala Fish Curry',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 410,
    proteinG: 40,
    prepMinutes: 35,
    hairNutrients: ['Omega-3', 'Protein', 'Selenium', 'Vitamin D'],
    ingredients: ['200 g fish (rohu, surmai, salmon or basa)', '½ tsp turmeric, 1 tsp chilli, salt, lemon', '1 onion, 2 tomatoes, puréed', '1 tsp ginger-garlic paste', '½ tsp mustard seeds, curry leaves', '2 tsp mustard or coconut oil (measured)', '½ cup brown rice or 1 phulka'],
    steps: ['Marinate fish with turmeric, chilli, salt and lemon 15 minutes.', 'Grill or bake at 200 °C for 10–12 minutes (no frying).', 'Heat 2 tsp oil, crackle mustard seeds & curry leaves; add onion and ginger-garlic, cook 5 minutes.', 'Add tomato purée and spices; simmer until masala thickens, add ½ cup water.', 'Slide in grilled fish and simmer 3 minutes. Serve with rice or phulka.'],
    tip: 'Fatty fish (salmon, mackerel, sardine) boosts hair-friendly omega-3s.',
  },
  {
    id: 'homestyle-chicken-curry',
    title: 'Homestyle Chicken Curry (No Cream) + Cucumber Raita',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 540,
    proteinG: 46,
    prepMinutes: 45,
    hairNutrients: ['Protein', 'Zinc', 'Iron', 'B-vitamins'],
    ingredients: ['220 g skinless chicken on the bone', '1 large onion, 2 tomatoes', '1 tbsp ginger-garlic paste', 'Whole spices: bay leaf, 2 cloves, 1 cardamom', 'Turmeric, chilli, coriander powder, garam masala', '2 tsp oil or ghee (measured)', 'Raita: ½ cup low-fat curd, ½ cucumber grated, roasted cumin', '1 phulka or ½ cup rice'],
    steps: ['Heat 2 tsp oil; temper whole spices.', 'Cook onion to golden (use splashes of water instead of extra oil).', 'Add ginger-garlic, tomatoes and powdered spices; cook to a thick masala.', 'Add chicken, sear 5 minutes, add 1 cup water; cover and simmer 20 minutes.', 'Finish with garam masala and coriander; serve with cucumber raita.'],
    tip: 'Thicken gravy with a spoon of curd instead of heavy cream.',
  },
  {
    id: 'chicken-tikka-bhindi',
    title: 'Chicken Tikka / Grilled Breast + Sautéed Bhindi or Palak',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 470,
    proteinG: 50,
    prepMinutes: 35,
    hairNutrients: ['Protein', 'Iron', 'Vitamin C', 'Folate'],
    ingredients: ['200 g chicken breast, cubed', '3 tbsp hung curd, tikka spices, lemon, salt', '200 g bhindi (or 2 cups palak)', '½ tsp cumin, 1 onion sliced, amchur', '2 tsp oil total (measured)'],
    steps: ['Marinate chicken in curd, spices and lemon 30 minutes.', 'Grill/air-fry at 200 °C for 15 minutes, brushing with ½ tsp oil.', 'Heat 1½ tsp oil, add cumin and onion, then bhindi; cook uncovered 10 minutes.', 'Season with salt and amchur (or wilt palak with garlic) and plate with tikka.'],
    tip: 'High-protein, lean lunch — great on Mon/Wed/Fri strength days.',
  },
  {
    id: 'fish-tikka-veg',
    title: 'Fish Tikka + Sautéed Vegetables',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 380,
    proteinG: 42,
    prepMinutes: 30,
    hairNutrients: ['Omega-3', 'Protein', 'Vitamin C', 'Selenium'],
    ingredients: ['200 g firm fish (basa, surmai, salmon), cubed', '2 tbsp hung curd, ajwain, chilli, turmeric, lemon', '2 cups capsicum, zucchini, broccoli, mushrooms', 'Garlic, black pepper', '1½ tsp oil (measured)'],
    steps: ['Marinate fish with curd, ajwain and spices 20 minutes.', 'Grill at 220 °C for 8–10 minutes until flaky.', 'Sauté vegetables in 1 tsp oil with garlic on high heat 4–5 minutes.', 'Season with salt and pepper; serve with fish tikka and mint chutney.'],
    tip: 'Broccoli and capsicum provide vitamin C for collagen support.',
  },
  {
    id: 'tandoori-chicken-salad',
    title: 'Tandoori Chicken Salad with Lemon & Mint Chutney',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 420,
    proteinG: 45,
    prepMinutes: 20,
    hairNutrients: ['Protein', 'Vitamin C', 'Iron'],
    ingredients: ['180 g cooked tandoori chicken, shredded', '2 cups lettuce, cucumber, onion, tomato', '½ cup boiled chickpeas or sprouts', '2 tbsp mint chutney thinned with curd', 'Lemon, chaat masala', '1 tsp olive or mustard oil (measured)'],
    steps: ['Shred cooked tandoori chicken.', 'Toss vegetables and chickpeas in a large bowl.', 'Whisk mint chutney, curd, lemon and 1 tsp oil into a dressing.', 'Combine everything, sprinkle chaat masala and serve chilled.'],
    tip: 'Great meal-prep lunch: keep dressing separate until eating.',
  },
  {
    id: 'egg-curry-dal',
    title: 'Egg Curry (Whole + Whites) + Dal',
    diet: 'eggetarian',
    mealType: 'dinner',
    kcal: 520,
    proteinG: 38,
    prepMinutes: 35,
    hairNutrients: ['Biotin', 'Iron', 'Zinc', 'Protein'],
    ingredients: ['2 whole eggs + 4 whites (boiled; whites steamed and cubed)', '1 onion, 2 tomatoes puréed', 'Ginger-garlic, turmeric, chilli, coriander powder, garam masala', '2 tsp oil (measured)', '¾ cup cooked masoor or moong dal', '1 phulka (optional)'],
    steps: ['Boil eggs 9 minutes; steam egg whites 8 minutes and cube.', 'Heat 2 tsp oil, cook onion to golden, add ginger-garlic and tomato purée.', 'Add spices and cook to thick masala; add ¾ cup water and simmer.', 'Score boiled eggs and add with white cubes; simmer 5 minutes and serve with dal.'],
    tip: 'Steamed egg whites double the protein without extra yolk calories.',
  },
  {
    id: 'chicken-keema-matar',
    title: 'Lean Chicken Keema Matar + Phulka',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 480,
    proteinG: 44,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Zinc', 'Iron'],
    ingredients: ['200 g lean chicken mince', '½ cup green peas', '1 onion, 1 tomato, ginger-garlic', 'Keema spices', '2 tsp oil (measured)', '1 phulka'],
    steps: ['Heat 2 tsp oil, sauté onion and ginger-garlic.', 'Add mince, breaking up, cook 6 minutes.', 'Add tomato, spices and peas; cook covered 10 minutes.', 'Finish with coriander and lemon; serve with phulka.'],
    tip: 'Mince cooks fast — ideal quick weeknight dinner.',
  },
  {
    id: 'paneer-bhurji',
    title: 'Paneer Bhurji with Capsicum + Phulka',
    diet: 'vegetarian',
    mealType: 'breakfast',
    kcal: 460,
    proteinG: 28,
    prepMinutes: 15,
    hairNutrients: ['Protein', 'Calcium', 'Vitamin C'],
    ingredients: ['120 g low-fat paneer, crumbled', '1 capsicum, 1 onion, 1 tomato chopped', 'Turmeric, chilli, salt, kasuri methi', '1 tsp oil (measured)', '1 phulka'],
    steps: ['Heat 1 tsp oil, sauté onion and capsicum 3 minutes.', 'Add tomato and spices; cook until soft.', 'Fold in paneer and kasuri methi; heat 2 minutes and serve with 1 phulka.'],
    tip: 'Use low-fat or toned-milk paneer to save ~100 kcal.',
  },
  {
    id: 'soya-pulao',
    title: 'Soya Chunk & Vegetable Pulao + Raita',
    diet: 'vegetarian',
    mealType: 'lunch',
    kcal: 480,
    proteinG: 32,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Iron', 'Zinc'],
    ingredients: ['50 g dry soya chunks, soaked & squeezed', '½ cup basmati rice', '1 cup mixed vegetables', 'Whole spices, mint', '1½ tsp ghee (measured)', '½ cup low-fat curd raita'],
    steps: ['Soak soya chunks in hot water 10 minutes, squeeze dry.', 'Heat ghee, temper whole spices, add vegetables and soya; sauté 3 minutes.', 'Add washed rice, salt and 1 cup water; cook covered 12 minutes.', 'Rest 5 minutes, fluff and serve with raita.'],
    tip: 'Soya is one of the densest plant proteins (~52 g / 100 g dry).',
  },
  {
    id: 'sprouts-chaat',
    title: 'Moong Sprouts Chaat + Chaas',
    diet: 'vegetarian',
    mealType: 'snack',
    kcal: 220,
    proteinG: 14,
    prepMinutes: 10,
    hairNutrients: ['Vitamin C', 'Iron', 'Folate'],
    ingredients: ['1 cup moong sprouts, steamed', 'Onion, tomato, cucumber, coriander', 'Lemon, chaat masala, roasted cumin', '1 glass spiced chaas (buttermilk)'],
    steps: ['Steam sprouts 5 minutes.', 'Toss with vegetables, lemon and spices.', 'Serve with a glass of spiced chaas.'],
    tip: 'Great 4 pm snack to prevent evening grazing.',
  },
];

export function decodeRecipeText(raw: string): {
  title: string;
  ingredients: string[];
  steps: string[];
  kcal: number;
  proteinG: number;
  diet: DietPreference;
  mealType: MealType;
} {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const title = (lines[0] ?? 'Custom Recipe').replace(/^[#*\-•📌🔥\s]+/, '').slice(0, 80) || 'Custom Recipe';
  let section: 'none' | 'ingredients' | 'steps' = 'none';
  const ingredients: string[] = [];
  const steps: string[] = [];

  for (const line of lines.slice(1)) {
    const low = line.toLowerCase();
    if (/^(ingredients|you'?ll need|you will need)/.test(low)) {
      section = 'ingredients';
      continue;
    }
    if (/^(method|steps|procedure|instructions|directions|how to)/.test(low)) {
      section = 'steps';
      continue;
    }
    let cleaned = line.replace(/^[-•*–▪️✅👉🔸\s]+/, '');
    if (/^(step\s*)?\d+[.):-]\s*/i.test(cleaned)) {
      cleaned = cleaned.replace(/^(step\s*)?\d+[.):-]\s*/i, '');
      if (section === 'none') section = 'steps';
    }
    if (!cleaned) continue;
    if (section === 'ingredients') ingredients.push(cleaned);
    else if (section === 'steps') steps.push(cleaned);
    else if (/\d+\s*(g|gm|kg|ml|tbsp|tsp|cup|cups|pcs|nos)\b/i.test(cleaned)) ingredients.push(cleaned);
    else if (cleaned.length > 35) steps.push(cleaned);
  }

  const kcalMatch = raw.match(/(\d{2,4})\s*(?:k?cal|calories)/i) ?? raw.match(/calories[:\s]*(\d{2,4})/i);
  const protMatch = raw.match(/(\d{1,3})\s*g(?:ms)?\s*(?:of\s*)?protein/i) ?? raw.match(/protein[:\s-]*(\d{1,3})/i);
  const low = raw.toLowerCase();
  const meatWords = ['chicken', 'mutton', 'fish', 'prawn', 'shrimp', 'lamb', 'keema', 'salmon', 'tuna', 'basa', 'surmai', 'rohu', 'turkey'];
  const diet: DietPreference = meatWords.some((w) => low.includes(w))
    ? 'nonVeg'
    : low.includes('egg')
      ? 'eggetarian'
      : 'vegetarian';
  const mealType: MealType = /breakfast|omelette|chilla|dosa|upma/.test(low)
    ? 'breakfast'
    : low.includes('dinner')
      ? 'dinner'
      : low.includes('snack')
        ? 'snack'
        : 'lunch';

  return {
    title,
    ingredients,
    steps,
    kcal: kcalMatch ? Number(kcalMatch[1]) : 0,
    proteinG: protMatch ? Number(protMatch[1]) : 0,
    diet,
    mealType,
  };
}
