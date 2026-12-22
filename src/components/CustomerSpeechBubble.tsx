import React from 'react';
import type { Customer } from '../types/game';
import type { ReactionMood } from './PixelEmoji';

interface CustomerSpeechBubbleProps {
  customer: Customer;
  customerNumber: number;
  totalCustomers: number;
  reactionMessage?: string | null;
  reactionMood?: ReactionMood | null;
  reactionScore?: number | null;
}

/**
 * Larger parchment speech bubble positioned directly beside the active customer.
 * Shows the customer's order initially, then switches to their thank-you/reaction message after serving.
 */
export const CustomerSpeechBubble: React.FC<CustomerSpeechBubbleProps> = ({
  customer,
  customerNumber,
  totalCustomers,
  reactionMessage,
  reactionMood,
  reactionScore,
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
          {customerNumber}/{totalCustomers}
        </span>
      </div>

      <div className="speech-archetype">
        {isReaction && typeof reactionScore === 'number'
          ? `Order Score: ${reactionScore}/100`
          : customer.archetype}
      </div>

      <p className="speech-text">“{isReaction ? reactionMessage : customer.dialogue}”</p>

      {!isReaction && (
        <div className="speech-footer">
          <span className="speech-budget-chip">
            <img
              src="/assets/ui/icon-coin.png"
              alt=""
              className="speech-coin-icon"
              draggable={false}
            />
            Budget: ₹{customer.budget}
          </span>
        </div>
      )}

      {/* Pixel tail pointing right directly at the active customer */}
      <span className="speech-tail" aria-hidden="true" />
    </aside>
  );
};
