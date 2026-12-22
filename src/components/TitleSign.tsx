import React from 'react';

export const TitleSign: React.FC = () => {
  return (
    <header className="title-sign-wrap" aria-label="Aaj Kya Khaein?">
      {/* Left radiating golden spark lines */}
      <div className="title-rays title-rays--left" aria-hidden="true">
        <span className="ray ray--1" />
        <span className="ray ray--2" />
        <span className="ray ray--3" />
      </div>

      <div className="title-sign">
        {/* Little pixel chef hat perched on top center */}
        <svg
          className="title-chef-hat"
          viewBox="0 0 18 14"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="5" y="1" width="8" height="2" fill="#2a1610" />
          <rect x="2" y="3" width="14" height="5" fill="#2a1610" />
          <rect x="4" y="8" width="10" height="5" fill="#2a1610" />
          <rect x="6" y="2" width="6" height="2" fill="#fff6e6" />
          <rect x="3" y="4" width="12" height="4" fill="#fff6e6" />
          <rect x="5" y="8" width="8" height="3" fill="#f3e1c3" />
          <rect x="5" y="10" width="8" height="1" fill="#d9be95" />
          <rect x="4" y="4" width="3" height="2" fill="#ffffff" />
        </svg>

        {/* Gold corner rivets */}
        <span className="sign-rivet sign-rivet--tl" aria-hidden="true" />
        <span className="sign-rivet sign-rivet--tr" aria-hidden="true" />
        <span className="sign-rivet sign-rivet--bl" aria-hidden="true" />
        <span className="sign-rivet sign-rivet--br" aria-hidden="true" />

        <h1 className="title-sign-text">Aaj Kya Khaein?</h1>
      </div>

      {/* Right radiating golden spark lines */}
      <div className="title-rays title-rays--right" aria-hidden="true">
        <span className="ray ray--1" />
        <span className="ray ray--2" />
        <span className="ray ray--3" />
      </div>
    </header>
  );
};
