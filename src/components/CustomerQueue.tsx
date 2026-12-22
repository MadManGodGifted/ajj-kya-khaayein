import React from 'react';
import { QUEUE_SLOTS } from '../data/gameData';
import type { Customer } from '../types/game';
import { CustomerSprite } from './CustomerSprite';
import type { ReactionMood } from './PixelEmoji';

interface CustomerQueueProps {
  /** Only remaining unserved customers — finished ones leave permanently */
  customers: Customer[];
  activeReactionMood: ReactionMood | null;
  isActiveLeaving: boolean;
  onRestartQueue: () => void;
}

/**
 * Renders the remaining customers in a staggered depth queue behind the counter.
 * Strictly FIFO: players serve the front customer (index 0) and cannot pick in between.
 */
export const CustomerQueue: React.FC<CustomerQueueProps> = ({
  customers,
  activeReactionMood,
  isActiveLeaving,
  onRestartQueue,
}) => {
  if (customers.length === 0) {
    return (
      <section className="customer-queue" aria-label="Queue complete">
        <div className="queue-complete-card">
          <div className="queue-complete-title">All Customers Served!</div>
          <p className="queue-complete-sub">Great shift at the canteen counter.</p>
          <button
            type="button"
            className="queue-restart-btn"
            onClick={onRestartQueue}
          >
            New Shift ↻
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="customer-queue" aria-label="Customer queue">
      {customers.map((customer, relativePos) => {
        const slot = QUEUE_SLOTS[Math.min(relativePos, QUEUE_SLOTS.length - 1)];
        const isActive = relativePos === 0;

        const slotStyle: React.CSSProperties = {
          left: `${slot.xPct}%`,
          bottom: `${slot.bottomPct}%`,
          transform: `translateX(-50%) scale(${slot.scale})`,
          opacity: isActive && isActiveLeaving ? 0 : slot.opacity,
          zIndex: slot.zIndex,
          filter: slot.blurPx > 0 ? `blur(${slot.blurPx}px)` : undefined,
        };

        return (
          <div
            key={customer.id}
            className={`queue-slot ${isActive ? 'queue-slot--active' : ''} ${isActive && isActiveLeaving ? 'queue-slot--leaving' : ''}`}
            style={slotStyle}
          >
            <CustomerSprite
              customer={customer}
              isActive={isActive}
              animationOffsetSec={relativePos * 0.55}
              reactionMood={isActive ? activeReactionMood : null}
              isLeaving={isActive && isActiveLeaving}
            />
          </div>
        );
      })}
    </section>
  );
};
