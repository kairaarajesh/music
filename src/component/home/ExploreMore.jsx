import React, { useState, useEffect } from 'react';
import Icon from '../common/Icons';
import { musicApi } from '../../component/api/musicApi';
import './ExploreMore.css';

/* ── Helper: seconds → "m:ss" ── */
const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const ExploreMore = ({ onNavigate }) => {
  const [featuredTracks, setFeaturedTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ── Fetch featured music from API ── */
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        setError(null);

        /*
          API call: musicApi.getFeatured(4)
          Returns:
          {
            "data": [
              {
                "id": "BmRX2g6-iQI",
                "title": "Radhimaa [From \"Think Indie\"] (feat. Sai Smriti)",
                "artist": "Sai Abhyankkar",
                "album": "Radhimaa [From \"Think Indie\"]",
                "duration": 260,
                "thumbnail": "https://yt3.googleusercontent.com/...",
                "url": "https://music.youtube.com/watch?v=BmRX2g6-iQI"
              }
            ]
          }
        */
        const res = await musicApi.getFeatured(4);

        // res.data is the array of tracks
        setFeaturedTracks(res?.data || []);
      } catch (err) {
        console.error('Failed to load featured music:', err);
        setError(err?.message || 'Could not load featured tracks');
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  /* ── Open track URL when a featured track is clicked ── */
  const handleTrackPlay = (track) => {
    // Fire analytics (optional, non-blocking)
    musicApi.trackPlay(track.id).catch(() => {});

    // Open the YouTube Music URL in a new tab
    if (track.url) {
      window.open(track.url, '_blank', 'noopener,noreferrer');
    }
  };

  /* ── Static section cards (Music, Podcasts, News, Matching) ── */
  const CARDS = [
    {
      id: 'music',
      title: 'Music',
      subtitle: 'Feel the Beat',
      description: 'Stream millions of tracks across every genre.',
      icon: 'headphone',
      accent: 'purple',
      image: 'https://picsum.photos/seed/explore-music/400/300',
    },
    {
      id: 'podcasts',
      title: 'Podcasts',
      subtitle: 'Listen & Learn',
      description: 'Discover shows that inspire, educate, and entertain.',
      icon: 'mic',
      accent: 'pink',
      image: 'https://picsum.photos/seed/explore-podcasts/400/300',
    },
    {
      id: 'news',
      title: 'News',
      subtitle: 'Stay Informed',
      description: 'Real-time updates from the world of music and culture.',
      icon: 'newspaper',
      accent: 'orange',
      image: 'https://picsum.photos/seed/explore-news/400/300',
    },
    {
      id: 'matching',
      title: 'Matching',
      subtitle: 'Find Your People',
      description: 'Connect with listeners who share your frequency.',
      icon: 'handshake',
      accent: 'green',
      image: 'https://picsum.photos/seed/explore-matching/400/300',
    },
  ];

  return (
    <section className="explore">
      <div className="explore__inner">

        {/* ============================== */}
        {/* 1. Four navigation cards       */}
        {/* ============================== */}
        <div className="explore__head">
          <h2 className="explore__title">Explore More</h2>
          <p className="explore__subtitle">Everything Omnivo offers, all in one place</p>
        </div>

        <div className="explore__grid">
          {CARDS.map((card) => (
            <article
              key={card.id}
              className={`explore__card explore__card--${card.accent}`}
              onClick={() => onNavigate(card.id)}
            >
              <div className="explore__card-image">
                <img src={card.image} alt={card.title} loading="lazy" />
                <div className="explore__card-overlay" />
                <div className="explore__card-icon">
                  <Icon name={card.icon} size={28} />
                </div>
              </div>
              <div className="explore__card-body">
                <div className="explore__card-label">{card.title}</div>
                <h3 className="explore__card-subtitle">{card.subtitle}</h3>
                <p className="explore__card-desc">{card.description}</p>
                <button className="explore__card-btn">
                  Explore
                  <Icon name="arrowRight" size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* ============================== */}
        {/* 2. Featured tracks from API    */}
        {/*    This is where API data      */}
        {/*    actually gets rendered      */}
        {/* ============================== */}
        <div className="explore__featured">
          <div className="explore__featured-head">
            <div>
              <h3 className="explore__featured-title">Featured Tracks</h3>
              <p className="explore__featured-subtitle">
                Fresh from the API — click to play
              </p>
            </div>
            <button
              className="explore__featured-link"
              onClick={() => onNavigate('music')}
            >
              View all <Icon name="arrowRight" size={14} />
            </button>
          </div>

          {/* ── Loading skeleton ── */}
          {loading && (
            <div className="explore__featured-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div className="featured-skeleton" key={i}>
                  <div className="featured-skeleton__img" />
                  <div className="featured-skeleton__line" />
                  <div className="featured-skeleton__line featured-skeleton__line--short" />
                </div>
              ))}
            </div>
          )}

          {/* ── Error state ── */}
          {!loading && error && (
            <div className="explore__featured-error">
              <Icon name="music" size={32} />
              <p>Couldn't load featured tracks</p>
              <button onClick={() => window.location.reload()} className="explore__retry">
                Retry
              </button>
            </div>
          )}

          {/* ── API data rendered here ── */}
          {!loading && !error && featuredTracks.length > 0 && (
            <div className="explore__featured-grid">
              {featuredTracks.map((track) => (
                <article
                  key={track.id}
                  className="featured-track"
                  onClick={() => handleTrackPlay(track)}
                >
                  <div className="featured-track__image">
                    <img
                      src={track.thumbnail}
                      alt={track.title}
                      loading="lazy"
                      onError={(e) => {
                        e.target.src = 'https://picsum.photos/seed/fallback-track/400/400';
                      }}
                    />
                    <div className="featured-track__overlay" />
                    <button
                      className="featured-track__play"
                      aria-label={`Play ${track.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTrackPlay(track);
                      }}
                    >
                      <Icon name="play" size={18} />
                    </button>
                    <span className="featured-track__duration">
                      {formatDuration(track.duration)}
                    </span>
                  </div>
                  <div className="featured-track__body">
                    <h4 className="featured-track__title" title={track.title}>
                      {track.title}
                    </h4>
                    <p className="featured-track__artist" title={track.artist}>
                      {track.artist}
                    </p>
                    <p className="featured-track__album" title={track.album}>
                      {track.album}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* ── Empty state (API returned empty array) ── */}
          {!loading && !error && featuredTracks.length === 0 && (
            <div className="explore__featured-empty">
              <Icon name="music" size={32} />
              <p>No featured tracks available right now.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ExploreMore;