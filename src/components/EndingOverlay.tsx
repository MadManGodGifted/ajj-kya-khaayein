import React from 'react';
import type { FinalResults } from '../types/game';

interface EndingOverlayProps {
  results: FinalResults;
  isLoadingRestart: boolean;
  onRestart: () => void;
}

export const EndingOverlay: React.FC<EndingOverlayProps> = ({
  results,
  isLoadingRestart,
  onRestart,
}) => {
  const headline =
    results.status === 'won'
      ? 'VICTORY!'
      : results.status === 'lost'
        ? 'MESS SHUT DOWN'
        : 'WEEK COMPLETE!';

  const toneClass =
    results.status === 'won'
      ? 'ending-won'
      : results.status === 'lost'
        ? 'ending-lost'
        : 'ending-completed';

  return (
    <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="Final Run Results">
      <div className={`game-modal-card ${toneClass}`}>
        <div className="game-modal-kicker">{results.performanceTitle}</div>
        <h2 className="game-modal-title">{headline}</h2>

        <div className="summary-stats-grid">
          <div className="summary-stat-box">
            <span className="summary-stat-label">Final Rep</span>
            <span className="summary-stat-value">{results.reputation}%</span>
          </div>
          <div className="summary-stat-box">
            <span className="summary-stat-label">Days</span>
            <span className="summary-stat-value">
              {results.day} / {results.maxDays}
            </span>
          </div>
          <div className="summary-stat-box">
            <span className="summary-stat-label">Total Score</span>
            <span className="summary-stat-value">{results.cumulativeScore}</span>
          </div>
        </div>

        {results.dayHistory.length > 0 && (
          <ul className="summary-customer-list">
            {results.dayHistory.map((d) => {
              const signed =
                d.reputationChange > 0
                  ? `+${d.reputationChange}`
                  : `${d.reputationChange}`;
              return (
                <li key={d.day} className="summary-customer-row">
                  <span className="summary-cust-name">
                    Day {d.day} · Avg {d.dailyAverage.toFixed(1)}
                  </span>
                  <span className="summary-cust-score">
                    {d.dailyScore}/500 ({signed} rep)
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="game-modal-actions">
          <button
            type="button"
            className="game-modal-btn game-modal-btn--primary"
            onClick={onRestart}
            disabled={isLoadingRestart}
          >
            {isLoadingRestart ? 'Starting...' : 'Play Again ↻'}
          </button>
        </div>
      </div>
    </div>
  );
};
