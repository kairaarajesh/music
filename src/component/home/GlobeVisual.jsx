import React from 'react';
import Icon from '../common/Icons';
import './GlobeVisual.css';

const GlobeVisual = () => {
  return (
    <div className="globe">
      {/* Outer rotating ring */}
      <div className="globe__ring globe__ring--outer">
        <div className="globe__orbit-icon globe__orbit-icon--music" style={{ '--angle': '0deg' }}>
          <Icon name="music" size={20} />
        </div>
        <div className="globe__orbit-icon globe__orbit-icon--podcast" style={{ '--angle': '90deg' }}>
          <Icon name="podcast" size={20} />
        </div>
        <div className="globe__orbit-icon globe__orbit-icon--news" style={{ '--angle': '180deg' }}>
          <Icon name="newspaper" size={20} />
        </div>
        <div className="globe__orbit-icon globe__orbit-icon--match" style={{ '--angle': '270deg' }}>
          <Icon name="handshake" size={20} />
        </div>
      </div>

      {/* Inner counter-rotating ring */}
      <div className="globe__ring globe__ring--inner" />

      {/* Glow halo */}
      <div className="globe__halo" />

      {/* The earth globe */}
      <div className="globe__sphere">
        <div className="globe__sphere-grid" />
        <div className="globe__sphere-shine" />
      </div>

      {/* Center play button */}
      <button className="globe__play" aria-label="Play">
        <Icon name="play" size={28} />
      </button>

      {/* Floating particles */}
      <div className="globe__particle globe__particle--1" />
      <div className="globe__particle globe__particle--2" />
      <div className="globe__particle globe__particle--3" />
    </div>
  );
};

export default GlobeVisual;