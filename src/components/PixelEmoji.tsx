import React from 'react';

export type ReactionMood = 'love' | 'happy' | 'meh' | 'bad';

interface PixelEmojiProps {
  mood: ReactionMood;
}

/**
 * Crisp 16x16 pixel-art emoji popup displayed above a customer after serving.
 */
export const PixelEmoji: React.FC<PixelEmojiProps> = ({ mood }) => {
  return (
    <div className={`pixel-emoji-pop pixel-emoji-pop--${mood}`} role="img" aria-label={mood}>
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixel-emoji-svg">
        {/* Circle outline */}
        <rect x="5" y="1" width="6" height="1" fill="#25130c" />
        <rect x="3" y="2" width="2" height="1" fill="#25130c" />
        <rect x="11" y="2" width="2" height="1" fill="#25130c" />
        <rect x="2" y="3" width="1" height="2" fill="#25130c" />
        <rect x="13" y="3" width="1" height="2" fill="#25130c" />
        <rect x="1" y="5" width="1" height="6" fill="#25130c" />
        <rect x="14" y="5" width="1" height="6" fill="#25130c" />
        <rect x="2" y="11" width="1" height="2" fill="#25130c" />
        <rect x="13" y="11" width="1" height="2" fill="#25130c" />
        <rect x="3" y="13" width="2" height="1" fill="#25130c" />
        <rect x="11" y="13" width="2" height="1" fill="#25130c" />
        <rect x="5" y="14" width="6" height="1" fill="#25130c" />

        {/* Face fill based on mood */}
        {(() => {
          const base =
            mood === 'love'
              ? '#ffd954'
              : mood === 'happy'
                ? '#f7d14d'
                : mood === 'meh'
                  ? '#e6b85c'
                  : '#e87654';
          const shade =
            mood === 'love'
              ? '#e8aa2a'
              : mood === 'happy'
                ? '#d9a430'
                : mood === 'meh'
                  ? '#c4923f'
                  : '#c44d35';
          return (
            <>
              <rect x="5" y="2" width="6" height="12" fill={base} />
              <rect x="3" y="3" width="10" height="10" fill={base} />
              <rect x="2" y="5" width="12" height="6" fill={base} />
              <rect x="4" y="12" width="8" height="1" fill={shade} />
              <rect x="5" y="13" width="6" height="1" fill={shade} />
              <rect x="4" y="3" width="2" height="1" fill="#fff3b0" />
            </>
          );
        })()}

        {/* Love: Heart eyes + big smile */}
        {mood === 'love' && (
          <>
            <rect x="4" y="5" width="1" height="1" fill="#d92b3a" />
            <rect x="6" y="5" width="1" height="1" fill="#d92b3a" />
            <rect x="4" y="6" width="3" height="1" fill="#d92b3a" />
            <rect x="5" y="7" width="1" height="1" fill="#d92b3a" />

            <rect x="9" y="5" width="1" height="1" fill="#d92b3a" />
            <rect x="11" y="5" width="1" height="1" fill="#d92b3a" />
            <rect x="9" y="6" width="3" height="1" fill="#d92b3a" />
            <rect x="10" y="7" width="1" height="1" fill="#d92b3a" />

            <rect x="5" y="10" width="6" height="1" fill="#25130c" />
            <rect x="6" y="11" width="4" height="1" fill="#25130c" />
            <rect x="6" y="10" width="4" height="1" fill="#fff5e6" />
          </>
        )}

        {/* Happy: Crisp eyes + smile + rosy cheeks */}
        {mood === 'happy' && (
          <>
            <rect x="5" y="5" width="2" height="2" fill="#25130c" />
            <rect x="9" y="5" width="2" height="2" fill="#25130c" />
            <rect x="3" y="8" width="2" height="1" fill="#f0826c" />
            <rect x="11" y="8" width="2" height="1" fill="#f0826c" />
            <rect x="5" y="9" width="1" height="1" fill="#25130c" />
            <rect x="10" y="9" width="1" height="1" fill="#25130c" />
            <rect x="6" y="10" width="4" height="1" fill="#25130c" />
          </>
        )}

        {/* Meh: Flat mouth + dot eyes */}
        {mood === 'meh' && (
          <>
            <rect x="5" y="6" width="2" height="2" fill="#25130c" />
            <rect x="9" y="6" width="2" height="2" fill="#25130c" />
            <rect x="5" y="10" width="6" height="1" fill="#25130c" />
          </>
        )}

        {/* Bad: Furrowed brows + frown */}
        {mood === 'bad' && (
          <>
            <rect x="4" y="4" width="2" height="1" fill="#25130c" />
            <rect x="6" y="5" width="1" height="1" fill="#25130c" />
            <rect x="10" y="4" width="2" height="1" fill="#25130c" />
            <rect x="9" y="5" width="1" height="1" fill="#25130c" />
            <rect x="5" y="6" width="2" height="2" fill="#25130c" />
            <rect x="9" y="6" width="2" height="2" fill="#25130c" />
            <rect x="6" y="10" width="4" height="1" fill="#25130c" />
            <rect x="5" y="11" width="1" height="1" fill="#25130c" />
            <rect x="10" y="11" width="1" height="1" fill="#25130c" />
          </>
        )}
      </svg>
    </div>
  );
};
