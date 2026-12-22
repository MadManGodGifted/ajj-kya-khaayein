import React from 'react';
import { getMaxQuantityPerIngredient, UI_CONFIG } from '../data/gameData';
import type { Ingredient } from '../types/game';

interface PantryDrawerProps {
  isOpen: boolean;
  ingredients: Ingredient[];
  quantityById: Map<string, number>;
  totalItemsOnThali: number;
  onAddIngredient: (ingredient: Ingredient) => void;
  onRemoveLastIngredient: (ingredientId: string) => void;
  onClose: () => void;
}

/**
 * Bottom sliding pantry drawer holding individually selectable pixel-art food sprites.
 * Starts closed and smoothly slides upward when "Open Pantry" is clicked.
 */
export const PantryDrawer: React.FC<PantryDrawerProps> = ({
  isOpen,
  ingredients,
  quantityById,
  totalItemsOnThali,
  onAddIngredient,
  onRemoveLastIngredient,
  onClose,
}) => {
  const maxQty = getMaxQuantityPerIngredient();
  const thaliFull = totalItemsOnThali >= UI_CONFIG.maxItemsOnThali;

  return (
    <section
      id="pantry-drawer"
      className={`pantry-drawer ${isOpen ? 'pantry-drawer--open' : ''}`}
      aria-hidden={!isOpen}
      aria-label="Ingredient pantry"
    >
      <div className="pantry-drawer-header">
        <div className="pantry-drawer-title">
          <span>Pantry Shelf</span>
          <span className="pantry-drawer-sub">
            Click an item to add to thali · {totalItemsOnThali}/{UI_CONFIG.maxItemsOnThali}
          </span>
        </div>
        <button
          type="button"
          className="pantry-close-chip"
          onClick={onClose}
          tabIndex={isOpen ? 0 : -1}
        >
          Close ▼
        </button>
      </div>

      <div className="pantry-grid">
        {ingredients.map((item) => {
          const qty = quantityById.get(item.id) ?? 0;
          const atMaxQty = qty >= maxQty;
          const disabled = thaliFull || atMaxQty;

          return (
            <div
              key={item.id}
              className={`pantry-card ${qty > 0 ? 'pantry-card--selected' : ''}`}
            >
              <button
                type="button"
                className="pantry-card-main"
                onClick={() => onAddIngredient(item)}
                disabled={disabled}
                tabIndex={isOpen ? 0 : -1}
                title={`Add ${item.name} (${item.servingLabel}) — ₹${item.cost}, ${item.calories} kcal, ${item.protein}g P, ${item.carbs}g C`}
              >
                <div className="pantry-sprite-box">
                  <img
                    src={item.spriteUrl}
                    alt={item.name}
                    className="pantry-food-sprite"
                    draggable={false}
                  />
                  {qty > 0 && <span className="pantry-qty-badge">×{qty}</span>}
                </div>

                <div className="pantry-item-info">
                  <span className="pantry-item-name">{item.name}</span>
                  <div className="pantry-item-subrow">
                    <span className="pantry-item-serving">{item.servingLabel}</span>
                    <span className="pantry-cost">₹{item.cost}</span>
                    <span className="pantry-kcal">{item.calories} kcal</span>
                  </div>
                  <div className="pantry-macros-row">
                    <span className="macro-pill macro-pill--protein">P {item.protein}g</span>
                    <span className="macro-pill macro-pill--carbs">C {item.carbs}g</span>
                    <span className="macro-pill macro-pill--fat">F {item.fat}g</span>
                  </div>
                </div>
              </button>

              {qty > 0 && (
                <button
                  type="button"
                  className="pantry-card-minus"
                  onClick={() => onRemoveLastIngredient(item.id)}
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={`Remove one ${item.name}`}
                  title="Remove one serving"
                >
                  −
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
