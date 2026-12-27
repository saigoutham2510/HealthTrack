import type { DietPreference, MealType, Recipe } from '../types';

export function allowedDiets(pref: DietPreference): Set<DietPreference> {
  if (pref === 'nonVeg') return new Set(['nonVeg', 'eggetarian', 'vegetarian']);
  if (pref === 'eggetarian') return new Set(['eggetarian', 'vegetarian']);
  return new Set(['vegetarian']);
}

export const RECIPES: Recipe[] = [
  {
    id: 'pesarattu-egg-whites',
    title: 'Pesarattu Stuffed with Egg White Ukkiri + Allam Pachadi',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 400,
    proteinG: 32,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Zinc', 'Folate', 'Protein'],
    ingredients: [
      '½ cup whole green pesalu (green moong), soaked 4–6 hrs',
      '4 egg whites + 1 whole egg',
      '1 small onion, green chilli, 1-inch ginger (allam), cumin (jeelakarra), karivepaku',
      '¼ tsp pasupu (turmeric), ½ tsp miriyala podi (black pepper), salt',
      '1 tsp groundnut oil (measured, for 2 pesarattus)',
      'Allam pachadi: 1 tbsp ginger, 1 dry red chilli, pinch tamarind & jaggery',
    ],
    steps: [
      'Grind soaked pesalu with ginger, green chilli, cumin and salt into a smooth batter.',
      'Scramble egg + whites with chopped onion, karivepaku, turmeric and pepper in a dry non-stick pan.',
      'Heat tawa, wipe with ½ tsp oil and spread pesarattu thin.',
      'Cook crisp, fill with egg ukkiri, fold and serve hot with allam pachadi.',
    ],
    tip: 'Classic Andhra breakfast upgraded for fat loss — 32 g protein with low-GI green moong.',
  },
  {
    id: 'guddu-porutu-ragi-dosa',
    title: 'Guddu Porutu (Telugu Egg Bhurji with Palakura) + 2 Ragi Dosas',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 430,
    proteinG: 31,
    prepMinutes: 18,
    hairNutrients: ['Biotin', 'Iron', 'Calcium', 'Vitamin C'],
    ingredients: [
      '2 whole eggs + 3 egg whites',
      '1 cup chopped palakura (spinach) or thotakura',
      '1 small onion, 1 green chilli, karivepaku, ½ tsp ginger-garlic paste',
      '½ tsp karam (red chilli powder), ¼ tsp pasupu, ½ tsp dhaniyala podi, salt',
      '1 tsp groundnut oil (measured)',
      '2 thin ragi dosas',
    ],
    steps: [
      'Heat 1 tsp oil; sauté onion, green chilli, karivepaku and ginger-garlic 2 minutes.',
      'Add palakura and wilt briefly; sprinkle pasupu, karam and dhaniyala podi.',
      'Pour in whisked eggs + whites and scramble gently until fluffy.',
      'Serve with 2 crisp ragi dosas and fresh lemon juice.',
    ],
    tip: 'Squeezing lemon on palakura + ragi boosts non-heme iron absorption for stronger hair.',
  },
  {
    id: 'eggs-ragi-dosa-sambar',
    title: 'Boiled Eggs + Ragi Dosa with Munagakaya (Drumstick) Sambar',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 450,
    proteinG: 28,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Calcium', 'Biotin'],
    ingredients: [
      '2 whole boiled eggs + 2 boiled egg whites',
      '2 ragi dosas (½ cup ragi flour + 2 tbsp minapappu, fermented)',
      '1 cup munagakaya & kandi pappu (toor dal) sambar',
      '1 tsp oil for tawa (measured)',
    ],
    steps: [
      'Boil eggs 9 minutes, cool, peel and sprinkle with pepper and salt.',
      'Heat tawa, brush with ½ tsp oil per dosa and spread ragi batter thin.',
      'Cook until crisp at the edges and serve hot with munagakaya sambar and eggs.',
    ],
    tip: 'Munagakaya (drumstick) adds vitamin C, calcium and antioxidants.',
  },
  {
    id: 'eggs-oats-upma',
    title: 'Boiled Eggs + Andhra Vegetable Oats Upma (Popu & Karivepaku)',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 410,
    proteinG: 26,
    prepMinutes: 18,
    hairNutrients: ['Biotin', 'Zinc', 'Selenium'],
    ingredients: [
      '3 boiled eggs (2 whole + 1 extra white)',
      '½ cup rolled oats, dry-roasted',
      '½ cup carrot, beans, peas',
      '1 tsp oil, ½ tsp aavalu (mustard), ½ tsp minapappu, ½ tsp senagapappu, karivepaku',
      'Green chilli, ginger, salt, lemon, kothimeera',
    ],
    steps: [
      'Dry-roast oats 2 minutes and set aside.',
      'Heat 1 tsp oil; temper popu (aavalu, minapappu, senagapappu, karivepaku), ginger and chilli.',
      'Sauté vegetables 3 minutes, add 1 cup water and salt; bring to a boil.',
      'Stir in oats and cook 2–3 minutes until fluffy. Finish with lemon and serve with boiled eggs.',
    ],
    tip: 'Egg yolks give rich natural biotin while oats keep you full till lunch.',
  },
  {
    id: 'palakura-omelette-idli',
    title: 'Palakura & Ullipaya Masala Omelette + 2 Idlis & Pudina Pachadi',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 400,
    proteinG: 28,
    prepMinutes: 12,
    hairNutrients: ['Biotin', 'Iron', 'Vitamin C'],
    ingredients: [
      '2 whole eggs + 3 egg whites',
      '½ cup finely chopped palakura & onion (ullipaya)',
      'Karivepaku, green chilli, miriyala podi, pasupu, salt',
      '1 tsp oil (measured)',
      '2 steamed idlis + 2 tbsp pudina-kothimeera pachadi',
    ],
    steps: [
      'Whisk eggs, whites, palakura, onion, karivepaku and spices.',
      'Heat 1 tsp oil in a non-stick pan on medium-low; cook covered 2 minutes.',
      'Flip and cook 1 minute; serve with 2 steamed idlis and pudina pachadi.',
    ],
    tip: 'Keep idlis to 2 pieces and skip heavy peanut/coconut chutney to stay in your deficit.',
  },
  {
    id: 'andhra-kodi-vepudu',
    title: 'Andhra Kodi Vepudu (Low-Oil Chicken Fry) + Palakura Pappu + ½ Cup Rice',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 510,
    proteinG: 48,
    prepMinutes: 35,
    hairNutrients: ['Protein', 'Iron', 'Zinc', 'Vitamin C'],
    ingredients: [
      '210 g skinless chicken, cubed',
      '1 onion sliced, 2 green chillies, karivepaku, 1 tbsp allam-vellulli (ginger-garlic) paste',
      '1 tsp Guntur karam, 1 tsp dhaniyala podi, ½ tsp garam masala, ¼ tsp pasupu',
      '2 tsp groundnut oil (measured)',
      '¾ cup palakura pappu (spinach dal, light popu)',
      '½ cup cooked brown or sona masoori rice',
    ],
    steps: [
      'Marinate chicken with pasupu, karam, allam-vellulli paste and salt 15 minutes.',
      'Cook chicken covered in a non-stick pan with 1 tsp oil and 2 tbsp water for 12 minutes.',
      'Uncover, add remaining 1 tsp oil, sliced onion, green chillies, karivepaku and dhaniyala podi; roast dry 5–6 minutes.',
      'Plate with ½ cup rice and palakura pappu.',
    ],
    tip: 'Steaming first and dry-roasting at the end nails authentic Andhra Kodi Vepudu with 75% less oil.',
  },
  {
    id: 'telangana-miriyala-kodi',
    title: 'Telangana Miriyala Kodi (Pepper Chicken) + Perugu Pachadi + ½ Cup Rice',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 490,
    proteinG: 47,
    prepMinutes: 35,
    hairNutrients: ['Protein', 'Zinc', 'Vitamin B12', 'Iron'],
    ingredients: [
      '200 g skinless chicken breast/thigh',
      '1 tbsp freshly crushed miriyalu (black pepper), jeelakarra, dhaniyalu',
      '1 onion, 1 tomato, allam-vellulli paste, karivepaku, kothimeera',
      '2 tsp oil (measured)',
      'Perugu pachadi: ½ cup low-fat curd, grated cucumber/dosakaya, light popu',
      '½ cup cooked brown/sona masoori rice',
    ],
    steps: [
      'Heat 2 tsp oil; temper karivepaku and sauté onion + allam-vellulli paste until golden.',
      'Add tomato and pasupu; cook soft, then sear chicken 5 minutes.',
      'Add crushed miriyalu-jeelakarra-dhaniyalu mix and ½ cup water; simmer covered 15 minutes until semi-dry.',
      'Garnish with kothimeera and serve with ½ cup rice and chilled perugu pachadi.',
    ],
    tip: 'Crushed black pepper + garlic bring bold Telangana heat with minimal oil.',
  },
  {
    id: 'karivepaku-chicken-bendakaya',
    title: 'Grilled Karivepaku (Curry Leaf) Chicken + Bendakaya Vepudu',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 450,
    proteinG: 50,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Iron', 'Vitamin C', 'Folate'],
    ingredients: [
      '210 g chicken breast strips',
      '2 tbsp curd, 1 tbsp roasted karivepaku-pepper-garlic powder, pasupu, lemon',
      '200 g bendakaya (okra/bhindi), chopped',
      '2 tsp oil total (measured)',
    ],
    steps: [
      'Marinate chicken in curd, karivepaku-pepper-garlic spice and lemon 20 minutes.',
      'Air-fry or pan-grill at 200 °C for 14 minutes, brushing with ½ tsp oil.',
      'Sauté bendakaya in 1½ tsp oil with aavalu, karivepaku and onion uncovered until crisp.',
      'Plate with lemon wedges.',
    ],
    tip: '50 g lean protein + curry leaves (traditionally prized for hair health) — ideal strength-day lunch.',
  },
  {
    id: 'telugu-kodi-pesara-salad',
    title: 'Pepper Kodi & Pesara Pappu (Moong) Salad with Lemon & Popu',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 420,
    proteinG: 45,
    prepMinutes: 18,
    hairNutrients: ['Protein', 'Vitamin C', 'Iron', 'Folate'],
    ingredients: [
      '180 g grilled/shredded pepper chicken',
      '½ cup soaked yellow pesara pappu (vadappu style)',
      '1 cup cucumber, grated carrot, tomato, kothimeera',
      '1 tsp oil tempered with aavalu, green chilli, inguva & karivepaku',
      'Fresh lemon juice & salt',
    ],
    steps: [
      'Combine soaked pesara pappu, cucumber, carrot, tomato, kothimeera and shredded chicken.',
      'Temper aavalu, green chilli, inguva and karivepaku in 1 tsp oil and pour over.',
      'Squeeze generous lemon juice and toss well.',
    ],
    tip: 'Crunchy, refreshing high-protein Telugu vadappu-style bowl — zero heavy dressings.',
  },
  {
    id: 'nellore-chepala-pulusu',
    title: 'Low-Oil Andhra / Nellore Chepala Pulusu (Fish Curry) + ½ Cup Rice',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 440,
    proteinG: 41,
    prepMinutes: 35,
    hairNutrients: ['Omega-3', 'Protein', 'Selenium'],
    ingredients: [
      '200 g firm fish pieces (korameenu/seer/salmon/rohu)',
      'Lemon-sized tamarind (chintapandu) soaked in ½ cup warm water',
      '1 onion, 2 tomatoes, 4 garlic cloves, karivepaku, ½ tsp menthulu (fenugreek)',
      '1½ tsp Guntur karam, 1 tsp dhaniyala podi, ¼ tsp pasupu, optional 3 raw mango slices',
      '2 tsp groundnut or sesame oil (measured)',
      '½ cup cooked brown/sona masoori rice',
    ],
    steps: [
      'Heat 2 tsp oil; crackle aavalu, menthulu and karivepaku, then sauté onion and garlic.',
      'Add tomatoes, pasupu, karam and dhaniyala podi; cook 4 minutes.',
      'Pour in tamarind extract + ½ cup water (and raw mango slices if available); simmer 8 minutes.',
      'Slide fish pieces in gently and simmer 7 minutes without stirring. Serve with ½ cup rice.',
    ],
    tip: 'Fatty fish + tamarind + menthulu delivers authentic Nellore flavor with omega-3s for hair & heart.',
  },
  {
    id: 'andhra-chepala-vepudu',
    title: 'Tawa-Grilled Andhra Chepala Vepudu (Fish) + Beans / Cabbage Vepudu',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 400,
    proteinG: 42,
    prepMinutes: 25,
    hairNutrients: ['Omega-3', 'Protein', 'Vitamin C', 'Selenium'],
    ingredients: [
      '200 g fish fillet (vanjaram, salmon, basa or korameenu)',
      '1 tsp karam, ½ tsp pasupu, ½ tsp dhaniyala podi, 1 tsp allam-vellulli paste, lemon, karivepaku',
      '1½ cups chopped green beans or cabbage + carrot',
      '1½ tsp oil total (measured)',
    ],
    steps: [
      'Rub fish with spices, allam-vellulli paste and lemon; rest 15 minutes.',
      'Pan-grill or air-fry at 200 °C for 10–12 minutes using ½ tsp oil.',
      'Stir-fry beans/cabbage in 1 tsp oil with popu (aavalu, jeelakarra, karivepaku) and a pinch of garlic-chilli.',
      'Serve hot with lemon wedges.',
    ],
    tip: 'Light, high-protein dinner that digests easily before your 20:00 kitchen curfew.',
  },
  {
    id: 'telangana-kodi-charu',
    title: 'Telangana Kodi Charu (Chicken Rasam) + Shredded Chicken + Beerakaya Fry',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 390,
    proteinG: 44,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Zinc', 'Vitamin C', 'Iron'],
    ingredients: [
      '200 g skinless chicken breast/drumstick',
      '1 tomato, 1 tsp crushed miriyalu-jeelakarra-vellulli, pinch tamarind, karivepaku, kothimeera',
      '1½ cups beerakaya (ridge gourd) or beans stir-fry',
      '1½ tsp oil total (measured)',
    ],
    steps: [
      'Pressure-cook chicken with pasupu, crushed pepper-cumin-garlic, tomato and 2 cups water (3 whistles).',
      'Shred chicken into your bowl; temper the charu with ½ tsp oil, aavalu and karivepaku.',
      'Cook beerakaya in 1 tsp oil with onion, green chilli and karivepaku until tender.',
      'Serve steaming kodi charu + shredded chicken with beerakaya fry.',
    ],
    tip: 'Warm, soothing Telangana dinner — high protein, low carb, zero heaviness before sleep.',
  },
  {
    id: 'kodi-guddu-pulusu',
    title: 'Andhra Kodi Guddu Pulusu (Whole + Steamed Egg Whites) + ½ Cup Rice',
    diet: 'eggetarian',
    mealType: 'dinner',
    kcal: 480,
    proteinG: 38,
    prepMinutes: 30,
    hairNutrients: ['Biotin', 'Iron', 'Zinc', 'Protein'],
    ingredients: [
      '2 whole boiled eggs + 4 steamed egg whites, cubed',
      '1 onion, 1 tomato, allam-vellulli paste, karivepaku, small tamarind extract',
      '1 tsp karam, 1 tsp dhaniyala podi, ¼ tsp pasupu, pinch menthi podi',
      '2 tsp oil (measured)',
      '½ cup cooked brown/sona masoori rice',
    ],
    steps: [
      'Heat 2 tsp oil; sauté onion, karivepaku and allam-vellulli paste until golden.',
      'Add tomato and spices; cook 4 minutes, then add tamarind water + ½ cup water and simmer.',
      'Score boiled eggs and add along with steamed egg white cubes; simmer 5 minutes.',
      'Serve with ½ cup rice.',
    ],
    tip: 'Steamed egg white cubes soak up the tangy pulusu and double the protein without extra yolk calories.',
  },
  {
    id: 'guddu-ulli-karam-charu',
    title: 'Guddu Ulli Karam (Egg Onion Roast — Whole + Whites) + Miriyala Charu',
    diet: 'eggetarian',
    mealType: 'dinner',
    kcal: 470,
    proteinG: 37,
    prepMinutes: 25,
    hairNutrients: ['Biotin', 'Iron', 'Zinc', 'Protein'],
    ingredients: [
      '2 whole boiled eggs + 4 boiled/steamed egg whites',
      'Ulli karam paste: 1 onion, 3 garlic cloves, 1 tsp karam, ½ tsp jeelakarra, salt',
      'Karivepaku, 1½ tsp oil (measured)',
      '1 cup hot miriyala charu (pepper rasam)',
    ],
    steps: [
      'Grind onion, garlic, karam, jeelakarra and salt into a coarse ulli karam paste.',
      'Heat 1½ tsp oil; temper karivepaku and roast ulli karam paste 5 minutes until fragrant.',
      'Toss halved eggs and egg white cubes into the masala 3 minutes and serve with miriyala charu.',
    ],
    tip: 'Bold Andhra ulli karam flavor with 37 g protein and under 470 kcal.',
  },
  {
    id: 'pesarattu-paneer-bhurji',
    title: 'Pesarattu + Low-Fat Paneer Miriyala Bhurji + Allam Pachadi',
    diet: 'vegetarian',
    mealType: 'breakfast',
    kcal: 440,
    proteinG: 27,
    prepMinutes: 20,
    hairNutrients: ['Protein', 'Calcium', 'Iron'],
    ingredients: [
      '2 thin green moong pesarattus',
      '100 g low-fat paneer, crumbled',
      'Onion, capsicum, karivepaku, miriyala podi, pasupu',
      '1 tsp oil (measured) + allam pachadi',
    ],
    steps: [
      'Sauté onion, capsicum and karivepaku in ½ tsp oil; fold in crumbled paneer and black pepper.',
      'Make 2 crisp pesarattus with ½ tsp oil.',
      'Stuff with paneer bhurji and serve with allam pachadi.',
    ],
    tip: 'High-protein vegetarian Telugu breakfast (~27 g protein).',
  },
  {
    id: 'meal-maker-vepudu-pappu',
    title: 'Andhra Meal Maker (Soya Chunks) Vepudu + Tomato Pappu + ½ Cup Rice',
    diet: 'vegetarian',
    mealType: 'lunch',
    kcal: 480,
    proteinG: 33,
    prepMinutes: 25,
    hairNutrients: ['Protein', 'Iron', 'Zinc'],
    ingredients: [
      '55 g dry meal maker (soya chunks), boiled & squeezed dry',
      '1 onion, karivepaku, allam-vellulli paste, 1 tsp Guntur karam, 1 tsp dhaniyala podi',
      '1½ tsp oil (measured)',
      '¾ cup tomato pappu + ½ cup cooked brown rice',
    ],
    steps: [
      'Boil soya chunks 5 minutes, rinse in cold water and squeeze dry.',
      'Heat 1½ tsp oil; sauté onion, karivepaku and allam-vellulli, then roast soya with karam & dhaniyala podi 6 minutes.',
      'Serve alongside tomato pappu and ½ cup rice.',
    ],
    tip: 'Tastes like Andhra Kodi Vepudu while delivering 33 g plant protein.',
  },
  {
    id: 'guggillu-majjiga',
    title: 'Pesara / Senagalu Guggillu (Boiled Moong/Chana) + Majjiga',
    diet: 'vegetarian',
    mealType: 'snack',
    kcal: 230,
    proteinG: 14,
    prepMinutes: 10,
    hairNutrients: ['Iron', 'Folate', 'Vitamin C', 'Probiotics'],
    ingredients: [
      '1 cup boiled black senagalu (chana) or whole green pesalu',
      '½ tsp oil, aavalu, jeelakarra, karivepaku, green chilli, lemon, onion',
      '1 glass majjiga (spiced buttermilk with ginger, karivepaku, kothimeera)',
    ],
    steps: [
      'Temper aavalu, jeelakarra, green chilli and karivepaku in ½ tsp oil.',
      'Toss boiled senagalu/pesalu for 2 minutes; finish with chopped onion and lemon.',
      'Pair with a chilled glass of spiced majjiga.',
    ],
    tip: 'Classic 4:30 pm Telugu snack that kills evening cravings and counts toward your 4 L hydration.',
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
  const title =
    (lines[0] ?? 'Custom Recipe').replace(/^[#*\-•📌🔥\s]+/, '').slice(0, 80) || 'Custom Recipe';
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
    else if (/\d+\s*(g|gm|kg|ml|tbsp|tsp|cup|cups|pcs|nos)\b/i.test(cleaned))
      ingredients.push(cleaned);
    else if (cleaned.length > 35) steps.push(cleaned);
  }

  const kcalMatch =
    raw.match(/(\d{2,4})\s*(?:k?cal|calories)/i) ?? raw.match(/calories[:\s]*(\d{2,4})/i);
  const protMatch =
    raw.match(/(\d{1,3})\s*g(?:ms)?\s*(?:of\s*)?protein/i) ?? raw.match(/protein[:\s-]*(\d{1,3})/i);
  const low = raw.toLowerCase();
  const meatWords = [
    'chicken',
    'kodi',
    'mutton',
    'fish',
    'chepala',
    'royyalu',
    'prawn',
    'shrimp',
    'lamb',
    'keema',
    'salmon',
    'korameenu',
    'basa',
  ];
  const diet: DietPreference = meatWords.some((w) => low.includes(w))
    ? 'nonVeg'
    : low.includes('egg') || low.includes('guddu')
      ? 'eggetarian'
      : 'vegetarian';
  const mealType: MealType = /breakfast|omelette|pesarattu|dosa|idli|upma|porutu/.test(low)
    ? 'breakfast'
    : low.includes('dinner') || low.includes('charu') || low.includes('pulusu')
      ? 'dinner'
      : low.includes('snack') || low.includes('guggillu') || low.includes('majjiga')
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
