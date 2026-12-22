import type { Customer, Ingredient, MealSummary, PlacedFoodItem, QueueSlotConfig } from '../types/game';

export const GAME_CONFIG = {
  maxItemsOnThali: 12,
  maxQuantityPerIngredient: 5,
};

/**
 * Asset paths — swap these with final spritesheets anytime without changing components.
 */
export const UI_ASSETS = {
  thali: '/assets/ui/thali.png',
  barCarbs: '/assets/ui/bar-carbs.png',
  barProtein: '/assets/ui/bar-protein.png',
  barCalories: '/assets/ui/bar-calories.png',
  barFat: '/assets/ui/bar-fat.png',
  meterSatiety: '/assets/ui/meter-satiety.png',
  meterBudget: '/assets/ui/meter-budget.png',
  meterSatisfaction: '/assets/ui/meter-satisfaction.png',
  ornateFrame: '/assets/ui/ornate-frame.png',
  iconCoin: '/assets/ui/icon-coin.png',
  iconHeart: '/assets/ui/icon-heart.png',
  iconStar: '/assets/ui/icon-star.png',
};

/**
 * Matches the 12 ingredients defined in `data.js` (`PANTRY_INGREDIENTS`).
 */
export const PANTRY_INGREDIENTS: Ingredient[] = [
  {
    id: 'cucumber',
    name: 'Cucumber',
    servingLabel: '1 bowl',
    calories: 25,
    protein: 1,
    carbs: 5,
    fat: 0.2,
    cost: 10,
    satiety: 4,
    satisfaction: 4,
    bloat: 1,
    spriteUrl: '/assets/food/cucumber.png',
  },
  {
    id: 'paneer',
    name: 'Paneer',
    servingLabel: '100g',
    calories: 265,
    protein: 18,
    carbs: 4,
    fat: 20,
    cost: 40,
    satiety: 6,
    satisfaction: 9,
    bloat: 5,
    spriteUrl: '/assets/food/paneer.png',
  },
  {
    id: 'eggs',
    name: 'Eggs',
    servingLabel: '2 eggs',
    calories: 155,
    protein: 13,
    carbs: 1,
    fat: 11,
    cost: 18,
    satiety: 7,
    satisfaction: 7,
    bloat: 2,
    spriteUrl: '/assets/food/eggs.png',
  },
  {
    id: 'rice',
    name: 'Cooked Rice',
    servingLabel: '1 bowl',
    calories: 205,
    protein: 4,
    carbs: 45,
    fat: 0.5,
    cost: 15,
    satiety: 7,
    satisfaction: 7,
    bloat: 5,
    spriteUrl: '/assets/food/rice.png',
  },
  {
    id: 'dal',
    name: 'Dal',
    servingLabel: '1 bowl',
    calories: 180,
    protein: 10,
    carbs: 28,
    fat: 3,
    cost: 15,
    satiety: 8,
    satisfaction: 6,
    bloat: 6,
    spriteUrl: '/assets/food/dal.png',
  },
  {
    id: 'curd',
    name: 'Curd',
    servingLabel: '1 bowl',
    calories: 100,
    protein: 5,
    carbs: 7,
    fat: 5,
    cost: 15,
    satiety: 5,
    satisfaction: 7,
    bloat: 2,
    spriteUrl: '/assets/food/curd.png',
  },
  {
    id: 'banana',
    name: 'Banana',
    servingLabel: '1 banana',
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
    cost: 8,
    satiety: 5,
    satisfaction: 7,
    bloat: 2,
    spriteUrl: '/assets/food/banana.png',
  },
  {
    id: 'soya_chunks',
    name: 'Soya Chunks',
    servingLabel: '50g dry',
    calories: 170,
    protein: 26,
    carbs: 16,
    fat: 0.5,
    cost: 15,
    satiety: 8,
    satisfaction: 5,
    bloat: 7,
    spriteUrl: '/assets/food/soya_chunks.png',
  },
  {
    id: 'roti',
    name: 'Roti',
    servingLabel: '2 rotis',
    calories: 210,
    protein: 6,
    carbs: 42,
    fat: 2,
    cost: 12,
    satiety: 8,
    satisfaction: 6,
    bloat: 4,
    spriteUrl: '/assets/food/roti.png',
  },
  {
    id: 'oats',
    name: 'Oats',
    servingLabel: '50g',
    calories: 190,
    protein: 6.5,
    carbs: 34,
    fat: 3.5,
    cost: 14,
    satiety: 9,
    satisfaction: 5,
    bloat: 3,
    spriteUrl: '/assets/food/oats.png',
  },
  {
    id: 'milk',
    name: 'Milk',
    servingLabel: '1 glass',
    calories: 150,
    protein: 8,
    carbs: 12,
    fat: 8,
    cost: 18,
    satiety: 6,
    satisfaction: 7,
    bloat: 4,
    spriteUrl: '/assets/food/milk.png',
  },
  {
    id: 'peanuts',
    name: 'Peanuts',
    servingLabel: '30g',
    calories: 170,
    protein: 8,
    carbs: 5,
    fat: 14,
    cost: 12,
    satiety: 7,
    satisfaction: 8,
    bloat: 4,
    spriteUrl: '/assets/food/peanuts.png',
  },
  {
    id: 'paratha',
    name: 'Plain Paratha',
    servingLabel: '1 paratha',
    calories: 240,
    protein: 5,
    carbs: 34,
    fat: 9,
    cost: 18,
    satiety: 8,
    satisfaction: 8,
    bloat: 5,
    spriteUrl: '/assets/food/paratha.png',
  },
  {
    id: 'basmati_rice',
    name: 'Basmati Rice',
    servingLabel: '1 bowl',
    calories: 215,
    protein: 4.5,
    carbs: 46,
    fat: 0.6,
    cost: 20,
    satiety: 7,
    satisfaction: 8,
    bloat: 4,
    spriteUrl: '/assets/food/basmati_rice.png',
  },
  {
    id: 'wheat_bread',
    name: 'Wheat Bread',
    servingLabel: '2 slices',
    calories: 140,
    protein: 5,
    carbs: 26,
    fat: 1.5,
    cost: 10,
    satiety: 5,
    satisfaction: 5,
    bloat: 3,
    spriteUrl: '/assets/food/wheat_bread.png',
  },
  {
    id: 'tofu',
    name: 'Tofu Cubes',
    servingLabel: '100g',
    calories: 145,
    protein: 15,
    carbs: 3,
    fat: 8,
    cost: 32,
    satiety: 6,
    satisfaction: 6,
    bloat: 3,
    spriteUrl: '/assets/food/tofu.png',
  },
  {
    id: 'chicken_curry',
    name: 'Chicken Curry',
    servingLabel: '1 bowl',
    calories: 285,
    protein: 24,
    carbs: 8,
    fat: 17,
    cost: 55,
    satiety: 8,
    satisfaction: 9,
    bloat: 5,
    spriteUrl: '/assets/food/chicken_curry.png',
  },
  {
    id: 'grilled_chicken',
    name: 'Grilled Chicken',
    servingLabel: '120g',
    calories: 200,
    protein: 32,
    carbs: 1,
    fat: 6,
    cost: 60,
    satiety: 8,
    satisfaction: 8,
    bloat: 2,
    spriteUrl: '/assets/food/grilled_chicken.png',
  },
  {
    id: 'dal_tadka',
    name: 'Dal Tadka',
    servingLabel: '1 bowl',
    calories: 220,
    protein: 11,
    carbs: 29,
    fat: 7,
    cost: 22,
    satiety: 8,
    satisfaction: 8,
    bloat: 6,
    spriteUrl: '/assets/food/dal_tadka.png',
  },
  {
    id: 'rajma',
    name: 'Rajma Curry',
    servingLabel: '1 bowl',
    calories: 235,
    protein: 12,
    carbs: 36,
    fat: 5,
    cost: 25,
    satiety: 9,
    satisfaction: 9,
    bloat: 7,
    spriteUrl: '/assets/food/rajma.png',
  },
  {
    id: 'chole',
    name: 'Chole Masala',
    servingLabel: '1 bowl',
    calories: 250,
    protein: 11,
    carbs: 38,
    fat: 6.5,
    cost: 26,
    satiety: 9,
    satisfaction: 9,
    bloat: 7,
    spriteUrl: '/assets/food/chole.png',
  },
  {
    id: 'aloo_gobi',
    name: 'Aloo Gobi',
    servingLabel: '1 bowl',
    calories: 175,
    protein: 4,
    carbs: 25,
    fat: 6.5,
    cost: 20,
    satiety: 7,
    satisfaction: 7,
    bloat: 5,
    spriteUrl: '/assets/food/aloo_gobi.png',
  },
  {
    id: 'bhindi_masala',
    name: 'Bhindi Masala',
    servingLabel: '1 bowl',
    calories: 145,
    protein: 3.5,
    carbs: 15,
    fat: 7.5,
    cost: 22,
    satiety: 6,
    satisfaction: 8,
    bloat: 3,
    spriteUrl: '/assets/food/bhindi_masala.png',
  },
  {
    id: 'palak_paneer',
    name: 'Palak Paneer',
    servingLabel: '1 bowl',
    calories: 260,
    protein: 14,
    carbs: 10,
    fat: 18,
    cost: 42,
    satiety: 7,
    satisfaction: 9,
    bloat: 4,
    spriteUrl: '/assets/food/palak_paneer.png',
  },
  {
    id: 'mixed_veg',
    name: 'Mixed Veg Sabzi',
    servingLabel: '1 bowl',
    calories: 155,
    protein: 4.5,
    carbs: 20,
    fat: 6,
    cost: 20,
    satiety: 7,
    satisfaction: 7,
    bloat: 3,
    spriteUrl: '/assets/food/mixed_veg.png',
  },
  {
    id: 'baingan_bharta',
    name: 'Baingan Bharta',
    servingLabel: '1 bowl',
    calories: 150,
    protein: 3,
    carbs: 16,
    fat: 8,
    cost: 22,
    satiety: 6,
    satisfaction: 8,
    bloat: 4,
    spriteUrl: '/assets/food/baingan_bharta.png',
  },
  {
    id: 'beetroot',
    name: 'Beetroot Slices',
    servingLabel: '1 bowl',
    calories: 55,
    protein: 2,
    carbs: 12,
    fat: 0.2,
    cost: 12,
    satiety: 4,
    satisfaction: 5,
    bloat: 2,
    spriteUrl: '/assets/food/beetroot.png',
  },
  {
    id: 'tomato',
    name: 'Tomato Slices',
    servingLabel: '1 bowl',
    calories: 30,
    protein: 1.5,
    carbs: 6,
    fat: 0.3,
    cost: 10,
    satiety: 3,
    satisfaction: 5,
    bloat: 1,
    spriteUrl: '/assets/food/tomato.png',
  },
  {
    id: 'cucumber_raita',
    name: 'Cucumber Raita',
    servingLabel: '1 bowl',
    calories: 90,
    protein: 4.5,
    carbs: 8,
    fat: 4,
    cost: 16,
    satiety: 5,
    satisfaction: 8,
    bloat: 1,
    spriteUrl: '/assets/food/cucumber_raita.png',
  },
  {
    id: 'ghee',
    name: 'Desi Ghee',
    servingLabel: '1 tbsp',
    calories: 130,
    protein: 0,
    carbs: 0,
    fat: 14.5,
    cost: 15,
    satiety: 3,
    satisfaction: 8,
    bloat: 4,
    spriteUrl: '/assets/food/ghee.png',
  },
  {
    id: 'curd_rice',
    name: 'Curd Rice',
    servingLabel: '1 bowl',
    calories: 230,
    protein: 6.5,
    carbs: 38,
    fat: 5.5,
    cost: 22,
    satiety: 8,
    satisfaction: 8,
    bloat: 3,
    spriteUrl: '/assets/food/curd_rice.png',
  },
  {
    id: 'green_chutney',
    name: 'Green Chutney',
    servingLabel: '1 bowl',
    calories: 35,
    protein: 1.5,
    carbs: 5,
    fat: 1,
    cost: 8,
    satiety: 2,
    satisfaction: 8,
    bloat: 1,
    spriteUrl: '/assets/food/green_chutney.png',
  },
  {
    id: 'apple',
    name: 'Apple',
    servingLabel: '1 apple',
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    cost: 16,
    satiety: 5,
    satisfaction: 7,
    bloat: 2,
    spriteUrl: '/assets/food/apple.png',
  },
  {
    id: 'orange',
    name: 'Orange',
    servingLabel: '1 orange',
    calories: 65,
    protein: 1.2,
    carbs: 16,
    fat: 0.2,
    cost: 12,
    satiety: 4,
    satisfaction: 7,
    bloat: 1,
    spriteUrl: '/assets/food/orange.png',
  },
  {
    id: 'papaya',
    name: 'Papaya Slices',
    servingLabel: '1 bowl',
    calories: 70,
    protein: 0.8,
    carbs: 17,
    fat: 0.3,
    cost: 14,
    satiety: 5,
    satisfaction: 7,
    bloat: 1,
    spriteUrl: '/assets/food/papaya.png',
  },
  {
    id: 'mixed_sprouts',
    name: 'Mixed Sprouts',
    servingLabel: '1 bowl',
    calories: 120,
    protein: 9,
    carbs: 19,
    fat: 1,
    cost: 15,
    satiety: 7,
    satisfaction: 6,
    bloat: 5,
    spriteUrl: '/assets/food/mixed_sprouts.png',
  },
];

/**
 * Placeholder queue data matching the 5 archetypes in `GAME_MECHANICS.md`
 * and visually styled to match the 5 characters in the reference image.
 * Later replace with Supabase fetch.
 */
export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'gym-bro',
    name: 'Aarav',
    archetype: 'Gym Bro · Cutting',
    dialogue: 'High protein, low carbs bhai! Cutting season hai.',
    budget: 100,
    targets: {
      calories: { min: 400, max: 550 },
      protein: { min: 30, max: 40 },
      carbs: { min: 20, max: 40 },
      fat: { min: 10, max: 20 },
    },
    preferences: { minSatiety: 6, minSatisfaction: 5, maxBloat: 5 },
    appearance: {
      hairColor: '#241a18',
      hairHighlight: '#3d2c28',
      skinColor: '#f0b88f',
      skinShade: '#d9956b',
      shirtColor: '#f2e8d5',
      shirtShade: '#d8c9ae',
      hairStyle: 'messy',
    },
  },
  {
    id: 'broke-student',
    name: 'Priya',
    archetype: 'Broke Student',
    dialogue: 'Sirf ₹40 hai bhaiya... pet bhar jaaye bas!',
    budget: 40,
    targets: {
      calories: { min: 400, max: 650 },
      protein: { min: 10, max: 25 },
      carbs: { min: 45, max: 90 },
      fat: { min: 5, max: 25 },
    },
    preferences: { minSatiety: 7, minSatisfaction: 4, maxBloat: 6 },
    appearance: {
      hairColor: '#231919',
      hairHighlight: '#3b2b2b',
      skinColor: '#e8ad82',
      skinShade: '#ce8e62',
      shirtColor: '#d95c78',
      shirtShade: '#b5445e',
      hairStyle: 'shoulder',
    },
  },
  {
    id: 'foodie',
    name: 'Rohan',
    archetype: 'Foodie',
    dialogue: 'Aaj kuch tasty aur mast bana do, paisa no tension.',
    budget: 120,
    targets: {
      calories: { min: 450, max: 750 },
      protein: { min: 10, max: 35 },
      carbs: { min: 40, max: 100 },
      fat: { min: 10, max: 35 },
    },
    preferences: { minSatiety: 5, minSatisfaction: 8, maxBloat: 7 },
    appearance: {
      hairColor: '#211715',
      hairHighlight: '#362723',
      skinColor: '#e0a075',
      skinShade: '#c48157',
      shirtColor: '#6f8f45',
      shirtShade: '#536d31',
      hairStyle: 'spiky',
    },
  },
  {
    id: 'bulking-student',
    name: 'Karthik',
    archetype: 'Bulking Student',
    dialogue: 'Full calories + protein chahiye, bulk chal raha hai!',
    budget: 110,
    targets: {
      calories: { min: 650, max: 900 },
      protein: { min: 25, max: 45 },
      carbs: { min: 65, max: 120 },
      fat: { min: 15, max: 35 },
    },
    preferences: { minSatiety: 7, minSatisfaction: 5, maxBloat: 7 },
    appearance: {
      hairColor: '#1e1615',
      hairHighlight: '#332523',
      skinColor: '#d9986d',
      skinShade: '#bc7b53',
      shirtColor: '#567891',
      shirtShade: '#3d586c',
      hairStyle: 'glasses',
      hasGlasses: true,
    },
  },
  {
    id: 'mixed-challenge',
    name: 'Kabir',
    archetype: 'Balanced Order',
    dialogue: 'Light, balanced, aur zyada mehnga nahi — perfect combo!',
    budget: 80,
    targets: {
      calories: { min: 450, max: 700 },
      protein: { min: 20, max: 35 },
      carbs: { min: 40, max: 85 },
      fat: { min: 10, max: 25 },
    },
    preferences: { minSatiety: 6, minSatisfaction: 6, maxBloat: 5 },
    appearance: {
      hairColor: '#261b18',
      hairHighlight: '#3e2d28',
      skinColor: '#d3956e',
      skinShade: '#b57853',
      shirtColor: '#e9e2d8',
      shirtShade: '#cdc2b4',
      hairStyle: 'short',
    },
  },
];

/**
 * Configurable queue slot positions (depth perspective matching the reference).
 * Slot 0 = active foreground customer, Slots 1–4 recede behind and to the right.
 */
export const QUEUE_SLOTS: QueueSlotConfig[] = [
  { xPct: 43, bottomPct: 0, scale: 1.0, opacity: 1, blurPx: 0, zIndex: 50 },
  { xPct: 52.5, bottomPct: 0, scale: 0.87, opacity: 0.96, blurPx: 0, zIndex: 40 },
  { xPct: 59.5, bottomPct: 1, scale: 0.77, opacity: 0.9, blurPx: 0, zIndex: 30 },
  { xPct: 65.5, bottomPct: 3, scale: 0.68, opacity: 0.82, blurPx: 0.3, zIndex: 20 },
  { xPct: 70.2, bottomPct: 6, scale: 0.59, opacity: 0.72, blurPx: 0.6, zIndex: 10 },
];

/**
 * Configurable default landing spots inside the empty thali ellipse (xPct, yPct).
 * Cycles nicely so multiple added food items spread out naturally instead of stacking.
 */
export const THALI_DROP_SLOTS: Array<{ xPct: number; yPct: number }> = [
  { xPct: 50, yPct: 43 },
  { xPct: 29, yPct: 41 },
  { xPct: 71, yPct: 41 },
  { xPct: 38, yPct: 54 },
  { xPct: 62, yPct: 54 },
  { xPct: 38, yPct: 30 },
  { xPct: 62, yPct: 30 },
  { xPct: 23, yPct: 48 },
  { xPct: 77, yPct: 48 },
  { xPct: 50, yPct: 58 },
  { xPct: 50, yPct: 27 },
  { xPct: 30, yPct: 33 },
];

export interface ServingReaction {
  score: number;
  mood: 'love' | 'happy' | 'meh' | 'bad';
  message: string;
  reputationDelta: number;
}

/**
 * Evaluates a served meal against the customer's targets, budget, satiety, satisfaction, and bloat.
 * Returns a score (0-100), pixel emoji mood, thank-you/reaction message, and reputation delta.
 */
export function evaluateServing(summary: MealSummary, customer: Customer): ServingReaction {
  const rangeScore = (val: number, min: number, max: number, tol: number) => {
    if (val >= min && val <= max) return 1;
    const dist = val < min ? min - val : val - max;
    return Math.max(0, 1 - dist / tol);
  };

  // Nutrition (45 pts): tighter tolerances so off-target meals lose real points
  const nutritionScore =
    (rangeScore(summary.calories, customer.targets.calories.min, customer.targets.calories.max, 110) +
      rangeScore(summary.protein, customer.targets.protein.min, customer.targets.protein.max, 10) +
      rangeScore(summary.carbs, customer.targets.carbs.min, customer.targets.carbs.max, 22) +
      rangeScore(summary.fat, customer.targets.fat.min, customer.targets.fat.max, 10)) *
    (45 / 4);

  // Budget (18 pts): staying within budget helps, but won't rescue a bad meal
  const remainingRatio = Math.max(
    0,
    Math.min(1, (customer.budget - summary.cost) / Math.max(1, customer.budget))
  );
  const budgetScore = summary.cost <= customer.budget ? 18 * (0.55 + 0.45 * remainingRatio) : 0;

  // Satiety & Satisfaction compared directly against customer's minimum expectations (14 + 13 pts)
  const satietyRatio =
    customer.preferences.minSatiety <= 0
      ? 1
      : Math.min(1, summary.satiety / customer.preferences.minSatiety);
  const satietyScore = 14 * Math.pow(Math.max(0, satietyRatio), 1.35);

  const satisfactionRatio =
    customer.preferences.minSatisfaction <= 0
      ? 1
      : Math.min(1, summary.satisfaction / customer.preferences.minSatisfaction);
  const satisfactionScore = 13 * Math.pow(Math.max(0, satisfactionRatio), 1.35);

  // Bloat penalty (10 pts): full points at or below maxBloat, drops sharply above
  const bloatScore =
    summary.bloat <= customer.preferences.maxBloat
      ? 10
      : Math.max(0, 10 * (1 - (summary.bloat - customer.preferences.maxBloat) / 3.5));

  const score = Math.round(
    Math.max(0, Math.min(100, nutritionScore + budgetScore + satietyScore + satisfactionScore + bloatScore))
  );

  if (score >= 82) {
    return {
      score,
      mood: 'love',
      message: 'Thanks bhai! Ekdum mast khana tha! ❤',
      reputationDelta: 5,
    };
  }
  if (score >= 68) {
    return {
      score,
      mood: 'happy',
      message: 'Thanks! Sahi tha, maza aa gaya!',
      reputationDelta: 1,
    };
  }
  if (score >= 52) {
    return {
      score,
      mood: 'meh',
      message: 'Hmm... expectations se thoda kam tha bhai.',
      reputationDelta: -8,
    };
  }
  if (score >= 35) {
    return {
      score,
      mood: 'bad',
      message: 'Arre yaar, yeh mere order jaisa bilkul nahi hai!',
      reputationDelta: -16,
    };
  }
  return {
    score,
    mood: 'bad',
    message: 'Arre bhai, yeh kya bana diya?!',
    reputationDelta: -24,
  };
}

export function calculateMealSummary(
  placedItems: PlacedFoodItem[],
  ingredients: Ingredient[]
): MealSummary {
  const byId = new Map(ingredients.map((item) => [item.id, item]));
  const summary: MealSummary = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    cost: 0,
    satiety: 0,
    satisfaction: 0,
    bloat: 0,
    servings: 0,
  };

  let weightedSatiety = 0;
  let weightedSatisfaction = 0;
  let weightedBloat = 0;

  for (const placed of placedItems) {
    const item = byId.get(placed.ingredientId);
    if (!item) continue;
    summary.calories += item.calories;
    summary.protein += item.protein;
    summary.carbs += item.carbs;
    summary.fat += item.fat;
    summary.cost += item.cost;
    summary.servings += 1;
    weightedSatiety += item.satiety;
    weightedSatisfaction += item.satisfaction;
    weightedBloat += item.bloat;
  }

  if (summary.servings > 0) {
    summary.satiety = weightedSatiety / summary.servings;
    summary.satisfaction = weightedSatisfaction / summary.servings;
    summary.bloat = weightedBloat / summary.servings;
  }

  return summary;
}

function scaleRange(
  range: { min: number; max: number },
  day: number,
  raiseMinFactor = 0
): { min: number; max: number } {
  const mid = (range.min + range.max) / 2;
  const half = (range.max - range.min) / 2;
  const widthMult = Math.max(0.55, 1 - (day - 1) * 0.07);
  const newHalf = Math.max(3, half * widthMult);
  const minBoost = raiseMinFactor * (day - 1);
  const newMin = Math.round(mid - newHalf + minBoost);
  const newMax = Math.max(newMin + 5, Math.round(mid + newHalf + minBoost * 0.4));
  return { min: newMin, max: newMax };
}

const EASTER_EGG_TEMPLATES: Array<{
  id: string;
  name: string;
  archetype: string;
  dialogues: string[];
  specialVariant: 'anime' | 'tung_tung' | 'bananini';
  budget: number;
  targets: Customer['targets'];
  preferences: Customer['preferences'];
}> = [
  {
    id: 'easter-anime',
    name: 'Kaito-kun',
    archetype: 'Anime Protagonist ★',
    dialogues: [
      'Nani?! Mere macros 9000+ power level ke hone chahiye, senpai!',
      "B-baka! Mujhe bas high-protein thali chahiye... it's not like I'm hungry!",
      'Mera Domain Expansion: Unlimited Paneer! Jaldi serve karo!',
    ],
    specialVariant: 'anime',
    budget: 115,
    targets: {
      calories: { min: 500, max: 720 },
      protein: { min: 28, max: 45 },
      carbs: { min: 35, max: 75 },
      fat: { min: 10, max: 25 },
    },
    preferences: { minSatiety: 6, minSatisfaction: 7, maxBloat: 5 },
  },
  {
    id: 'easter-tung-tung',
    name: 'Tung Tung Sahur',
    archetype: '3AM Brainrot ★',
    dialogues: [
      'TUNG TUNG TUNG SAHUR! Subah ke 3 baje bhi full energy chahiye bhai!',
      'TUNG TUNG TUNG! Agar khana late hua toh dhol baja dunga!',
    ],
    specialVariant: 'tung_tung',
    budget: 95,
    targets: {
      calories: { min: 520, max: 780 },
      protein: { min: 18, max: 36 },
      carbs: { min: 50, max: 95 },
      fat: { min: 12, max: 28 },
    },
    preferences: { minSatiety: 7, minSatisfaction: 6, maxBloat: 6 },
  },
  {
    id: 'easter-bananini',
    name: 'Chimpanzini',
    archetype: 'Bananini ★',
    dialogues: [
      'CHIMPANZINI BANANINI! Banana aur curd do warna tung tung!',
      'OOOH BANANINI! Potassium aur tasty khana chahiye bhaiya!',
    ],
    specialVariant: 'bananini',
    budget: 90,
    targets: {
      calories: { min: 420, max: 680 },
      protein: { min: 14, max: 30 },
      carbs: { min: 45, max: 90 },
      fat: { min: 8, max: 22 },
    },
    preferences: { minSatiety: 6, minSatisfaction: 8, maxBloat: 5 },
  },
];

/**
 * Generates progressively more demanding customer orders for each day,
 * keeps budget dialogues in sync with actual scaled budgets, and occasionally
 * spawns rare Anime or Brainrot Easter egg characters.
 */
export function generateCustomersForDay(day: number): Customer[] {
  const budgetMult = day <= 1 ? 1 : Math.max(0.62, 1 - (day - 1) * 0.06);
  const prefShift = day <= 1 ? 0 : Math.min(2, Math.floor((day - 1) * 0.6));

  const eggChance = day <= 1 ? 0.14 : 0.22;
  const maxEggs = day <= 1 ? 1 : 2;
  let spawnedEggs = 0;
  const usedEggIds = new Set<string>();

  return INITIAL_CUSTOMERS.map((c, idx) => {
    // Keep Day 1 slot 0 (Aarav) classic so the tutorial matches the first customer
    const canSpawnEgg =
      !(day === 1 && idx === 0) &&
      spawnedEggs < maxEggs &&
      Math.random() < eggChance;

    if (canSpawnEgg) {
      const availableEggs = EASTER_EGG_TEMPLATES.filter((e) => !usedEggIds.has(e.id));
      const egg = availableEggs[Math.floor(Math.random() * availableEggs.length)];
      if (egg) {
        spawnedEggs += 1;
        usedEggIds.add(egg.id);
        const scaledEggBudget = Math.max(30, Math.round(egg.budget * budgetMult));
        const dialogue =
          egg.dialogues[Math.floor(Math.random() * egg.dialogues.length)];

        return {
          id: `${egg.id}-d${day}-${idx}`,
          name: egg.name,
          archetype: egg.archetype,
          dialogue,
          budget: scaledEggBudget,
          targets:
            day <= 1
              ? egg.targets
              : {
                  calories: scaleRange(egg.targets.calories, day, 15),
                  protein: scaleRange(egg.targets.protein, day, 2),
                  carbs: scaleRange(egg.targets.carbs, day, 0),
                  fat: scaleRange(egg.targets.fat, day, 0),
                },
          preferences: {
            minSatiety: Math.min(9, egg.preferences.minSatiety + prefShift),
            minSatisfaction: Math.min(9, egg.preferences.minSatisfaction + prefShift),
            maxBloat: Math.max(3, egg.preferences.maxBloat - Math.floor(prefShift / 2)),
          },
          appearance: {
            ...c.appearance,
            specialVariant: egg.specialVariant,
          },
        };
      }
    }

    if (day <= 1) {
      return c;
    }

    const scaledBudget = Math.max(25, Math.round(c.budget * budgetMult));
    const syncedDialogue =
      c.id === 'broke-student'
        ? `Sirf ₹${scaledBudget} hai bhaiya... pet bhar jaaye bas!`
        : c.dialogue;

    return {
      ...c,
      budget: scaledBudget,
      dialogue: syncedDialogue,
      targets: {
        calories: scaleRange(c.targets.calories, day, 15),
        protein: scaleRange(c.targets.protein, day, 2),
        carbs: scaleRange(c.targets.carbs, day, 0),
        fat: scaleRange(c.targets.fat, day, 0),
      },
      preferences: {
        minSatiety: Math.min(9, c.preferences.minSatiety + prefShift),
        minSatisfaction: Math.min(9, c.preferences.minSatisfaction + prefShift),
        maxBloat: Math.max(3, c.preferences.maxBloat - Math.floor(prefShift / 2)),
      },
    };
  });
}
