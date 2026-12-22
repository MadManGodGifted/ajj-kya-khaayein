import React from 'react';
import { UI_ASSETS } from '../data/gameData';
import type { Customer, MealSummary } from '../types/game';

interface CustomerStatsProps {
  customer: Customer;
  summary: MealSummary;
  onServe: () => void;
  onClearThali: () => void;
  serveFeedback: string | null;
}

/**
 * Right-side vertical indicators matching the reference sprite sheet:
 *   1. Satiety (green stomach capsule)
 *   2. Cost / Budget (gold ₹ capsule)
 *   3. Satisfaction (coral smiley capsule)
 * Plus the ornate gold plaque below showing live meal status / Serve action.
 */
export const CustomerStats: React.FC<CustomerStatsProps> = ({
  customer,
  summary,
  onServe,
  onClearThali,
  serveFeedback,
}) => {
  const satietyPct = Math.min(100, Math.round((summary.satiety / 10) * 100));
  const budgetPct = Math.min(100, Math.round((summary.cost / Math.max(1, customer.budget)) * 100));
  const satisfactionPct = Math.min(100, Math.round((summary.satisfaction / 10) * 100));
  const isOverBudget = summary.cost > customer.budget;

  const meters = [
    {
      id: 'satiety',
      label: 'Satiety',
      frame: UI_ASSETS.meterSatiety,
      pct: satietyPct,
      fillColor: '#72b846',
      highlightColor: '#a3e069',
      valueText: `${summary.satiety.toFixed(1)}/10`,
      warn: false,
    },
    {
      id: 'budget',
      label: 'Budget',
      frame: UI_ASSETS.meterBudget,
      pct: budgetPct,
      fillColor: isOverBudget ? '#d9483b' : '#e0ab36',
      highlightColor: isOverBudget ? '#ff7d6e' : '#ffe073',
      valueText: `₹${summary.cost}/${customer.budget}`,
      warn: isOverBudget,
    },
    {
      id: 'satisfaction',
      label: 'Mood',
      frame: UI_ASSETS.meterSatisfaction,
      pct: satisfactionPct,
      fillColor: '#e06d62',
      highlightColor: '#ffa196',
      valueText: `${summary.satisfaction.toFixed(1)}/10`,
      warn: false,
    },
  ];

  return (
    <aside className="customer-stats" aria-label="Customer indicators">
      <div className="vertical-meters-row">
        {meters.map((m) => (
          <div
            key={m.id}
            className={`v-meter ${m.warn ? 'v-meter--warn' : ''}`}
            title={`${m.label}: ${m.valueText}`}
          >
            {/* Dynamic bottom-up fill inside the exact dark trough of the sprite */}
            <div className="v-meter-track">
              <div
                className="v-meter-fill"
                style={{
                  height: `${m.pct}%`,
                  background: `linear-gradient(90deg, ${m.highlightColor} 0%, ${m.fillColor} 45%, ${m.fillColor} 100%)`,
                }}
              />
            </div>
            {/* Authentic sliced pixel-art frame layered on top */}
            <img
              src={m.frame}
              alt={m.label}
              className="v-meter-frame"
              draggable={false}
            />
            <span className="v-meter-tooltip">
              {m.label}
              <br />
              <strong>{m.valueText}</strong>
            </span>
          </div>
        ))}
      </div>

      {/* Ornate gold plaque below the vertical meters */}
      <div className="ornate-plaque-wrap">
        <img
          src={UI_ASSETS.ornateFrame}
          alt=""
          className="ornate-plaque-img"
          draggable={false}
        />
        <div className="ornate-plaque-slot">
          {serveFeedback ? (
            <span className="ornate-plaque-text ornate-plaque-text--feedback">
              {serveFeedback}
            </span>
          ) : summary.servings === 0 ? (
            <span className="ornate-plaque-text">
              ₹{customer.budget} MAX
            </span>
          ) : isOverBudget ? (
            <span className="ornate-plaque-text ornate-plaque-text--warn">
              OVER ₹{summary.cost - customer.budget}
            </span>
          ) : (
            <button
              type="button"
              className="ornate-serve-btn"
              onClick={onServe}
              title="Serve this thali to the current customer"
            >
              SERVE ₹{summary.cost}
            </button>
          )}
        </div>
        {summary.servings > 0 && (
          <button
            type="button"
            className="clear-thali-mini-btn"
            onClick={onClearThali}
            title="Clear all items from the thali"
          >
            Clear
          </button>
        )}
      </div>
    </aside>
  );
};
