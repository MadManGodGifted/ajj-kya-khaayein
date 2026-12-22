import React from 'react';
import type { Customer } from '../types/game';
import { PixelEmoji, type ReactionMood } from './PixelEmoji';

interface CustomerSpriteProps {
  customer: Customer;
  isActive: boolean;
  animationOffsetSec: number;
  reactionMood?: ReactionMood | null;
  isLeaving?: boolean;
}

/**
 * Independent, replaceable customer sprite component.
 * Customers in the queue are NOT manually selectable — only the front customer is served.
 */
export const CustomerSprite: React.FC<CustomerSpriteProps> = ({
  customer,
  isActive,
  animationOffsetSec,
  reactionMood,
  isLeaving,
}) => {
  const { appearance } = customer;
  const breathStyle: React.CSSProperties = {
    animationDelay: `${animationOffsetSec}s`,
  };

  return (
    <div
      className={`customer-sprite-wrap ${isActive ? 'customer-sprite-wrap--active' : ''} ${isLeaving ? 'customer-sprite-wrap--leaving' : ''}`}
      aria-label={`${customer.name} (${customer.archetype})`}
    >
      {/* Floating pixel emoji popup after serving */}
      {isActive && reactionMood && <PixelEmoji mood={reactionMood} />}

      <div className="customer-breath-wrap" style={breathStyle}>
        {customer.spriteUrl ? (
          <img
            src={customer.spriteUrl}
            alt={customer.name}
            className="customer-sprite-img"
            draggable={false}
          />
        ) : (
          <svg
            viewBox="0 0 36 44"
            className="customer-sprite-svg"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {/* === HAIR (Back layer for shoulder hair) === */}
            {appearance.hairStyle === 'shoulder' && (
              <>
                <rect x="6" y="13" width="24" height="15" fill="#21130e" />
                <rect x="7" y="14" width="22" height="13" fill={appearance.hairColor} />
                <rect x="5" y="21" width="3" height="6" fill="#21130e" />
                <rect x="28" y="21" width="3" height="6" fill="#21130e" />
                <rect x="6" y="21" width="2" height="5" fill={appearance.hairColor} />
                <rect x="28" y="21" width="2" height="5" fill={appearance.hairColor} />
              </>
            )}

            {/* === TORSO / SHIRT === */}
            <rect x="4" y="28" width="28" height="16" fill="#21130e" />
            <rect x="3" y="31" width="30" height="13" fill="#21130e" />
            <rect x="5" y="29" width="26" height="15" fill={appearance.shirtColor} />
            <rect x="4" y="32" width="28" height="12" fill={appearance.shirtColor} />
            <rect x="4" y="34" width="4" height="10" fill={appearance.shirtShade} />
            <rect x="28" y="34" width="4" height="10" fill={appearance.shirtShade} />
            <rect x="8" y="36" width="1" height="8" fill="#21130e" opacity="0.55" />
            <rect x="27" y="36" width="1" height="8" fill="#21130e" opacity="0.55" />
            <rect x="13" y="28" width="10" height="2" fill={appearance.shirtShade} />
            <rect x="14" y="27" width="8" height="3" fill={appearance.skinShade} />

            {/* === HEAD & EARS === */}
            <rect x="8" y="8" width="20" height="20" fill="#21130e" />
            <rect x="7" y="13" width="22" height="12" fill="#21130e" />
            <rect x="9" y="10" width="18" height="17" fill={appearance.skinColor} />
            <rect x="8" y="15" width="20" height="7" fill={appearance.skinColor} />
            <rect x="9" y="25" width="18" height="2" fill={appearance.skinShade} />
            <rect x="8" y="18" width="2" height="5" fill={appearance.skinShade} />
            <rect x="26" y="18" width="2" height="5" fill={appearance.skinShade} />
            <rect x="10" y="21" width="3" height="2" fill="#e08c72" opacity="0.5" />
            <rect x="23" y="21" width="3" height="2" fill="#e08c72" opacity="0.5" />

            {/* === EYES (animated blinking via CSS class) === */}
            <g className="customer-eyes" style={{ animationDelay: `${animationOffsetSec + 1.3}s` }}>
              <rect x="12" y="17" width="3" height="4" fill="#21130e" />
              <rect x="21" y="17" width="3" height="4" fill="#21130e" />
              <rect x="12" y="17" width="1" height="1" fill="#fff5e6" opacity="0.7" />
              <rect x="21" y="17" width="1" height="1" fill="#fff5e6" opacity="0.7" />
            </g>

            {/* === GLASSES (for Karthik) === */}
            {appearance.hasGlasses && (
              <>
                <rect x="11" y="16" width="5" height="1" fill="#21130e" />
                <rect x="20" y="16" width="5" height="1" fill="#21130e" />
                <rect x="11" y="21" width="5" height="1" fill="#21130e" />
                <rect x="20" y="21" width="5" height="1" fill="#21130e" />
                <rect x="10" y="17" width="1" height="4" fill="#21130e" />
                <rect x="16" y="17" width="4" height="1" fill="#21130e" />
                <rect x="25" y="17" width="1" height="4" fill="#21130e" />
              </>
            )}

            {/* === EYEBROWS & MOUTH === */}
            <rect x="11" y="15" width="4" height="1" fill={appearance.hairColor} />
            <rect x="21" y="15" width="4" height="1" fill={appearance.hairColor} />
            {reactionMood === 'love' || reactionMood === 'happy' ? (
              <>
                <rect x="15" y="23" width="6" height="1" fill="#21130e" />
                <rect x="16" y="24" width="4" height="1" fill="#fff5e6" />
              </>
            ) : reactionMood === 'bad' ? (
              <rect x="16" y="24" width="4" height="1" fill="#6b2b1f" />
            ) : (
              <rect x="16" y="23" width="4" height="1" fill="#8f4d3a" />
            )}

            {/* === HAIR (Front/Top styles matching reference) === */}
            {appearance.hairStyle === 'messy' && (
              <>
                <rect x="10" y="1" width="14" height="3" fill="#21130e" />
                <rect x="6" y="3" width="24" height="6" fill="#21130e" />
                <rect x="3" y="7" width="30" height="7" fill="#21130e" />
                <rect x="5" y="13" width="6" height="4" fill="#21130e" />
                <rect x="25" y="13" width="6" height="4" fill="#21130e" />
                <rect x="11" y="2" width="12" height="3" fill={appearance.hairColor} />
                <rect x="7" y="4" width="22" height="5" fill={appearance.hairColor} />
                <rect x="4" y="8" width="28" height="5" fill={appearance.hairColor} />
                <rect x="8" y="12" width="5" height="3" fill={appearance.hairColor} />
                <rect x="14" y="12" width="4" height="3" fill={appearance.hairColor} />
                <rect x="22" y="12" width="5" height="3" fill={appearance.hairColor} />
                <rect x="11" y="4" width="6" height="2" fill={appearance.hairHighlight} />
                <rect x="7" y="7" width="5" height="2" fill={appearance.hairHighlight} />
                <rect x="20" y="6" width="5" height="2" fill={appearance.hairHighlight} />
              </>
            )}

            {appearance.hairStyle === 'shoulder' && (
              <>
                <rect x="9" y="5" width="18" height="4" fill="#21130e" />
                <rect x="6" y="8" width="24" height="6" fill="#21130e" />
                <rect x="10" y="6" width="16" height="3" fill={appearance.hairColor} />
                <rect x="7" y="9" width="22" height="4" fill={appearance.hairColor} />
                <rect x="8" y="12" width="4" height="3" fill={appearance.hairColor} />
                <rect x="24" y="12" width="4" height="3" fill={appearance.hairColor} />
                <rect x="12" y="7" width="6" height="2" fill={appearance.hairHighlight} />
              </>
            )}

            {appearance.hairStyle === 'spiky' && (
              <>
                <rect x="10" y="2" width="6" height="4" fill="#21130e" />
                <rect x="18" y="3" width="6" height="4" fill="#21130e" />
                <rect x="7" y="5" width="22" height="8" fill="#21130e" />
                <rect x="11" y="3" width="4" height="3" fill={appearance.hairColor} />
                <rect x="19" y="4" width="4" height="3" fill={appearance.hairColor} />
                <rect x="8" y="6" width="20" height="6" fill={appearance.hairColor} />
                <rect x="9" y="11" width="5" height="3" fill={appearance.hairColor} />
                <rect x="22" y="11" width="4" height="3" fill={appearance.hairColor} />
                <rect x="11" y="6" width="5" height="2" fill={appearance.hairHighlight} />
              </>
            )}

            {(appearance.hairStyle === 'glasses' || appearance.hairStyle === 'short') && (
              <>
                <rect x="8" y="4" width="20" height="5" fill="#21130e" />
                <rect x="7" y="8" width="22" height="6" fill="#21130e" />
                <rect x="9" y="5" width="18" height="4" fill={appearance.hairColor} />
                <rect x="8" y="9" width="20" height="4" fill={appearance.hairColor} />
                <rect x="8" y="12" width="3" height="3" fill={appearance.hairColor} />
                <rect x="25" y="12" width="3" height="3" fill={appearance.hairColor} />
                <rect x="11" y="6" width="7" height="2" fill={appearance.hairHighlight} />
              </>
            )}
          </svg>
        )}
      </div>

      {/* Subtle golden ground indicator on the active customer when waiting for order */}
      {isActive && !reactionMood && <span className="customer-active-arrow" aria-hidden="true" />}
    </div>
  );
};
