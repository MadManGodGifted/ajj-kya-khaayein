import React from 'react';
import { UI_ASSETS } from '../data/gameData';
import type { Ingredient, PlacedFoodItem } from '../types/game';
import { FoodItemLayer } from './FoodItemLayer';

interface ThaliProps {
  placedItems: PlacedFoodItem[];
  ingredientsById: Map<string, Ingredient>;
  onMoveItem: (instanceId: string, xPct: number, yPct: number) => void;
  onRemoveItem: (instanceId: string) => void;
  onOpenPantry?: () => void;
}

/**
 * Central Indian serving thali — ALWAYS kept as a separate layer/object
 * and starts completely EMPTY with no food baked into the image.
 */
export const Thali: React.FC<ThaliProps> = ({
  placedItems,
  ingredientsById,
  onMoveItem,
  onRemoveItem,
}) => {
  return (
    <div className="thali-stage" aria-label="Serving thali">
      {/* Grounded pixel contact shadow on the wooden counter */}
      <div className="thali-shadow" aria-hidden="true" />

      {/* Authentic empty pixel-art steel thali sprite */}
      <img
        src={UI_ASSETS.thali}
        alt="Empty steel Indian thali"
        className="thali-sprite"
        draggable={false}
      />

      {/* Independent dynamic layer for placed/draggable food items */}
      <FoodItemLayer
        placedItems={placedItems}
        ingredientsById={ingredientsById}
        onMoveItem={onMoveItem}
        onRemoveItem={onRemoveItem}
      />
    </div>
  );
};
