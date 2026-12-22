export interface Range {
  min: number;
  max: number;
}

export interface NutritionTargets {
  calories: Range;
  protein: Range;
  carbs: Range;
  fat: Range;
}

export interface CustomerPreferences {
  minSatiety: number;
  minSatisfaction: number;
  maxBloat: number;
}

export interface CustomerAppearance {
  hairColor: string;
  hairHighlight: string;
  skinColor: string;
  skinShade: string;
  shirtColor: string;
  shirtShade: string;
  hairStyle: 'messy' | 'shoulder' | 'spiky' | 'glasses' | 'short';
  hasGlasses?: boolean;
}

/**
 * Base customer schema matching `customers.js`, `game.js`, and `API_CONTRACT.md`.
 */
export interface BaseCustomer {
  id: string;
  name: string;
  archetype: string;
  dialogue: string;
  budget: number;
  targets: NutritionTargets;
  preferences: CustomerPreferences;
  spriteUrl?: string;
}

/**
 * Effective day-adjusted customer returned by `GameEngine.getCurrentCustomer()`.
 * Preserves base values and exposes the effective Day 1-7 requirements.
 */
export interface EffectiveCustomer extends BaseCustomer {
  baseBudget: number;
  baseTargets: NutritionTargets;
  basePreferences: CustomerPreferences;
  day: number;
}

/**
 * Display-ready customer object combining engine data with sprite/appearance metadata.
 */
export interface Customer extends EffectiveCustomer {
  appearance: CustomerAppearance;
}

/**
 * Ingredient schema matching `data.js` PANTRY_INGREDIENTS
 * with UI sprite URL attached.
 */
export interface Ingredient {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
  satiety: number;
  satisfaction: number;
  bloat: number;
  spriteUrl: string;
}

export interface RawIngredient {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
  satiety: number;
  satisfaction: number;
  bloat: number;
}

/**
 * An individual food item instance placed on the central thali.
 * Positions are normalized percentages (0..100) relative to the thali surface.
 */
export interface PlacedFoodItem {
  instanceId: string;
  ingredientId: string;
  xPct: number;
  yPct: number;
  zIndex: number;
}

export interface MealSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
  satiety: number;
  satisfaction: number;
  bloat: number;
  servings: number;
}

export interface ScoreBreakdown {
  nutrition: number;
  budget: number;
  satiety: number;
  satisfaction: number;
  bloat: number;
}

export interface MealFeedback {
  reaction: string;
  positive: string;
  improvement: string;
}

export interface CustomerResult {
  score: number;
  breakdown: ScoreBreakdown;
  summary: MealSummary;
  feedback: MealFeedback;
  customer: EffectiveCustomer;
}

export interface DailySummary {
  day: number;
  dailyScore: number;
  dailyAverage: number;
  previousReputation: number;
  reputationChange: number;
  reputation: number;
  customerResults: CustomerResult[];
}

export type GameStatus =
  | 'playing'
  | 'results'
  | 'daySummary'
  | 'won'
  | 'lost'
  | 'completed';

export interface GameState {
  status: GameStatus;
  day: number;
  maxDays: number;
  reputation: number;
  customerIndex: number;
  currentCustomer: EffectiveCustomer | null;
  meal: Record<string, number>;
  mealSummary: MealSummary;
  customerResults: CustomerResult[];
  dailyScore: number;
  dailyAverage: number;
  reputationChange: number;
  previousReputation: number;
  cumulativeScore: number;
  dayHistory: DailySummary[];
}

export interface FinalResults {
  status: GameStatus;
  day: number;
  maxDays: number;
  reputation: number;
  cumulativeScore: number;
  dayHistory: DailySummary[];
  performanceTitle: string;
}

export interface DayConfig {
  day: number;
  maxDays: number;
  customersPerDay: number;
  budgetMultiplier: number;
  targetWidthMultiplier: number;
  preferenceStrictnessOffset: number;
  difficulty: {
    budgetReductionPerDay: number;
    minBudgetMultiplier: number;
    targetWidthReductionPerDay: number;
    minTargetWidthMultiplier: number;
    preferenceStrictnessPerDay: number;
  };
  reputation: {
    current: number;
    start: number;
    min: number;
    max: number;
    bands: Array<{ minAverage: number; change: number }>;
  };
}

export interface ApiError {
  success: false;
  error: string;
}

export interface SubmitMealSuccess {
  success: true;
  score: number;
  breakdown: ScoreBreakdown;
  summary: MealSummary;
  feedback: MealFeedback;
  customer: EffectiveCustomer;
}

export type SubmitMealResponse = SubmitMealSuccess | ApiError;

export interface StateMutationSuccess {
  success: true;
  state: GameState;
}

export type StateMutationResponse = StateMutationSuccess | ApiError;

export interface QueueSlotConfig {
  xPct: number;
  bottomPct: number;
  scale: number;
  opacity: number;
  blurPx: number;
  zIndex: number;
}
