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
  specialVariant?: 'anime' | 'tung_tung' | 'bananini';
}

/**
 * Designed to map cleanly to a future Supabase `customers` table.
 * When `spriteUrl` is provided, CustomerSprite renders the spritesheet/image
 * instead of the crisp pixel-art SVG placeholder.
 */
export interface Customer {
  id: string;
  name: string;
  archetype: string;
  dialogue: string;
  budget: number;
  targets: NutritionTargets;
  preferences: CustomerPreferences;
  spriteUrl?: string;
  appearance: CustomerAppearance;
}

/**
 * Ingredient schema matching `data.js` PANTRY_INGREDIENTS
 * and ready for future Supabase `ingredients` rows.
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

/**
 * An individual food item instance placed on the central thali.
 * Positions are normalized percentages (0..100) relative to the thali surface
 * so layout scales cleanly at any viewport size.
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

export interface QueueSlotConfig {
  xPct: number;
  bottomPct: number;
  scale: number;
  opacity: number;
  blurPx: number;
  zIndex: number;
}
