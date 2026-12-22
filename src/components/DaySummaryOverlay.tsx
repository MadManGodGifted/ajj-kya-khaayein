import React from 'react';
import type { DailySummary } from '../types/game';

interface DaySummaryOverlayProps {
  summary: DailySummary;
  maxDays: number;
  isLoadingNextDay: boolean;
  onStartNextDay: () => void;
}

export const DaySummaryOverlay: React.FC<DaySummaryOverlayProps> = ({
  summary,
  maxDays,
  isLoadingNextDay,
  onStartNextDay,
}) => {
  const repSigned =
    summary.reputationChange > 0
      ? `+${summary.reputationChange}`
      : `${summary.reputationChange}`;

  const repTone =
    summary.reputationChange > 0
      ? 'delta-pos'
      : summary.reputationChange < 0
        ? 'delta-neg'
        : 'delta-flat';

  return (
    <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Day ${summary.day} Summary`}>
      <div className="game-modal-card">
        <div className="game-modal-kicker">SHIFT COMPLETE</div>
        <h2 className="game-modal-title">
          Day {summary.day} / {maxDays} Summary
        </h2>

        <div className="summary-stats-grid">
          <div className="summary-stat-box">
            <span className="summary-stat-label">Daily Score</span>
            <span className="summary-stat-value">{summary.dailyScore}/500</span>
          </div>
          <div className="summary-stat-box">
            <span className="summary-stat-label">Average</span>
            <span className="summary-stat-value">{summary.dailyAverage.toFixed(1)}/100</span>
          </div>
          <div className="summary-stat-box">
            <span className="summary-stat-label">Reputation</span>
            <span className="summary-stat-value">
              {summary.previousReputation} → {summary.reputation}{' '}
              <span className={repTone}>({repSigned})</span>
            </span>
          </div>
        </div>

        <ul className="summary-customer-list">
          {summary.customerResults.map((res, idx) => (
            <li key={`${res.customer.id}-${idx}`} className="summary-customer-row">
              <span className="summary-cust-name">
                {idx + 1}. {res.customer.name}
                <span className="summary-cust-arch"> · {res.customer.archetype}</span>
              </span>
              <span className="summary-cust-score">{res.score}/100</span>
            </li>
          ))}
        </ul>

        <div className="game-modal-actions">
          <button
            type="button"
            className="game-modal-btn game-modal-btn--primary"
            onClick={onStartNextDay}
            disabled={isLoadingNextDay}
          >
            {isLoadingNextDay ? 'Loading Day...' : `Start Day ${summary.day + 1} ▶`}
          </button>
        </div>
      </div>
    </div>
  );
};
