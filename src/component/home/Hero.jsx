import React from 'react';
import Icon from '../common/Icons';
import GlobeVisual from './GlobeVisual';
import './Hero.css';

const Hero = ({ onNavigate }) => {
  return (
    <section className="hero">
      {/* Background glow */}
      <div className="hero__bg-glow" />

      <div className="hero__inner">
        {/* Left: copy */}
        <div className="hero__content">
          <span className="hero__eyebrow">
            <span className="hero__eyebrow-dot" />
            One platform. Everything you love.
          </span>
          <h1 className="hero__title">
            Your World <br />
            in <span className="hero__title-accent">Music </span>
          </h1>
          <p className="hero__subtitle">
            Discover music, listen to podcasts, stay updated with the latest news,
            and find your perfect match!
          </p>
          <div className="hero__actions">
            <button className="hero__cta" onClick={() => onNavigate('music')}>
              <Icon name="play" size={16} />
              Explore Now
            </button>
            <button className="hero__cta-secondary" onClick={() => onNavigate('matching')}>
              <Icon name="heart" size={16} />
              Find Your Match
            </button>
          </div>

          {/* Stats row */}
          <div className="hero__stats">
            <div className="hero__stat">
              <div className="hero__stat-num">10M+</div>
              <div className="hero__stat-label">Tracks</div>
            </div>
            <div className="hero__stat">
              <div className="hero__stat-num">50K+</div>
              <div className="hero__stat-label">Podcasts</div>
            </div>
            <div className="hero__stat">
              <div className="hero__stat-num">2M+</div>
              <div className="hero__stat-label">Members</div>
            </div>
          </div>
        </div>

        {/* Right: globe visual */}
        <div className="hero__visual">
          <GlobeVisual />
        </div>
      </div>
    </section>
  );
};

export default Hero;