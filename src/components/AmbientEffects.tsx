import React from 'react';

const STEAM_PARTICLES = [
  { left: '37%', bottom: '34%', delay: '0s', duration: '4.2s', size: 8 },
  { left: '43%', bottom: '35%', delay: '1.1s', duration: '4.8s', size: 6 },
  { left: '54%', bottom: '34%', delay: '2.0s', duration: '4.5s', size: 8 },
  { left: '61%', bottom: '33%', delay: '0.6s', duration: '5.1s', size: 6 },
  { left: '49%', bottom: '36%', delay: '2.9s', duration: '4.0s', size: 7 },
];

const SPARKLES = [
  { left: '31%', top: '12%', delay: '0.2s', size: 6 },
  { left: '69%', top: '14%', delay: '1.4s', size: 6 },
  { left: '38%', top: '61%', delay: '0.9s', size: 5 },
  { left: '62%', top: '57%', delay: '2.1s', size: 5 },
  { left: '88%', top: '66%', delay: '1.7s', size: 5 },
  { left: '16%', top: '34%', delay: '2.6s', size: 5 },
];

export const AmbientEffects: React.FC = () => {
  return (
    <div className="ambient-layer" aria-hidden="true">
      {/* Subtle rising pixel steam wisps near the serving counter */}
      {STEAM_PARTICLES.map((p, idx) => (
        <span
          key={`steam-${idx}`}
          className="steam-pixel"
          style={{
            left: p.left,
            bottom: p.bottom,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}

      {/* Decorative golden sparkle pixels */}
      {SPARKLES.map((s, idx) => (
        <span
          key={`sparkle-${idx}`}
          className="sparkle-pixel"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
};
