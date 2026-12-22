import React from 'react';
import { QUEUE_SLOTS } from '../data/gameData';
import type { Customer } from '../types/game';
import { CustomerSprite } from './CustomerSprite';

interface CustomerQueueProps {
  customers: Customer[];
  activeIndex: number;
  onSelectCustomer: (index: number) => void;
}

/**
 * Renders the 4-5 customers standing in a staggered depth queue behind the counter.
 * Selecting any customer smoothly rotates them into the active foreground slot.
 */
export const CustomerQueue: React.FC<CustomerQueueProps> = ({
  customers,
  activeIndex,
  onSelectCustomer,
}) => {
  const total = customers.length;

  return (
    <section className="customer-queue" aria-label="Customer queue">
      {customers.map((customer, index) => {
        // Compute queue slot relative to active customer so switching smoothly slides everyone
        const relativePos = (index - activeIndex + total) % total;
        const slot = QUEUE_SLOTS[Math.min(relativePos, QUEUE_SLOTS.length - 1)];
        const isActive = relativePos === 0;

        const slotStyle: React.CSSProperties = {
          left: `${slot.xPct}%`,
          bottom: `${slot.bottomPct}%`,
          transform: `translateX(-50%) scale(${slot.scale})`,
          opacity: slot.opacity,
          zIndex: slot.zIndex,
          filter: slot.blurPx > 0 ? `blur(${slot.blurPx}px)` : undefined,
        };

        return (
          <div
            key={customer.id}
            className={`queue-slot ${isActive ? 'queue-slot--active' : ''}`}
            style={slotStyle}
          >
            <CustomerSprite
              customer={customer}
              isActive={isActive}
              animationOffsetSec={index * 0.55}
              onClick={() => onSelectCustomer(index)}
            />
          </div>
        );
      })}
    </section>
  );
};
