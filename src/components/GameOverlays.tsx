import React, { useState } from 'react';

interface DayBannerOverlayProps {
  day: number;
  fadingOut: boolean;
}

export const DayBannerOverlay: React.FC<DayBannerOverlayProps> = ({ day, fadingOut }) => {
  return (
    <div
      className={`day-banner-overlay ${fadingOut ? 'day-banner-overlay--fading' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="day-banner-box">
        <span className="day-banner-kicker">HOSTEL CANTEEN</span>
        <h2 className="day-banner-title">DAY {day}</h2>
        <span className="day-banner-sub">
          {day === 1 ? 'GET READY TO SERVE!' : 'BUDGETS TIGHTER · ORDERS HARDER!'}
        </span>
      </div>
    </div>
  );
};

interface TutorialOverlayProps {
  onFinish: () => void;
}

const TUTORIAL_STEPS = [
  {
    title: '1. READ THE ORDER',
    body: 'Check the customer speech bubble for their budget and cravings. Watch the Carbs, Protein, Calories & Fat bars on the left!',
  },
  {
    title: '2. BUILD THE THALI',
    body: 'Click "Open Pantry" at the bottom to add dishes onto the thali. You can drag items around or click "−" to remove a serving.',
  },
  {
    title: '3. SAVE MONEY & PROTECT REP',
    body: 'Stay under budget—every unspent rupee adds to your Money Saved! Good meals boost your Reputation, bad ones drop it. Survive as many days as you can!',
  },
];

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onFinish }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const current = TUTORIAL_STEPS[stepIndex];
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

  return (
    <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="Game Tutorial">
      <div className="game-modal-card">
        <div className="game-modal-header">
          <span className="game-modal-badge">QUICK TUTORIAL</span>
          <button type="button" className="tutorial-skip-btn" onClick={onFinish}>
            SKIP TUTORIAL ✕
          </button>
        </div>

        <h3 className="game-modal-title">{current.title}</h3>
        <p className="game-modal-body">{current.body}</p>

        <div className="tutorial-dots" aria-hidden="true">
          {TUTORIAL_STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`tutorial-dot ${idx === stepIndex ? 'tutorial-dot--active' : ''}`}
            />
          ))}
        </div>

        <div className="game-modal-actions">
          {stepIndex > 0 && (
            <button
              type="button"
              className="modal-btn modal-btn--secondary"
              onClick={() => setStepIndex((prev) => prev - 1)}
            >
              ◀ BACK
            </button>
          )}
          <button
            type="button"
            className="modal-btn modal-btn--primary"
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setStepIndex((prev) => prev + 1);
              }
            }}
          >
            {isLast ? "LET'S COOK! ▶" : 'NEXT ▶'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface DaySummaryOverlayProps {
  day: number;
  dayScores: number[];
  dayMoneySaved: number;
  totalMoneySaved: number;
  reputation: number;
  onNextDay: () => void;
}

export const DaySummaryOverlay: React.FC<DaySummaryOverlayProps> = ({
  day,
  dayScores,
  dayMoneySaved,
  totalMoneySaved,
  reputation,
  onNextDay,
}) => {
  const totalScore = dayScores.reduce((sum, s) => sum + s, 0);
  const maxPossible = Math.max(100, dayScores.length * 100);
  const avgScore = dayScores.length > 0 ? Math.round(totalScore / dayScores.length) : 0;

  return (
    <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Day ${day} Over`}>
      <div className="game-modal-card game-modal-card--summary">
        <span className="game-modal-badge">SHIFT COMPLETE</span>
        <h2 className="game-modal-title game-modal-title--big">DAY {day} OVER!</h2>

        <div className="summary-stats-grid">
          <div className="summary-stat-box">
            <span className="summary-stat-label">OVERALL SCORE</span>
            <span className="summary-stat-value">
              {avgScore}
              <small>/100</small>
            </span>
            <span className="summary-stat-sub">
              {totalScore} / {maxPossible} pts
            </span>
          </div>

          <div className="summary-stat-box summary-stat-box--gold">
            <span className="summary-stat-label">MONEY SAVED</span>
            <span className="summary-stat-value">₹{dayMoneySaved}</span>
            <span className="summary-stat-sub">Total saved: ₹{totalMoneySaved}</span>
          </div>

          <div className="summary-stat-box">
            <span className="summary-stat-label">REPUTATION</span>
            <span className="summary-stat-value">{reputation}%</span>
            <span className="summary-stat-sub">
              {reputation >= 80 ? 'Hostel Favorite!' : reputation >= 40 ? 'Holding Steady' : 'Danger Zone!'}
            </span>
          </div>
        </div>

        <div className="game-modal-actions">
          <button type="button" className="modal-btn modal-btn--primary" onClick={onNextDay}>
            START DAY {day + 1} ▶
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverOverlayProps {
  day: number;
  totalCustomersServed: number;
  totalMoneySaved: number;
  onRestart: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  day,
  totalCustomersServed,
  totalMoneySaved,
  onRestart,
}) => {
  return (
    <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="Game Over">
      <div className="game-modal-card game-modal-card--gameover">
        <span className="game-modal-badge game-modal-badge--danger">CANTEEN CLOSED</span>
        <h2 className="game-modal-title game-modal-title--big">GAME OVER</h2>
        <p className="game-modal-body">
          Your canteen reputation dropped to 0% on Day {day}. The hostel students staged a chai strike!
        </p>

        <div className="summary-stats-grid">
          <div className="summary-stat-box">
            <span className="summary-stat-label">DAYS REACHED</span>
            <span className="summary-stat-value">Day {day}</span>
          </div>
          <div className="summary-stat-box">
            <span className="summary-stat-label">MEALS SERVED</span>
            <span className="summary-stat-value">{totalCustomersServed}</span>
          </div>
          <div className="summary-stat-box summary-stat-box--gold">
            <span className="summary-stat-label">MONEY SAVED</span>
            <span className="summary-stat-value">₹{totalMoneySaved}</span>
          </div>
        </div>

        <div className="game-modal-actions">
          <button type="button" className="modal-btn modal-btn--primary" onClick={onRestart}>
            PLAY AGAIN ↻
          </button>
        </div>
      </div>
    </div>
  );
};
