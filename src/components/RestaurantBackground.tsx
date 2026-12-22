import React from 'react';

/**
 * Pure pixel-art SVG potted plant matching the cozy canteen aesthetic.
 */
const PottedPlant: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 32"
    className={className}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Dark outline leaves */}
    <rect x="9" y="2" width="6" height="2" fill="#231710" />
    <rect x="6" y="4" width="12" height="2" fill="#231710" />
    <rect x="3" y="6" width="18" height="4" fill="#231710" />
    <rect x="2" y="10" width="20" height="5" fill="#231710" />
    <rect x="4" y="15" width="16" height="3" fill="#231710" />
    {/* Leaf fills */}
    <rect x="10" y="3" width="4" height="2" fill="#5e9643" />
    <rect x="7" y="5" width="10" height="3" fill="#4f8236" />
    <rect x="4" y="7" width="16" height="4" fill="#416e2c" />
    <rect x="3" y="10" width="18" height="4" fill="#355a24" />
    <rect x="5" y="14" width="14" height="3" fill="#2d4c1f" />
    {/* Highlights */}
    <rect x="10" y="4" width="2" height="2" fill="#82bd5a" />
    <rect x="7" y="6" width="2" height="2" fill="#82bd5a" />
    <rect x="14" y="7" width="3" height="2" fill="#72ad4d" />
    <rect x="5" y="9" width="3" height="2" fill="#72ad4d" />
    <rect x="11" y="9" width="2" height="3" fill="#639a43" />
    <rect x="16" y="11" width="3" height="2" fill="#639a43" />
    <rect x="6" y="13" width="3" height="1" fill="#588a3b" />
    {/* Pot outline */}
    <rect x="5" y="18" width="14" height="3" fill="#231710" />
    <rect x="6" y="21" width="12" height="9" fill="#231710" />
    <rect x="7" y="29" width="10" height="2" fill="#231710" />
    {/* Pot rim & body (terracotta/cream ceramic) */}
    <rect x="6" y="19" width="12" height="2" fill="#e5d7c6" />
    <rect x="6" y="19" width="3" height="2" fill="#f7efe3" />
    <rect x="7" y="21" width="10" height="8" fill="#cbb9a3" />
    <rect x="7" y="21" width="3" height="8" fill="#dfd0bd" />
    <rect x="14" y="21" width="3" height="8" fill="#a8947d" />
    <rect x="8" y="29" width="8" height="1" fill="#9b856e" />
  </svg>
);

/**
 * Framed pixel-art wall painting for the canteen back wall.
 */
const WallFrame: React.FC<{ className?: string; accent?: string }> = ({
  className,
  accent = '#d8b48c',
}) => (
  <div className={`wall-frame ${className ?? ''}`} aria-hidden="true">
    <div className="wall-frame-inner">
      <div className="wall-frame-art" style={{ background: accent }} />
    </div>
  </div>
);

/**
 * Industrial hanging pendant lamp with gentle flickering light cone.
 */
const HangingLamp: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div className={`hanging-lamp hanging-lamp--${side}`} aria-hidden="true">
    <div className="lamp-cord" />
    <div className="lamp-cap" />
    <div className="lamp-shade">
      <div className="lamp-shade-rim" />
    </div>
    <div className="lamp-bulb" />
    <div className={`lamp-glow-cone lamp-glow-cone--${side}`} />
  </div>
);

export const RestaurantBackground: React.FC = () => {
  return (
    <div className="restaurant-bg" aria-hidden="true">
      {/* Upper wooden ceiling beams */}
      <div className="ceiling-band" />
      <div className="ceiling-beam ceiling-beam--top" />
      <div className="ceiling-beam ceiling-beam--mid" />

      {/* Warm plaster back wall */}
      <div className="back-wall">
        {/* Vertical wooden wall pillars */}
        <div className="wall-pillar wall-pillar--left" />
        <div className="wall-pillar wall-pillar--center-left" />
        <div className="wall-pillar wall-pillar--center-right" />
        <div className="wall-pillar wall-pillar--right" />

        {/* Horizontal wainscoting rail */}
        <div className="wainscot-rail" />
        <div className="lower-wall-panel" />

        {/* Framed cozy wall paintings matching reference */}
        <WallFrame className="wall-frame--1" accent="#c7ab88" />
        <WallFrame className="wall-frame--2" accent="#d1b594" />
        <WallFrame className="wall-frame--3" accent="#c4a684" />
        <WallFrame className="wall-frame--4" accent="#bfa17f" />

        {/* Background canteen tables & benches */}
        <div className="bg-table bg-table--left">
          <div className="bg-table-top" />
          <div className="bg-table-leg bg-table-leg--l" />
          <div className="bg-table-leg bg-table-leg--r" />
          <div className="bg-cup" />
        </div>
        <div className="bg-table bg-table--right">
          <div className="bg-table-top" />
          <div className="bg-table-leg bg-table-leg--l" />
          <div className="bg-table-leg bg-table-leg--r" />
        </div>

        {/* Mid-ground benches */}
        <div className="bg-bench bg-bench--left" />
        <div className="bg-bench bg-bench--right" />

        {/* Background potted plants */}
        <PottedPlant className="bg-plant bg-plant--far-left" />
        <PottedPlant className="bg-plant bg-plant--mid-left" />
        <PottedPlant className="bg-plant bg-plant--far-right" />
      </div>

      {/* Hanging pendant lamps with flickering glow */}
      <HangingLamp side="left" />
      <HangingLamp side="right" />

      {/* Warm atmospheric haze separating background from counter */}
      <div className="warm-vignette" />
    </div>
  );
};

export const CounterForegroundPlant: React.FC = () => (
  <PottedPlant className="counter-plant" />
);
