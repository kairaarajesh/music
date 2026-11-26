import React from 'react';
import Icon from '../common/Icons';
import './GlobeVisual.css';

const GlobeVisual = () => {
  return (
    <div className="globe">
      {/* ── Starry background ── */}
      <div className="globe__stars">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="globe__star"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* ── Heartbeat ECG line ── */}
      <svg className="globe__heartbeat" viewBox="0 0 400 100" preserveAspectRatio="none">
        <path
          className="globe__heartbeat-path"
          d="M0,50 L60,50 L70,50 L75,20 L82,80 L90,50 L100,50 L110,50 L115,30 L122,70 L130,50 L140,50 L200,50 L210,50 L215,15 L222,85 L230,50 L240,50 L250,50 L255,35 L262,65 L270,50 L280,50 L400,50"
          fill="none"
          stroke="url(#heartbeat-gradient)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="heartbeat-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0" />
            <stop offset="30%" stopColor="#8b5cf6" stopOpacity="0.8" />
            <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* ── Glow halo behind globe ── */}
      <div className="globe__halo" />

      {/* ── Orbit ring (outer, rotating) ── */}
      <div className="globe__ring globe__ring--outer">
        {/* Music icon — pink */}
        <div className="globe__orbit-icon globe__orbit-icon--music" style={{ '--angle': '0deg' }}>
          <Icon name="music" size={22} />
        </div>
        {/* Podcast icon — purple */}
        <div className="globe__orbit-icon globe__orbit-icon--podcast" style={{ '--angle': '90deg' }}>
          <Icon name="podcast" size={22} />
        </div>
        {/* News icon — green */}
        <div className="globe__orbit-icon globe__orbit-icon--news" style={{ '--angle': '180deg' }}>
          <Icon name="newspaper" size={22} />
        </div>
        {/* Matching icon — blue */}
        <div className="globe__orbit-icon globe__orbit-icon--match" style={{ '--angle': '270deg' }}>
          <Icon name="handshake" size={22} />
        </div>
      </div>

      {/* ── Inner counter-rotating ring ── */}
      <div className="globe__ring globe__ring--inner" />

      {/* ── The Earth globe ── */}
      <div className="globe__earth">
        {/* Continent shapes */}
        <div className="globe__earth-continent globe__earth-continent--1" />
        <div className="globe__earth-continent globe__earth-continent--2" />
        <div className="globe__earth-continent globe__earth-continent--3" />
        {/* Grid lines */}
        <div className="globe__earth-grid" />
        {/* Light shine */}
        <div className="globe__earth-shine" />
        {/* Atmosphere glow */}
        <div className="globe__earth-atmosphere" />
      </div>

      {/* ── Center play button ── */}
      <button className="globe__play" aria-label="Play">
        <Icon name="play" size={28} />
        <div className="globe__play-pulse" />
      </button>

      {/* ── Floating particles ── */}
      <div className="globe__particle globe__particle--1" />
      <div className="globe__particle globe__particle--2" />
      <div className="globe__particle globe__particle--3" />
      <div className="globe__particle globe__particle--4" />
      <div className="globe__particle globe__particle--5" />
    </div>
  );
};

export default GlobeVisual;