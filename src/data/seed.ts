import type { AppState, DrinkType, EquipmentTag, HabitBlock, UserProfile } from '../types';

export const EQUIPMENT_META: { id: EquipmentTag; label: string }[] = [
  { id: 'bodyweight', label: 'Bodyweight' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'kettlebell', label: 'Kettlebell' },
  { id: 'bench', label: 'Bench / Chair' },
  { id: 'bands', label: 'Resistance Band' },
  { id: 'machines', label: 'Barbell / Cables / Machines' },
  { id: 'cardio_machine', label: 'Treadmill / Bike' },
  { id: 'pullup_bar', label: 'Pull-Up Bar / TRX' },
  { id: 'mat', label: 'Mat / Foam Roller' },
];

export const GYM_GEAR: EquipmentTag[] = [
  'bodyweight',
  'dumbbells',
  'kettlebell',
  'bench',
  'bands',
  'machines',
  'cardio_machine',
  'pullup_bar',
  'mat',
];

export const HOME_GEAR: EquipmentTag[] = ['bodyweight', 'dumbbells', 'bench', 'mat'];

export const DRINK_META: Record<
  DrinkType,
  { label: string; defaultVolumeML: number; defaultKcal: number; isAlcohol: boolean; color: string }
> = {
  water: {
    label: 'Water',
    defaultVolumeML: 500,
    defaultKcal: 0,
    isAlcohol: false,
    color: '#3b82f6',
  },
  electrolytes: {
    label: 'Electrolytes/Chaas',
    defaultVolumeML: 250,
    defaultKcal: 40,
    isAlcohol: false,
    color: '#14b8a6',
  },
  teaCoffee: {
    label: 'Tea/Coffee',
    defaultVolumeML: 150,
    defaultKcal: 60,
    isAlcohol: false,
    color: '#a16207',
  },
  sugary: {
    label: 'Sugary/Soda',
    defaultVolumeML: 330,
    defaultKcal: 140,
    isAlcohol: false,
    color: '#f59e0b',
  },
  beer: {
    label: 'Beer',
    defaultVolumeML: 330,
    defaultKcal: 150,
    isAlcohol: true,
    color: '#ef4444',
  },
  spirits: {
    label: 'Whiskey/Spirits',
    defaultVolumeML: 60,
    defaultKcal: 140,
    isAlcohol: true,
    color: '#dc2626',
  },
  wine: {
    label: 'Wine/Cocktails',
    defaultVolumeML: 150,
    defaultKcal: 125,
    isAlcohol: true,
    color: '#b91c1c',
  },
  other: {
    label: 'Other',
    defaultVolumeML: 250,
    defaultKcal: 50,
    isAlcohol: false,
    color: '#8b5cf6',
  },
};

export const SKINCARE_AM = ['Cleanse', 'Vitamin C serum', 'Moisturize', 'SPF 30+'];
export const SKINCARE_AM_OPTIONAL = 'Vitamin C serum (optional)';
export const SKINCARE_PM = ['Cleanse', 'Treatment (retinoid/niacinamide)', 'Night Moisturizer'];

/** Additional targeted skincare concerns with recommendations and wait times. */
export const SKINCARE_CONCERNS: { name: string; wait: string; tip: string; category: 'pore' | 'under-eye' | 'general' }[] = [
  {
    name: 'Close pores (cold water splash)',
    wait: 'Splash 10–15 times after cleansing',
    tip: 'Cold water temporarily tightens pores; follow with toner',
    category: 'pore',
  },
  {
    name: 'Pore-minimizing toner (niacinamide)',
    wait: 'Wait 30–60 sec to absorb',
    tip: '2–5% niacinamide helps regulate sebum and refine pore appearance',
    category: 'pore',
  },
  {
    name: 'Clay mask (1–2x week)',
    wait: 'Leave on 10 min, then rinse',
    tip: 'Use only on T-zone or oily areas; don’t over-dry',
    category: 'pore',
  },
  {
    name: 'Under-eye cream (caffeine + peptides)',
    wait: 'Pat gently, do not rub',
    tip: 'Ring finger only; apply before moisturizer',
    category: 'under-eye',
  },
  {
    name: 'Vitamin C serum (under-eye)',
    wait: 'Wait 1–2 min before moisturizer',
    tip: 'Brightens darkness over time; use AM only',
    category: 'under-eye',
  },
  {
    name: 'Cold spoon or eye mask',
    wait: '1–2 min under each eye',
    tip: 'Reduces puffiness and constricts blood vessels',
    category: 'under-eye',
  },
  {
    name: 'Dark spots (vitamin C + niacinamide)',
    wait: 'Apply AM, wait 1–2 min before SPF',
    tip: 'Hyperpigmentation from sun/acne; vitamin C fades spots over 8–12 weeks',
    category: 'general',
  },
  {
    name: 'White patches under beard',
    wait: 'Gently exfoliate 2x week',
    tip: 'Could be dry skin or fungal; use moisturizer, see dermatologist if spreading',
    category: 'general',
  },
  {
    name: 'Face bloating after alcohol',
    wait: 'Cold compress 5–10 min',
    tip: 'Alcohol dehydrates then causes water retention; drink water, reduce salt, elevate head while sleeping',
    category: 'general',
  },
  {
    name: 'White flakes under beard (dandruff)',
    wait: 'Wash 2–3x week with anti-dandruff shampoo',
    tip: 'Seborrheic dermatitis from yeast overgrowth; use zinc pyrithione or ketoconazole shampoo, moisturize beard',
    category: 'general',
  },
];

export const WATER_SCHEDULE_4L: {
  time: string;
  label: string;
  ml: number;
  cumulativeML: number;
}[] = [
  { time: '06:45', label: 'Wake-up / Pre-workout', ml: 500, cumulativeML: 500 },
  { time: '08:00', label: 'Morning hydration (before coffee/tea)', ml: 500, cumulativeML: 1000 },
  { time: '10:30', label: 'Mid-morning refill', ml: 500, cumulativeML: 1500 },
  { time: '12:15', label: 'Pre-lunch glass (helps satiety)', ml: 500, cumulativeML: 2000 },
  { time: '14:30', label: 'Early afternoon refill', ml: 500, cumulativeML: 2500 },
  { time: '16:30', label: 'Mid-afternoon / with guggillu or majjiga', ml: 500, cumulativeML: 3000 },
  { time: '18:15', label: 'Pre-dinner glass', ml: 500, cumulativeML: 3500 },
  { time: '19:30', label: 'Final sip before curfew (protects sleep)', ml: 500, cumulativeML: 4000 },
];

export function dateKeyFor(date: Date, tz?: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function activeTimeZone(profile: UserProfile): string | undefined {
  return profile.useDeviceTimeZone ? undefined : profile.timeZoneID || 'America/Chicago';
}

export function daysAgoDate(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

export function defaultHabits(): HabitBlock[] {
  const blocks: HabitBlock[] = [
    {
      id: 'habit-strength',
      title: 'Full-Body Strength Circuit',
      details:
        'Goblet Squat 3×8–12 @ 12 kg (25 lb) · Push-Up/Incline Press 3×8–15 (or 10 kg/hand) · One-Arm DB Row 3×8–12 @ 14 kg (30 lb) · DB RDL 3×8–12 @ 12 kg/hand · Farmer’s Carry 3×30–40m @ 16 kg/hand. Double progression: +1 rep/session, then +2 kg at top of range.',
      kind: 'strength',
      startMinutes: 7 * 60,
      endMinutes: 7 * 60 + 35,
      weekdays: [1, 3, 5], // Mon/Wed/Fri
      notify: true,
      isGuardrail: false,
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'habit-recovery',
      title: 'Active Recovery & Cardio',
      details:
        '25–30 min Zone-2 cardio (HR 115–132 bpm: brisk walk 5.0–5.8 km/h, 6–10% incline treadmill, or easy cycling) + 6–8 min 90/90 hip & T-spine mobility.',
      kind: 'recovery',
      startMinutes: 7 * 60,
      endMinutes: 7 * 60 + 30,
      weekdays: [2, 4, 6], // Tue/Thu/Sat
      notify: true,
      isGuardrail: false,
      sortOrder: 2,
      isActive: true,
    },
    ...WATER_SCHEDULE_4L.map((slot, idx) => {
      const [h, m] = slot.time.split(':').map(Number);
      const start = h * 60 + m;
      return {
        id: `habit-water-${idx + 1}`,
        title: `Water 500 mL — ${slot.label} (${(slot.cumulativeML / 1000).toFixed(1)}L)`,
        details: `Drink 500 mL at ${slot.time} to reach ${(slot.cumulativeML / 1000).toFixed(1)} L / 4.0 L today.`,
        kind: 'water' as const,
        startMinutes: start,
        endMinutes: start + 15,
        weekdays: [],
        notify: true,
        isGuardrail: false,
        sortOrder: 3 + idx,
        isActive: true,
      };
    }),
    {
      id: 'habit-skin-am',
      title: 'Morning Skincare Routine',
      details: 'Cleanse, moisturize, SPF 30+.',
      kind: 'skincareAM',
      startMinutes: 8 * 60 + 15,
      endMinutes: 8 * 60 + 25,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 11,
      isActive: true,
    },
    {
      id: 'habit-breakfast',
      title: 'High-Protein Hair-Health Breakfast',
      details: '30 g+ protein with biotin, iron, and zinc foods (eggs, moong, keerai).',
      kind: 'meal',
      startMinutes: 8 * 60 + 30,
      endMinutes: 9 * 60,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 12,
      isActive: true,
    },
    {
      id: 'habit-lunch',
      title: 'High-Protein Lunch',
      details: 'Lean protein, half plate vegetables, measured oil/ghee.',
      kind: 'meal',
      startMinutes: 12 * 60 + 30,
      endMinutes: 13 * 60,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 13,
      isActive: true,
    },
    {
      id: 'habit-steps',
      title: 'Post-Meal Step Block',
      details: 'Brisk 10–15 min walk; aim for similar walks after breakfast and dinner.',
      kind: 'steps',
      startMinutes: 13 * 60,
      endMinutes: 13 * 60 + 15,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 14,
      isActive: true,
    },
    {
      id: 'habit-dinner',
      title: 'Quick High-Protein Dinner',
      details: 'Lean protein + vegetables; keep carbs modest.',
      kind: 'meal',
      startMinutes: 18 * 60 + 30,
      endMinutes: 19 * 60,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 15,
      isActive: true,
    },
    {
      id: 'habit-curfew',
      title: 'Kitchen Curfew & Wind-Down',
      details: 'Stop eating 2–3 hrs before bed, dim lights, no screens.',
      kind: 'curfew',
      startMinutes: 20 * 60,
      endMinutes: 20 * 60 + 30,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 16,
      isActive: true,
    },
    {
      id: 'habit-skin-pm',
      title: 'Evening Skincare Routine',
      details: 'Cleanse, treatment, night moisturizer.',
      kind: 'skincarePM',
      startMinutes: 20 * 60 + 30,
      endMinutes: 20 * 60 + 40,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 17,
      isActive: true,
    },
    {
      id: 'habit-yoga-meditation',
      title: 'Yoga & Meditation (Mental Health)',
      details:
        '10 min gentle yoga flow (Surya Namaskar, Cat-Cow, Child’s Pose) + 5 min box breathing / mindfulness to lower stress and cortisol.',
      kind: 'mindfulness',
      startMinutes: 7 * 60 + 40,
      endMinutes: 7 * 60 + 55,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'habit-reading',
      title: 'Read a Book Before Sleep',
      details:
        '15–20 min paper book or Kindle (no phone scrolling) to wind down and improve deep sleep.',
      kind: 'reading',
      startMinutes: 20 * 60 + 45,
      endMinutes: 21 * 60 + 5,
      weekdays: [],
      notify: true,
      isGuardrail: false,
      sortOrder: 18,
      isActive: true,
    },
    {
      id: 'habit-guardrail',
      title: 'Alcohol Pause & Zero Liquid/Grazing Calories',
      details:
        'Daily guardrail (80/20 rule: stay consistent 80% of the time; skip mindless sipping or grazing).',
      kind: 'guardrail',
      startMinutes: 21 * 60 + 10,
      endMinutes: 21 * 60 + 15,
      weekdays: [],
      notify: true,
      isGuardrail: true,
      sortOrder: 19,
      isActive: true,
    },
  ];
  return blocks.sort((a, b) => a.startMinutes - b.startMinutes);
}

export function createInitialState(): AppState {
  const startDate = dateKeyFor(daysAgoDate(7));
  const sevenDaysAgo = daysAgoDate(7);
  sevenDaysAgo.setHours(7, 30, 0, 0);
  const yesterday = daysAgoDate(1);
  yesterday.setHours(7, 30, 0, 0);

  return {
    version: 6,
    theme: 'system',
    weightUnit: 'kg',
    waterGoalML: 4000,
    notificationsEnabled: true,
    defaultRestSeconds: 60,
    profile: {
      age: 33,
      sex: 'male',
      heightCm: 173,
      startingWeightKg: 99.0,
      targetWeightKg: 75.0,
      paceMinKgPerWeek: 0.5,
      paceMaxKgPerWeek: 1.0,
      proteinMinGPerKg: 1.6,
      proteinMaxGPerKg: 2.0,
      deficitMinKcal: 500,
      deficitMaxKcal: 750,
      activityFactor: 1.375,
      diet: 'nonVeg',
      timeZoneID: 'America/Chicago',
      useDeviceTimeZone: true,
      startDate,
      medicalCheckInIntervalDays: 90,
    },
    weights: [
      {
        id: 'seed-1',
        date: sevenDaysAgo.toISOString(),
        weightKg: 99.0,
        note: 'Starting weight',
        source: 'seed',
      },
      {
        id: 'seed-2',
        date: yesterday.toISOString(),
        weightKg: 98.4,
        note: 'Latest weight',
        source: 'seed',
      },
    ],
    habits: defaultHabits(),
    habitLogs: {},
    drinks: [],
    skincare: {},
    workouts: [],
    workoutLocation: 'gym',
    ownedEquipment: [...GYM_GEAR],
    lockedExercises: [],
    strengthPlan: ['goblet-squat', 'push-up', 'db-row', 'rdl', 'farmer-carry'],
    recoveryPlan: ['brisk-walk', 'hip-mobility'],
    measurements: [],
    customRecipes: [],
    mealPlan: [],
    mealLogs: {},
    dailyCheckIns: {},
    currentBook: '',
    readingLogs: {},
    weeklySnapshots: [],
    wearables: [],
    fastings: [],
  };
}
