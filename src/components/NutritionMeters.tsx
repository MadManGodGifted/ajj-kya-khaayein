import React from 'react';
import { UI_ASSETS } from '../data/gameData';
import type { Customer, MealSummary } from '../types/game';

interface NutritionMetersProps {
  customer: Customer;
  summary: MealSummary;
}

/**
 * Left-side horizontal meters showing live totals against the customer's
 * effective day-adjusted min–max target ranges from `GameEngine`.
 *   - Carbs (amber/wheat)
 *   - Protein (coral/meat)
 *   - Calories (orange/flame)
 *   - Fat (golden/butter)
 */
export const NutritionMeters: React.FC<NutritionMetersProps> = ({
  customer,
  summary,
}) => {
  const rows = [
    {
      id: 'carbs',
      label: 'Carbs',
      frame: UI_ASSETS.barCarbs,
      value: Number(summary.carbs.toFixed(1)),
      min: Math.round(customer.targets.carbs.min),
      max: Math.max(1, Math.round(customer.targets.carbs.max)),
      unit: 'g',
      fillColor: '#d9a441',
      highlightColor: '#f7d57c',
    },
    {
      id: 'protein',
      label: 'Protein',
      frame: UI_ASSETS.barProtein,
      value: Number(summary.protein.toFixed(1)),
      min: Math.round(customer.targets.protein.min),
      max: Math.max(1, Math.round(customer.targets.protein.max)),
      unit: 'g',
      fillColor: '#cf5a4d',
      highlightColor: '#f28b79',
    },
    {
      id: 'calories',
      label: 'Calories',
      frame: UI_ASSETS.barCalories,
      value: Math.round(summary.calories),
      min: Math.round(customer.targets.calories.min),
      max: Math.max(1, Math.round(customer.targets.calories.max)),
      unit: '',
      fillColor: '#e87e2e',
      highlightColor: '#ffba66',
    },
    {
      id: 'fat',
      label: 'Fat',
      frame: UI_ASSETS.barFat,
      value: Number(summary.fat.toFixed(1)),
      min: Math.round(customer.targets.fat.min),
      max: Math.max(1, Math.round(customer.targets.fat.max)),
      unit: 'g',
      fillColor: '#c98e2c',
      highlightColor: '#f2d06b',
    },
  ];

  return (
    <aside className="nutrition-meters" aria-label="Nutritional meters">
      {rows.map((row) => {
        const pct = Math.min(100, Math.round((row.value / row.max) * 100));
        const isOver = row.value > row.max;
        const isInRange = row.value >= row.min && row.value <= row.max;

        return (
          <div
            key={row.id}
            className={`h-meter ${isOver ? 'h-meter--over' : isInRange ? 'h-meter--ok' : ''}`}
            title={`${row.label}: ${row.value}${row.unit} (target ${row.min}–${row.max}${row.unit})`}
          >
            {/* Dark trough fill layer */}
            <div className="h-meter-track">
              <div
                className="h-meter-fill"
                style={{
                  width: `${pct}%`,
                  background: isOver
                    ? '#e04838'
                    : isInRange
                      ? 'linear-gradient(180deg, #9ce866 0%, #5ea832 100%)'
                      : `linear-gradient(180deg, ${row.highlightColor} 0%, ${row.fillColor} 55%, ${row.fillColor} 100%)`,
                }}
              />
            </div>

            {/* Sliced pixel-art frame layered over track */}
            <img
              src={row.frame}
              alt=""
              className="h-meter-frame"
              draggable={false}
            />

            {/* Label & live value overlaid cleanly inside the bar */}
            <div className="h-meter-overlay">
              <span className="h-meter-label">{row.label}</span>
              <span className="h-meter-value">
                {row.value}
                {row.unit}
                <span className="h-meter-max">
                  /{row.min}–{row.max}
                </span>
              </span>
            </div>
          </div>
        );
      })}
    </aside>
  );
};
