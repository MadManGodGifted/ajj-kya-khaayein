import React from 'react';
import type { Customer } from '../types/game';

interface CustomerSpeechBubbleProps {
  customer: Customer;
  customerNumber: number;
  totalCustomers: number;
  onNextCustomer: () => void;
}

/**
 * Compact pixel-art parchment speech bubble positioned on the left side
 * pointing toward the active customer.
 */
export const CustomerSpeechBubble: React.FC<CustomerSpeechBubbleProps> = ({
  customer,
  customerNumber,
  totalCustomers,
  onNextCustomer,
}) => {
  return (
    <aside
      key={customer.id}
      className="speech-bubble"
      aria-live="polite"
      aria-label={`Order from ${customer.name}`}
    >
      <div className="speech-bubble-header">
        <span className="speech-name">{customer.name}</span>
        <span className="speech-counter">
          {customerNumber}/{totalCustomers}
        </span>
      </div>

      <div className="speech-archetype">{customer.archetype}</div>

      <p className="speech-text">“{customer.dialogue}”</p>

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
        <button
          type="button"
          className="speech-next-btn"
          onClick={onNextCustomer}
          title="Switch to next customer in queue"
        >
          Next ▸
        </button>
      </div>

      {/* Pixel tail pointing right toward the active customer */}
      <span className="speech-tail" aria-hidden="true" />
    </aside>
  );
};
