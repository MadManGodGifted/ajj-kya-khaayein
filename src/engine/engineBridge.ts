// Canonical script load order from `all/API_CONTRACT.md`:
// data.js -> customers.js -> scoring.js -> game.js
import '../../data.js';
import '../../customers.js';
import '../../scoring.js';
import '../../game.js';

import type {
  ApiError,
  BaseCustomer,
  Customer,
  CustomerAppearance,
  DayConfig,
  DailySummary,
  EffectiveCustomer,
  FinalResults,
  GameState,
  MealSummary,
  RawIngredient,
  StateMutationResponse,
  SubmitMealResponse,
} from '../types/game';

interface GameEngineGlobal {
  startGame: () => GameState | ApiError;
  getGameState: () => GameState | null;
  getCurrentCustomer: () => EffectiveCustomer | null;
  getPantry: () => RawIngredient[];
  getDayConfig: () => DayConfig | null;
  addIngredient: (ingredientId: string, quantity?: number) => StateMutationResponse;
  removeIngredient: (ingredientId: string, quantity?: number) => StateMutationResponse;
  setIngredientQuantity: (ingredientId: string, quantity: number) => StateMutationResponse;
  getMealSummary: () => MealSummary;
  submitMeal: () => SubmitMealResponse;
  nextCustomer: () => StateMutationResponse;
  getDailySummary: () => DailySummary | null;
  startNextDay: () => GameState | ApiError;
  getFinalResults: () => FinalResults | null;
  restartGame: () => GameState | ApiError;
  systems: {
    calculateDayDifficulty: (
      day: number,
      config: Record<string, unknown>
    ) => {
      budgetMultiplier: number;
      targetWidthMultiplier: number;
      preferenceStrictnessOffset: number;
    };
    buildEffectiveCustomer: (
      baseCustomer: BaseCustomer,
      day: number,
      config: Record<string, unknown>
    ) => EffectiveCustomer;
    calculateMealSummary: (meal: Record<string, number>) => MealSummary;
  };
}

interface GameConfigGlobal {
  maxQuantityPerIngredient: number;
  customersPerDay: number;
  startingReputation: number;
  maxReputation: number;
  minReputation: number;
  maxDays: number;
  difficulty: DayConfig['difficulty'];
  reputationBands: Array<{ minAverage: number; change: number }>;
  [key: string]: unknown;
}

const g = (typeof window !== 'undefined' ? window : globalThis) as unknown as {
  GameEngine: GameEngineGlobal;
  GAME_CONFIG: GameConfigGlobal;
  PANTRY_INGREDIENTS: RawIngredient[];
  CUSTOMERS: BaseCustomer[];
};

/**
 * Keep an immutable snapshot of Person 3's balanced local customers
 * from `customers.js` as the default fallback when Supabase is not configured.
 */
const DEFAULT_LOCAL_CUSTOMERS: BaseCustomer[] = Array.isArray(g.CUSTOMERS)
  ? g.CUSTOMERS.map((c) => ({
      ...c,
      targets: {
        calories: { ...c.targets.calories },
        protein: { ...c.targets.protein },
        carbs: { ...c.targets.carbs },
        fat: { ...c.targets.fat },
      },
      preferences: { ...c.preferences },
    }))
  : [];

/**
 * Palette & style presets so any of the 50 Supabase customer identities
 * (as well as the 5 base customers from `customers.js`) renders with a crisp,
 * deterministic pixel-art SVG sprite when no `image_path` / `spriteUrl` is set.
 */
const APPEARANCE_PRESETS: Record<string, CustomerAppearance> = {
  gym_bro: {
    hairColor: '#241a18',
    hairHighlight: '#3d2c28',
    skinColor: '#f0b88f',
    skinShade: '#d9956b',
    shirtColor: '#f2e8d5',
    shirtShade: '#d8c9ae',
    hairStyle: 'messy',
  },
  broke_student: {
    hairColor: '#211715',
    hairHighlight: '#362723',
    skinColor: '#e0a075',
    skinShade: '#c48157',
    shirtColor: '#6f8f45',
    shirtShade: '#536d31',
    hairStyle: 'spiky',
  },
  balanced_eater: {
    hairColor: '#231919',
    hairHighlight: '#3b2b2b',
    skinColor: '#e8ad82',
    skinShade: '#ce8e62',
    shirtColor: '#d95c78',
    shirtShade: '#b5445e',
    hairStyle: 'shoulder',
  },
  picky_eater: {
    hairColor: '#1e1615',
    hairHighlight: '#332523',
    skinColor: '#d9986d',
    skinShade: '#bc7b53',
    shirtColor: '#567891',
    shirtShade: '#3d586c',
    hairStyle: 'glasses',
    hasGlasses: true,
  },
  light_eater: {
    hairColor: '#261b18',
    hairHighlight: '#3e2d28',
    skinColor: '#d3956e',
    skinShade: '#b57853',
    shirtColor: '#e9e2d8',
    shirtShade: '#cdc2b4',
    hairStyle: 'shoulder',
  },
};

const FALLBACK_SKIN_TONES: Array<[string, string]> = [
  ['#f0b88f', '#d9956b'],
  ['#e8ad82', '#ce8e62'],
  ['#e0a075', '#c48157'],
  ['#d9986d', '#bc7b53'],
  ['#d3956e', '#b57853'],
  ['#c4865f', '#a66b47'],
];

const FALLBACK_SHIRTS: Array<[string, string]> = [
  ['#f2e8d5', '#d8c9ae'],
  ['#d95c78', '#b5445e'],
  ['#6f8f45', '#536d31'],
  ['#567891', '#3d586c'],
  ['#c97b38', '#9e5c24'],
  ['#7d5a87', '#5e4166'],
  ['#4e8c7f', '#386b60'],
];

const FALLBACK_HAIR_STYLES: CustomerAppearance['hairStyle'][] = [
  'messy',
  'spiky',
  'shoulder',
  'glasses',
  'short',
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getAppearanceForCustomer(
  customer: Pick<BaseCustomer, 'id' | 'name' | 'archetype'>
): CustomerAppearance {
  const direct = APPEARANCE_PRESETS[customer.id];
  if (direct) return direct;

  const h = hashString(`${customer.id}:${customer.name}`);
  const [skinColor, skinShade] = FALLBACK_SKIN_TONES[h % FALLBACK_SKIN_TONES.length];
  const [shirtColor, shirtShade] =
    FALLBACK_SHIRTS[(h >> 3) % FALLBACK_SHIRTS.length];
  const hairStyle = FALLBACK_HAIR_STYLES[(h >> 6) % FALLBACK_HAIR_STYLES.length];

  return {
    hairColor: h % 2 === 0 ? '#241a18' : '#1e1615',
    hairHighlight: h % 2 === 0 ? '#3d2c28' : '#362723',
    skinColor,
    skinShade,
    shirtColor,
    shirtShade,
    hairStyle,
    hasGlasses: hairStyle === 'glasses',
  };
}

export function toDisplayCustomer(eff: EffectiveCustomer): Customer {
  return {
    ...eff,
    appearance: getAppearanceForCustomer(eff),
  };
}

/**
 * Returns the remaining unserved effective customers for the current day
 * (starting with the active customer at index 0) so the depth queue renders accurately.
 */
export function getRemainingQueueForDay(state: GameState): Customer[] {
  const customers = Array.isArray(g.CUSTOMERS) ? g.CUSTOMERS : [];
  if (customers.length === 0 || !state.currentCustomer) {
    return [];
  }
  const remaining: Customer[] = [];
  for (let i = state.customerIndex; i < customers.length; i += 1) {
    const base = customers[i];
    if (!base) continue;
    const eff =
      i === state.customerIndex
        ? state.currentCustomer
        : g.GameEngine.systems.buildEffectiveCustomer(base, state.day, g.GAME_CONFIG);
    remaining.push(toDisplayCustomer(eff));
  }
  return remaining;
}

export function setActiveDayCustomers(customers: BaseCustomer[]): void {
  if (!Array.isArray(customers) || customers.length !== 5) {
    throw new Error('Daily queue must contain exactly 5 customers.');
  }
  g.CUSTOMERS = customers.map((c) => ({
    ...c,
    targets: {
      calories: { ...c.targets.calories },
      protein: { ...c.targets.protein },
      carbs: { ...c.targets.carbs },
      fat: { ...c.targets.fat },
    },
    preferences: { ...c.preferences },
  }));
}

export function restoreDefaultCustomers(): void {
  g.CUSTOMERS = DEFAULT_LOCAL_CUSTOMERS.map((c) => ({
    ...c,
    targets: {
      calories: { ...c.targets.calories },
      protein: { ...c.targets.protein },
      carbs: { ...c.targets.carbs },
      fat: { ...c.targets.fat },
    },
    preferences: { ...c.preferences },
  }));
}

export function getDefaultLocalCustomers(): BaseCustomer[] {
  return DEFAULT_LOCAL_CUSTOMERS;
}

export function getEngineConfig(): GameConfigGlobal {
  return g.GAME_CONFIG;
}

export const engine = {
  startGame: () => g.GameEngine.startGame(),
  restartGame: () => g.GameEngine.restartGame(),
  getGameState: () => g.GameEngine.getGameState(),
  getCurrentCustomer: () => g.GameEngine.getCurrentCustomer(),
  getPantry: () => g.GameEngine.getPantry(),
  getDayConfig: () => g.GameEngine.getDayConfig(),
  addIngredient: (id: string, qty?: number) => g.GameEngine.addIngredient(id, qty),
  removeIngredient: (id: string, qty?: number) => g.GameEngine.removeIngredient(id, qty),
  setIngredientQuantity: (id: string, qty: number) =>
    g.GameEngine.setIngredientQuantity(id, qty),
  getMealSummary: () => g.GameEngine.getMealSummary(),
  submitMeal: () => g.GameEngine.submitMeal(),
  nextCustomer: () => g.GameEngine.nextCustomer(),
  getDailySummary: () => g.GameEngine.getDailySummary(),
  startNextDay: () => g.GameEngine.startNextDay(),
  getFinalResults: () => g.GameEngine.getFinalResults(),
};
