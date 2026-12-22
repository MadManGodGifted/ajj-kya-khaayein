import { engine, getEngineConfig } from '../engine/engineBridge';
import type { Ingredient, QueueSlotConfig } from '../types/game';

/**
 * UI-only layout & asset configuration.
 * All game rules, balancing constants, ingredients, scoring, and day difficulty
 * come directly from Person 1's canonical engine (`data.js`, `scoring.js`, `game.js`)
 * and Person 3's customer data (`customers.js`).
 */
export const UI_CONFIG = {
  maxItemsOnThali: 12,
};

export function getMaxQuantityPerIngredient(): number {
  return getEngineConfig().maxQuantityPerIngredient;
}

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

const FOOD_SPRITE_PATHS: Record<string, string> = {
  cucumber: '/assets/food/cucumber.png',
  paneer: '/assets/food/paneer.png',
  eggs: '/assets/food/eggs.png',
  rice: '/assets/food/rice.png',
  dal: '/assets/food/dal.png',
  curd: '/assets/food/curd.png',
  banana: '/assets/food/banana.png',
  soya_chunks: '/assets/food/soya_chunks.png',
  roti: '/assets/food/roti.png',
  oats: '/assets/food/oats.png',
  milk: '/assets/food/milk.png',
  peanuts: '/assets/food/peanuts.png',
};

/**
 * Returns the canonical pantry from `GameEngine.getPantry()` enriched with sprite URLs.
 */
export function getPantryWithSprites(): Ingredient[] {
  return engine.getPantry().map((raw) => ({
    ...raw,
    spriteUrl: FOOD_SPRITE_PATHS[raw.id] ?? '/assets/food/roti.png',
  }));
}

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

export function scoreToMood(score: number): 'love' | 'happy' | 'meh' | 'bad' {
  if (score >= 85) return 'love';
  if (score >= 70) return 'happy';
  if (score >= 50) return 'meh';
  return 'bad';
}
