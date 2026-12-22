import React, { useRef, useState } from 'react';
import type { Ingredient, PlacedFoodItem } from '../types/game';

interface FoodItemLayerProps {
  placedItems: PlacedFoodItem[];
  ingredientsById: Map<string, Ingredient>;
  onMoveItem: (instanceId: string, xPct: number, yPct: number) => void;
  onRemoveItem: (instanceId: string) => void;
}

/**
 * Separate interactive layer rendered over the EMPTY thali sprite.
 * Supports smooth pointer-dragging within the elliptical thali surface
 * and one-click/right-click removal.
 */
export const FoodItemLayer: React.FC<FoodItemLayerProps> = ({
  placedItems,
  ingredientsById,
  onMoveItem,
  onRemoveItem,
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const clampToThaliEllipse = (xPct: number, yPct: number) => {
    // Center at (50, 48) with radii rx=36%, ry=30% inside the thali container
    const cx = 50;
    const cy = 48;
    const rx = 36;
    const ry = 30;
    const dx = (xPct - cx) / rx;
    const dy = (yPct - cy) / ry;
    const dist = Math.hypot(dx, dy);
    if (dist <= 1) {
      return { xPct, yPct };
    }
    return {
      xPct: cx + (dx / dist) * rx,
      yPct: cy + (dy / dist) * ry,
    };
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    instanceId: string
  ) => {
    if ((e.target as HTMLElement).closest('.food-remove-btn')) return;
    if (e.button === 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(instanceId);
  };

  const handlePointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    instanceId: string
  ) => {
    if (draggingId !== instanceId || !layerRef.current) return;
    const rect = layerRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const clamped = clampToThaliEllipse(rawX, rawY);
    onMoveItem(instanceId, clamped.xPct, clamped.yPct);
  };

  const handlePointerUp = (
    e: React.PointerEvent<HTMLDivElement>,
    instanceId: string
  ) => {
    if (draggingId === instanceId) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDraggingId(null);
    }
  };

  return (
    <div ref={layerRef} className="food-item-layer" aria-label="Food items on thali">
      {placedItems.map((item) => {
        const ingredient = ingredientsById.get(item.ingredientId);
        if (!ingredient) return null;
        const isDragging = draggingId === item.instanceId;

        return (
          <div
            key={item.instanceId}
            className={`placed-food-item ${isDragging ? 'placed-food-item--dragging' : ''}`}
            style={{
              left: `${item.xPct}%`,
              top: `${item.yPct}%`,
              zIndex: isDragging ? 999 : item.zIndex,
            }}
            onPointerDown={(e) => handlePointerDown(e, item.instanceId)}
            onPointerMove={(e) => handlePointerMove(e, item.instanceId)}
            onPointerUp={(e) => handlePointerUp(e, item.instanceId)}
            onContextMenu={(e) => {
              e.preventDefault();
              onRemoveItem(item.instanceId);
            }}
            title={`${ingredient.name} (₹${ingredient.cost}) — drag to move, right-click or × to remove`}
          >
            <img
              src={ingredient.spriteUrl}
              alt={ingredient.name}
              className="placed-food-sprite"
              draggable={false}
            />
            <button
              type="button"
              className="food-remove-btn"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveItem(item.instanceId);
              }}
              aria-label={`Remove ${ingredient.name}`}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};
