import React from 'react';
import Icon from '../common/Icons';
import './ExploreMore.css';

const ExploreMore = ({ onNavigate }) => {
  const CARDS = [
    {
      id: '/music',
      title: 'Music',
      subtitle: 'Feel the Beat',
      icon: 'headphone',
      accent: 'purple',
      image: 'https://picsum.photos/seed/omnivo-music-headphone/600/400',
    },
    {
      id: '/podcasts',
      title: 'Podcasts',
      subtitle: 'Listen & Learn',
      icon: 'mic',
      accent: 'pink',
      image: 'https://picsum.photos/seed/omnivo-podcast-mic/600/400',
    },
    {
      id: '/news',
      title: 'News',
      subtitle: 'Stay Informed',
      icon: 'newspaper',
      accent: 'orange',
      image: 'https://picsum.photos/seed/omnivo-news-paper/600/400',
    },
    {
      id: '/matching',
      title: 'Matching',
      subtitle: 'Find Your People',
      icon: 'handshake',
      accent: 'green',
      image: 'https://picsum.photos/seed/omnivo-matching-people/600/400',
    },
  ];

  return (
    <section className="explore">
      <div className="explore__inner">

        {/* Section header */}
        <div className="explore__head">
          <h2 className="explore__title">Explore More</h2>
          <p className="explore__subtitle">Everything Omnivo offers, all in one place</p>
        </div>

        {/* Four cards */}
        <div className="explore__grid">
          {CARDS.map((card) => (
            <article
              key={card.id}
              className={`explore__card explore__card--${card.accent}`}
              onClick={() => onNavigate(card.id)}
            >
              {/* Card image fills the entire card */}
              <div className="explore__card-image">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = `https://picsum.photos/seed/${card.id}-fallback/600/400`;
                  }}
                />
                {/* Dark gradient overlay at bottom for text readability */}
                <div className="explore__card-overlay" />
              </div>

              {/* Text overlaid at bottom of image */}
              <div className="explore__card-body">
                <div className="explore__card-label">{card.title}</div>
                <h3 className="explore__card-subtitle">{card.subtitle}</h3>
              </div>

              {/* White circular arrow button — bottom right */}
              <button
                className="explore__card-btn"
                aria-label={`Explore ${card.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(card.id);
                }}
              >
                <Icon name="arrowRight" size={20} />
              </button>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ExploreMore;