import React from 'react';
import { UI_ASSETS } from '../data/gameData';
import type { Customer, MealSummary } from '../types/game';

interface CustomerStatsProps {
  customer: Customer | null;
  summary: MealSummary;
  reputation: number;
  reputationDelta: number | null;
  day: number;
  maxDays: number;
  isBusyServing: boolean;
  onServe: () => void;
  onClearThali: () => void;
}

/**
 * Right-side vertical indicators matching the reference sprite sheet:
 *   1. Satiety (green stomach capsule)
 *   2. Cost / Budget (gold ₹ capsule)
 *   3. Satisfaction (coral smiley capsule)
 * Plus the ornate gold heart frame serving as the live REPUTATION BAR
 * (starts at `GAME_CONFIG.startingReputation` = 50% and updates once per day)
 * with dynamic Serve / Clear controls neatly below it.
 */
export const CustomerStats: React.FC<CustomerStatsProps> = ({
  customer,
  summary,
  reputation,
  reputationDelta,
  day,
  maxDays,
  isBusyServing,
  onServe,
  onClearThali,
}) => {
  const budgetMax = customer?.budget ?? 100;
  const satietyPct = Math.min(100, Math.round((summary.satiety / 10) * 100));
  const budgetPct = Math.min(100, Math.round((summary.cost / Math.max(1, budgetMax)) * 100));
  const satisfactionPct = Math.min(100, Math.round((summary.satisfaction / 10) * 100));
  const isOverBudget = customer !== null && summary.cost > customer.budget;
  const isHighBloat =
    customer !== null && summary.servings > 0 && summary.bloat > customer.preferences.maxBloat;

  const repColor =
    reputation >= 80
      ? 'linear-gradient(180deg, #9ad15e 0%, #5c9130 55%, #497524 100%)'
      : reputation >= 55
        ? 'linear-gradient(180deg, #ffe073 0%, #d99b26 55%, #b57c16 100%)'
        : reputation >= 30
          ? 'linear-gradient(180deg, #ffab5e 0%, #e06d1b 55%, #b84d0c 100%)'
          : 'linear-gradient(180deg, #ff7b6b 0%, #cf3d2e 55%, #9e2318 100%)';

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
      valueText: `₹${summary.cost}/${budgetMax}`,
      warn: isOverBudget,
    },
    {
      id: 'satisfaction',
      label: 'Mood',
      frame: UI_ASSETS.meterSatisfaction,
      pct: satisfactionPct,
      fillColor: isHighBloat ? '#d97a36' : '#e06d62',
      highlightColor: isHighBloat ? '#ffbe73' : '#ffa196',
      valueText: `${summary.satisfaction.toFixed(1)}/10`,
      warn: isHighBloat,
    },
  ];

  return (
    <aside className="customer-stats" aria-label="Customer indicators and reputation">
      <div className="vertical-meters-row">
        {meters.map((m) => (
          <div
            key={m.id}
            className={`v-meter ${m.warn ? 'v-meter--warn' : ''}`}
            title={`${m.label}: ${m.valueText}`}
          >
            <div className="v-meter-track">
              <div
                className="v-meter-fill"
                style={{
                  height: `${m.pct}%`,
                  background: `linear-gradient(90deg, ${m.highlightColor} 0%, ${m.fillColor} 45%, ${m.fillColor} 100%)`,
                }}
              />
            </div>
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

      {/* Ornate gold heart frame = Live Reputation Bar */}
      <div
        className="ornate-plaque-wrap"
        title={`Day ${day}/${maxDays} · Canteen Reputation: ${reputation}%`}
      >
        <img
          src={UI_ASSETS.ornateFrame}
          alt="Reputation bar frame"
          className="ornate-plaque-img"
          draggable={false}
        />
        <div className="rep-bar-track">
          <div
            className="rep-bar-fill"
            style={{
              width: `${Math.max(0, Math.min(100, reputation))}%`,
              background: repColor,
            }}
          />
          <span className="rep-bar-text">REP {reputation}%</span>
        </div>

        {reputationDelta !== null && (
          <span
            className={`rep-delta-pop ${
              reputationDelta > 0
                ? 'rep-delta-pop--up'
                : reputationDelta < 0
                  ? 'rep-delta-pop--down'
                  : 'rep-delta-pop--flat'
            }`}
          >
            {reputationDelta > 0 ? `+${reputationDelta}%` : `${reputationDelta}%`}
          </span>
        )}
      </div>

      {/* Serve / Clear controls neatly below the reputation bar */}
      {customer && summary.servings > 0 && (
        <div className="serve-controls-row">
          <button
            type="button"
            className={`serve-action-btn ${isOverBudget ? 'serve-action-btn--warn' : ''}`}
            onClick={onServe}
            disabled={isOverBudget || isBusyServing}
            title={
              isOverBudget
                ? `Over budget by ₹${summary.cost - customer.budget}`
                : 'Serve this thali to the customer'
            }
          >
            {isOverBudget ? `OVER ₹${summary.cost - customer.budget}` : `SERVE ₹${summary.cost}`}
          </button>
          <button
            type="button"
            className="clear-thali-mini-btn"
            onClick={onClearThali}
            disabled={isBusyServing}
            title="Clear all items from the thali"
          >
            Clear
          </button>
        </div>
      )}
    </aside>
  );
};
