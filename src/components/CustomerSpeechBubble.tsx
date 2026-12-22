import React from 'react';
import type { Customer, MealFeedback, ScoreBreakdown } from '../types/game';
import type { ReactionMood } from './PixelEmoji';

interface CustomerSpeechBubbleProps {
  customer: Customer;
  customerNumber: number;
  totalCustomers: number;
  day: number;
  maxDays: number;
  reactionMessage?: string | null;
  reactionMood?: ReactionMood | null;
  reactionScore?: number | null;
  reactionFeedback?: MealFeedback | null;
  reactionBreakdown?: ScoreBreakdown | null;
}

/**
 * Larger parchment speech bubble positioned directly beside the active customer.
 * Shows the customer's order, effective budget, and preferences initially,
 * then switches to the engine's score breakdown and feedback after serving.
 */
export const CustomerSpeechBubble: React.FC<CustomerSpeechBubbleProps> = ({
  customer,
  customerNumber,
  totalCustomers,
  day,
  maxDays,
  reactionMessage,
  reactionMood,
  reactionScore,
  reactionFeedback,
  reactionBreakdown,
}) => {
  const isReaction = Boolean(reactionMessage);

  return (
    <aside
      key={`${customer.id}-${isReaction ? 'react' : 'order'}`}
      className={`speech-bubble ${isReaction ? `speech-bubble--react speech-bubble--${reactionMood ?? 'happy'}` : ''}`}
      aria-live="polite"
      aria-label={`Order from ${customer.name}`}
    >
      <div className="speech-bubble-header">
        <span className="speech-name">{customer.name}</span>
        <span className="speech-counter">
          D{day}/{maxDays} · {customerNumber}/{totalCustomers}
        </span>
      </div>

      <div className="speech-archetype">
        {isReaction && typeof reactionScore === 'number'
          ? `Order Score: ${reactionScore}/100`
          : customer.archetype}
      </div>

      <p className="speech-text">“{isReaction ? reactionMessage : customer.dialogue}”</p>

      {isReaction && reactionBreakdown && (
        <div className="speech-breakdown" aria-label="Score breakdown">
          <span>NUT {reactionBreakdown.nutrition}/35</span>
          <span>BUD {reactionBreakdown.budget}/25</span>
          <span>SAT {reactionBreakdown.satiety}/15</span>
          <span>MOOD {reactionBreakdown.satisfaction}/15</span>
          <span>BLT {reactionBreakdown.bloat}/10</span>
        </div>
      )}

      {isReaction && reactionFeedback && (
        <div className="speech-feedback-hints">
          <div className="feedback-pos">+ {reactionFeedback.positive}</div>
          <div className="feedback-imp">! {reactionFeedback.improvement}</div>
        </div>
      )}

      {!isReaction && (
        <div className="speech-footer">
          <span className="speech-budget-chip">
            <img
              src="/assets/ui/icon-coin.png"
              alt=""
              className="speech-coin-icon"
              draggable={false}
            />
            ₹{customer.budget}
          </span>
          <span className="speech-pref-chip" title="Effective preferences for this day">
            S≥{customer.preferences.minSatiety.toFixed(1)} · M≥
            {customer.preferences.minSatisfaction.toFixed(1)} · B≤
            {customer.preferences.maxBloat.toFixed(1)}
          </span>
        </div>
      )}

      {/* Pixel tail pointing right directly at the active customer */}
      <span className="speech-tail" aria-hidden="true" />
    </aside>
  );
};
