import type { DietPreference, MealType, Recipe } from '../types';

export function allowedDiets(pref: DietPreference): Set<DietPreference> {
  if (pref === 'nonVeg') return new Set(['nonVeg', 'eggetarian', 'vegetarian']);
  if (pref === 'eggetarian') return new Set(['eggetarian', 'vegetarian']);
  return new Set(['vegetarian']);
}

export const RECIPES: Recipe[] = [
  {
    id: 'pesarattu-egg-whites',
    title: 'Pesarattu (Moong Dosa) Stuffed with Egg White Podimas + Ginger Chutney',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 400,
    proteinG: 32,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Zinc', 'Folate', 'Protein'],
    ingredients: [
      '½ cup whole green moong, soaked 4–6 hrs',
      '4 egg whites + 1 whole egg',
      '1 small onion, green chilli, 1-inch ginger, curry leaves',
      '¼ tsp turmeric, ½ tsp crushed black pepper, salt',
      '1 tsp gingelly/groundnut oil (measured, for 2 dosas)',
      'Ginger chutney: 1 tbsp ginger, 1 red chilli, pinch tamarind & jaggery',
    ],
    steps: [
      'Grind soaked green moong with ginger, green chilli, cumin and salt into a smooth dosa batter.',
      'Scramble egg + whites with chopped onion, curry leaves, turmeric and pepper in a dry non-stick pan.',
      'Heat dosa tawa, brush with ½ tsp oil and spread batter thin.',
      'Cook until crisp, spoon egg podimas down the centre, fold and serve with ginger chutney.',
    ],
    tip: 'Green moong + eggs gives complete keratin-building amino acids with steady low-GI energy.',
  },
  {
    id: 'egg-podimas-ragi-dosa',
    title: 'South Indian Egg Podimas (Keerai & Pepper) + 2 Ragi Dosas',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 440,
    proteinG: 31,
    prepMinutes: 18,
    hairNutrients: ['Biotin', 'Iron', 'Calcium', 'Vitamin C'],
    ingredients: [
      '2 whole eggs + 3 egg whites',
      '1 cup chopped keerai (palak/amaranth leaves)',
      '1 small onion/shallots, 1 green chilli, curry leaves',
      '½ tsp mustard seeds, ½ tsp freshly cracked black pepper, salt',
      '1 tsp cold-pressed oil (measured)',
      '2 thin ragi dosas',
    ],
    steps: [
      'Heat 1 tsp oil; crackle mustard seeds and curry leaves.',
      'Sauté shallots and green chilli 2 minutes; add keerai and wilt briefly.',
      'Pour in whisked eggs + whites, season with salt and cracked pepper, and scramble gently.',
      'Serve hot with 2 crisp ragi dosas and a squeeze of lemon.',
    ],
    tip: 'Lemon juice boosts iron absorption from both ragi and keerai.',
  },
  {
    id: 'eggs-ragi-dosa-sambar',
    title: 'Boiled Eggs + Ragi Dosa with Drumstick Sambar',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 450,
    proteinG: 28,
    prepMinutes: 25,
    hairNutrients: ['Iron', 'Calcium', 'Biotin'],
    ingredients: [
      '2 whole boiled eggs + 2 boiled egg whites',
      '2 ragi dosas (½ cup ragi flour + 2 tbsp urad, fermented)',
      '1 cup drumstick & toor dal sambar',
      '1 tsp oil for tawa (measured)',
    ],
    steps: [
      'Boil eggs 9 minutes, cool, peel and season with pepper and salt.',
      'Heat tawa, wipe with ½ tsp oil per dosa and spread ragi batter thin.',
      'Cook until edges lift and serve hot with drumstick sambar and boiled eggs.',
    ],
    tip: 'Drumstick (moringa) in sambar is packed with vitamin C and hair-friendly micronutrients.',
  },
  {
    id: 'eggs-oats-upma',
    title: 'Boiled Eggs + South Indian Vegetable Oats Upma',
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
      '1 tsp oil, ½ tsp mustard seeds, ½ tsp urad dal, curry leaves',
      'Green chilli, ginger, salt, lemon, coriander',
    ],
    steps: [
      'Dry-roast oats 2 minutes and set aside.',
      'Heat 1 tsp oil; temper mustard seeds, urad dal, curry leaves, ginger and chilli.',
      'Sauté vegetables 3 minutes, add 1 cup water and salt; bring to a boil.',
      'Stir in oats and cook 2–3 minutes until fluffy. Finish with lemon and serve with boiled eggs.',
    ],
    tip: 'Egg yolks provide natural biotin while oats add cholesterol-lowering beta-glucan fiber.',
  },
  {
    id: 'keerai-omelette-idli',
    title: 'Keerai & Shallot Masala Omelette + 2 Idlis & Mint Chutney',
    diet: 'eggetarian',
    mealType: 'breakfast',
    kcal: 400,
    proteinG: 28,
    prepMinutes: 12,
    hairNutrients: ['Biotin', 'Iron', 'Vitamin C'],
    ingredients: [
      '2 whole eggs + 3 egg whites',
      '½ cup finely chopped keerai/palak & shallots',
      'Curry leaves, green chilli, black pepper, turmeric, salt',
      '1 tsp oil (measured)',
      '2 steamed idlis + 2 tbsp mint-coriander chutney (no heavy coconut)',
    ],
    steps: [
      'Whisk eggs, whites, keerai, shallots, curry leaves and spices.',
      'Heat 1 tsp oil in a non-stick pan on medium-low, pour and cook covered 2 minutes.',
      'Flip and cook 1 minute; serve with 2 steamed idlis and fresh mint chutney.',
    ],
    tip: 'Keep idlis to 2 pieces so protein stays the star of the plate.',
  },
  {
    id: 'chettinad-pepper-chicken',
    title: 'Chettinad Pepper Chicken (Low Oil) + Cucumber Pachadi + ½ Cup Rice',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 510,
    proteinG: 48,
    prepMinutes: 35,
    hairNutrients: ['Protein', 'Zinc', 'Vitamin B12', 'Iron'],
    ingredients: [
      '210 g skinless chicken breast/thigh, bite-sized',
      '1 tbsp freshly roasted & ground black pepper, fennel (sombu), cumin, coriander seeds',
      '1 cup shallots/onion, 1 tomato, ginger-garlic paste, curry leaves',
      '2 tsp gingelly or groundnut oil (measured)',
      'Pachadi: ½ cup low-fat curd, grated cucumber, mustard temper',
      '½ cup cooked matta or brown rice',
    ],
    steps: [
      'Dry-roast pepper, fennel, cumin and coriander seeds 1 minute and grind coarsely.',
      'Heat 2 tsp oil; temper curry leaves and sauté shallots + ginger-garlic until golden.',
      'Add tomato and turmeric; cook down 3 minutes, then sear chicken 5 minutes.',
      'Add ground Chettinad spice mix and ½ cup water; cover and simmer 15 minutes until semi-dry.',
      'Serve with ½ cup rice and chilled cucumber pachadi.',
    ],
    tip: 'Freshly cracked black pepper + fennel deliver huge South Indian flavor with only 2 tsp oil.',
  },
  {
    id: 'andhra-kodi-vepudu',
    title: 'Andhra Kodi Vepudu (Pan-Grilled Chicken Fry) + Keerai Kootu + ½ Cup Rice',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 490,
    proteinG: 47,
    prepMinutes: 35,
    hairNutrients: ['Protein', 'Iron', 'Zinc', 'Vitamin C'],
    ingredients: [
      '200 g skinless chicken, cubed',
      '1 onion sliced, 2 green chillies, curry leaves, ginger-garlic paste',
      '1 tsp Guntur/Kashmiri chilli, ½ tsp coriander powder, ½ tsp garam masala, turmeric',
      '2 tsp oil (measured)',
      '1 cup keerai (palak) kootu made with moong dal',
      '½ cup cooked brown/sona masoori rice',
    ],
    steps: [
      'Marinate chicken with turmeric, chilli powder, ginger-garlic and salt 15 minutes.',
      'Cook chicken covered in a non-stick kadai with 1 tsp oil and 2 tbsp water for 12 minutes.',
      'Uncover, add remaining 1 tsp oil, sliced onion, curry leaves and spices; roast dry 5–6 minutes.',
      'Plate with ½ cup rice and a generous serving of keerai kootu.',
    ],
    tip: 'Steaming first and roasting dry at the end mimics restaurant Kodi Vepudu with 75% less oil.',
  },
  {
    id: 'kerala-fish-pollichathu',
    title: 'Kerala Grilled/Baked Fish Pollichathu + Cabbage Thoran',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 410,
    proteinG: 42,
    prepMinutes: 30,
    hairNutrients: ['Omega-3', 'Protein', 'Selenium', 'Vitamin D'],
    ingredients: [
      '200 g seer (vanjaram), salmon, mackerel or basa fillet',
      '1 tsp chilli, ½ tsp turmeric, ½ tsp pepper, lemon, salt',
      'Masala: ½ cup shallots, 1 tomato, ginger-garlic, curry leaves',
      '1½ tsp coconut oil (measured)',
      '1½ cups cabbage & carrot thoran (lightly stir-fried with 1 tbsp grated coconut)',
    ],
    steps: [
      'Rub fish with chilli, turmeric, pepper and lemon; air-fry/bake at 200 °C for 10 minutes.',
      'Sauté shallots, ginger-garlic, curry leaves and tomato in 1 tsp coconut oil until thick.',
      'Spoon masala over fish (optionally wrapped in banana leaf/foil) and bake 5 more minutes.',
      'Serve with cabbage thoran stirred in ½ tsp coconut oil with mustard seeds.',
    ],
    tip: 'Fatty coastal fish (seer, salmon, sardines) supplies omega-3s that nourish hair follicles.',
  },
  {
    id: 'meen-kuzhambu',
    title: 'Low-Oil South Indian Meen Kuzhambu (Fish Curry) + ½ Cup Matta Rice',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 440,
    proteinG: 41,
    prepMinutes: 35,
    hairNutrients: ['Omega-3', 'Protein', 'Selenium'],
    ingredients: [
      '200 g firm fish pieces (vanjaram/salmon/rohu)',
      'Small lemon-sized tamarind soaked in ½ cup warm water',
      '10 shallots, 4 garlic cloves, 2 tomatoes, curry leaves',
      '½ tsp fenugreek (methi), ½ tsp mustard seeds, 1½ tsp kuzhambu chilli powder',
      '2 tsp gingelly (sesame) oil (measured)',
      '½ cup cooked Kerala matta or brown rice',
    ],
    steps: [
      'Heat 2 tsp gingelly oil; crackle mustard seeds, methi seeds and curry leaves.',
      'Sauté shallots and garlic 4 minutes, add tomatoes and cook soft.',
      'Add kuzhambu chilli powder, turmeric and tamarind extract + ½ cup water; simmer 10 minutes.',
      'Gently slide in fish pieces and simmer 6–7 minutes without stirring. Serve with ½ cup rice.',
    ],
    tip: 'Gingelly oil + tamarind + garlic creates classic Tamil/Andhra fish curry with zero cream.',
  },
  {
    id: 'chicken-rasam-poriyal',
    title: 'South Indian Pepper Chicken Rasam + Shredded Chicken + Beans Poriyal',
    diet: 'nonVeg',
    mealType: 'dinner',
    kcal: 390,
    proteinG: 44,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Zinc', 'Vitamin C', 'Iron'],
    ingredients: [
      '200 g skinless chicken breast/drumstick',
      '1 tomato, 1 tsp pepper-cumin-garlic crushed, tamarind pinch, curry leaves, coriander',
      '1½ cups green beans & carrot poriyal',
      '1½ tsp oil total (measured)',
    ],
    steps: [
      'Pressure-cook chicken with turmeric, crushed pepper-cumin-garlic, tomato and 2 cups water (3 whistles).',
      'Shred the chicken into a bowl; temper the broth with ½ tsp oil, mustard seeds and curry leaves.',
      'Stir-fry beans and carrots in 1 tsp oil with mustard seeds, urad dal and curry leaves.',
      'Serve piping hot chicken rasam + shredded chicken alongside beans poriyal.',
    ],
    tip: 'Ultra-light, high-protein dinner that digests cleanly before your 20:00 kitchen curfew.',
  },
  {
    id: 'pepper-chicken-vendakkai',
    title: 'Grilled Pepper-Curry Leaf Chicken + Vendakkai (Bhindi) Poriyal',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 450,
    proteinG: 50,
    prepMinutes: 30,
    hairNutrients: ['Protein', 'Iron', 'Vitamin C', 'Folate'],
    ingredients: [
      '210 g chicken breast strips',
      '2 tbsp curd, 1 tsp black pepper, ½ tsp turmeric, ginger-garlic, curry leaves, lemon',
      '200 g vendakkai (bhindi/okra), chopped',
      '2 tsp oil total (measured)',
    ],
    steps: [
      'Marinate chicken in curd, pepper, turmeric, ginger-garlic and lemon 20 minutes.',
      'Grill/air-fry at 200 °C for 14 minutes, brushing with ½ tsp oil.',
      'Sauté vendakkai in 1½ tsp oil with mustard seeds, curry leaves and onion until crisp.',
      'Plate with lemon wedges.',
    ],
    tip: '50 g lean protein — ideal lunch on Mon/Wed/Fri strength days.',
  },
  {
    id: 'south-indian-chicken-kosambari',
    title: 'Pepper Chicken & Moong Kosambari Salad with Lemon',
    diet: 'nonVeg',
    mealType: 'lunch',
    kcal: 420,
    proteinG: 45,
    prepMinutes: 18,
    hairNutrients: ['Protein', 'Vitamin C', 'Iron', 'Folate'],
    ingredients: [
      '180 g cooked/grilled pepper chicken, shredded',
      '½ cup soaked yellow moong dal (kosambari style)',
      '1 cup cucumber, grated carrot, pomegranate/tomato, coriander',
      '1 tsp oil tempered with mustard seeds, green chilli, hing & curry leaves',
      'Fresh lemon juice & salt',
    ],
    steps: [
      'Toss soaked moong dal, cucumber, carrot, coriander and shredded chicken in a bowl.',
      'Temper mustard seeds, green chilli and curry leaves in 1 tsp oil and pour over.',
      'Finish with generous lemon juice and toss well.',
    ],
    tip: 'Refreshing high-protein Karnataka-style kosambari bowl — great for meal prep.',
  },
  {
    id: 'muttai-roast-rasam',
    title: 'South Indian Muttai Roast (Whole + Whites) + Rasam & ½ Cup Rice',
    diet: 'eggetarian',
    mealType: 'dinner',
    kcal: 480,
    proteinG: 36,
    prepMinutes: 30,
    hairNutrients: ['Biotin', 'Iron', 'Zinc', 'Protein'],
    ingredients: [
      '2 whole boiled eggs + 4 boiled/steamed egg whites',
      '1 large onion sliced thin, 1 tomato, ginger-garlic, curry leaves',
      '½ tsp fennel powder, 1 tsp chilli, ½ tsp pepper, turmeric',
      '2 tsp oil (measured)',
      '1 cup pepper rasam + ½ cup cooked brown rice',
    ],
    steps: [
      'Heat 2 tsp oil, temper curry leaves and caramelize sliced onions with a pinch of salt.',
      'Add ginger-garlic, tomato and spices; cook to a rich semi-dry roast masala.',
      'Toss halved eggs and egg white cubes into the masala for 3 minutes.',
      'Serve with hot pepper rasam and ½ cup rice.',
    ],
    tip: 'Extra egg whites boost protein to 36 g while keeping calories under 500.',
  },
  {
    id: 'kerala-egg-curry-sambar',
    title: 'Kerala Nadan Egg Curry (Low Oil) + Sambar',
    diet: 'eggetarian',
    mealType: 'dinner',
    kcal: 490,
    proteinG: 38,
    prepMinutes: 30,
    hairNutrients: ['Biotin', 'Iron', 'Zinc', 'Protein'],
    ingredients: [
      '2 whole eggs + 4 steamed egg whites, cubed',
      '1 onion, 1 tomato, ginger-garlic, curry leaves',
      'Coriander powder, chilli, turmeric, pinch garam masala, 2 tbsp thin coconut milk',
      '1½ tsp coconut oil (measured)',
      '1 cup vegetable sambar',
    ],
    steps: [
      'Sauté onion, ginger-garlic and curry leaves in 1½ tsp coconut oil.',
      'Add tomato and spices; simmer with ½ cup water until smooth.',
      'Add eggs, white cubes and 2 tbsp light coconut milk; simmer 3 minutes and serve with sambar.',
    ],
    tip: 'Using just 2 tbsp light coconut milk keeps authentic Kerala taste without excess saturated fat.',
  },
  {
    id: 'pesarattu-paneer-bhurji',
    title: 'Pesarattu + Low-Fat Paneer Pepper Bhurji + Ginger Chutney',
    diet: 'vegetarian',
    mealType: 'breakfast',
    kcal: 440,
    proteinG: 27,
    prepMinutes: 20,
    hairNutrients: ['Protein', 'Calcium', 'Iron'],
    ingredients: [
      '2 thin green moong pesarattu dosas',
      '100 g low-fat paneer, crumbled',
      'Onion, capsicum, curry leaves, black pepper, turmeric',
      '1 tsp oil (measured) + ginger chutney',
    ],
    steps: [
      'Sauté onion, capsicum and curry leaves in ½ tsp oil; fold in crumbled paneer and black pepper.',
      'Make 2 crisp pesarattu dosas using ½ tsp oil.',
      'Stuff with paneer bhurji and serve with ginger chutney.',
    ],
    tip: 'High-protein vegetarian South Indian breakfast with ~27 g protein.',
  },
  {
    id: 'soya-pepper-fry-sambar',
    title: 'South Indian Soya Chunks Pepper Fry + Sambar + ½ Cup Brown Rice',
    diet: 'vegetarian',
    mealType: 'lunch',
    kcal: 480,
    proteinG: 33,
    prepMinutes: 25,
    hairNutrients: ['Protein', 'Iron', 'Zinc'],
    ingredients: [
      '55 g dry soya chunks, boiled & squeezed dry',
      '1 onion, curry leaves, 1 tsp pepper-fennel powder, ginger-garlic',
      '1½ tsp oil (measured)',
      '1 cup vegetable sambar + ½ cup cooked brown rice',
    ],
    steps: [
      'Boil soya chunks 5 minutes, rinse in cold water and squeeze dry.',
      'Heat 1½ tsp oil; temper curry leaves, sauté onion and ginger-garlic, then roast soya with pepper-fennel powder 6 minutes.',
      'Serve alongside sambar and ½ cup rice.',
    ],
    tip: 'Tastes like Chettinad pepper roast while delivering 33 g plant protein.',
  },
  {
    id: 'sundal-neer-mor',
    title: 'Black Chana / Moong Sundal + Neer Mor (Spiced Buttermilk)',
    diet: 'vegetarian',
    mealType: 'snack',
    kcal: 230,
    proteinG: 14,
    prepMinutes: 10,
    hairNutrients: ['Iron', 'Folate', 'Vitamin C', 'Probiotics'],
    ingredients: [
      '1 cup boiled black chana or sprouted green moong',
      '½ tsp oil, mustard seeds, urad dal, curry leaves, green chilli, lemon',
      '1 glass neer mor (spiced buttermilk with ginger, curry leaves, coriander)',
    ],
    steps: [
      'Temper mustard seeds, urad dal, chilli and curry leaves in ½ tsp oil.',
      'Toss boiled chana/moong for 2 minutes and finish with lemon.',
      'Pair with a chilled glass of spiced neer mor.',
    ],
    tip: 'Ideal 4 pm South Indian snack to stay full until dinner with zero junk calories.',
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
  const meatWords = ['chicken', 'kodi', 'kozhi', 'mutton', 'fish', 'meen', 'prawn', 'shrimp', 'lamb', 'keema', 'salmon', 'vanjaram', 'seer', 'basa'];
  const diet: DietPreference = meatWords.some((w) => low.includes(w))
    ? 'nonVeg'
    : low.includes('egg') || low.includes('muttai')
      ? 'eggetarian'
      : 'vegetarian';
  const mealType: MealType = /breakfast|omelette|pesarattu|dosa|idli|upma|podimas/.test(low)
    ? 'breakfast'
    : low.includes('dinner') || low.includes('rasam')
      ? 'dinner'
      : low.includes('snack') || low.includes('sundal')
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
