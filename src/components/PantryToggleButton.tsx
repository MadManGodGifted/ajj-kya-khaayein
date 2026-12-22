import React from 'react';

interface PantryToggleButtonProps {
  isOpen: boolean;
  itemCount: number;
  onToggle: () => void;
}

/**
 * Prominent cream/parchment button with dark pixel outline matching the reference image.
 * Arrow points UP (▲) when closed, DOWN (▼) when open.
 */
export const PantryToggleButton: React.FC<PantryToggleButtonProps> = ({
  isOpen,
  itemCount,
  onToggle,
}) => {
  return (
    <button
      type="button"
      className={`pantry-toggle-btn ${isOpen ? 'pantry-toggle-btn--open' : ''}`}
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls="pantry-drawer"
    >
      <span className="pantry-btn-rivet pantry-btn-rivet--l" aria-hidden="true" />
      <span className="pantry-toggle-label">
        {isOpen ? 'Close Pantry' : 'Open Pantry'}
        {!isOpen && itemCount > 0 && (
          <span className="pantry-count-pill">{itemCount}</span>
        )}
      </span>
      <span
        className={`pantry-arrow ${isOpen ? 'pantry-arrow--down' : 'pantry-arrow--up'}`}
        aria-hidden="true"
      />
      <span className="pantry-btn-rivet pantry-btn-rivet--r" aria-hidden="true" />
    </button>
  );
};
