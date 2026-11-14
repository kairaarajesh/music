import React, { useState, useEffect, useMemo } from 'react';
import Icon from '../common/Icons';
import { musicApi } from '../api/musicApi';
import './Music.css';

// Helper: convert seconds → "m:ss"
const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

// Genres for the filter chips
const GENRES = ['All', 'Indie', 'Pop', 'Hip-Hop', 'Electronic', 'Ambient', 'Rock', 'R&B'];

const Music = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeGenre, setActiveGenre] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [view, setView] = useState('grid'); // 'grid' | 'list'

  // Fetch all music on mount
  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await musicApi.getAll(1, 50);
        // API response shape: { data: [ { id, title, artist, album, duration, thumbnail, url }, ... ] }
        setTracks(res?.data || []);
      } catch (err) {
        console.error('Failed to load music:', err);
        setError(err?.message || 'Could not load music. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  // Filter tracks by local search input
  const filteredTracks = useMemo(() => {
    if (!localSearch.trim()) return tracks;
    const q = localSearch.toLowerCase();
    return tracks.filter(
      (t) =>
        t.title?.toLowerCase().includes(q) ||
        t.artist?.toLowerCase().includes(q) ||
        t.album?.toLowerCase().includes(q)
    );
  }, [tracks, localSearch]);

  // Handle play click — open YouTube Music URL in new tab
  const handlePlay = (track) => {
    setPlayingId(track.id);
    // Fire analytics
    musicApi.trackPlay(track.id).catch(() => {});
    // Open the track URL
    if (track.url) {
      window.open(track.url, '_blank', 'noopener,noreferrer');
    }
    // Reset playing state after animation
    setTimeout(() => setPlayingId(null), 2000);
  };

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="music-page">
        <div className="music-page__header">
          <div className="music-page__eyebrow">Music</div>
          <h1 className="music-page__title">Feel the <span className="gradient-text">Beat.</span></h1>
          <p className="music-page__subtitle">Loading the freshest tracks for you…</p>
        </div>
        <div className="music-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div className="music-card music-card--skeleton" key={i}>
              <div className="skeleton skeleton--img" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---- Error state ----
  if (error) {
    return (
      <div className="music-page">
        <div className="music-page__header">
          <div className="music-page__eyebrow">Music</div>
          <h1 className="music-page__title">Feel the <span className="gradient-text">Beat.</span></h1>
        </div>
        <div className="music-error">
          <Icon name="music" size={48} />
          <h3>Couldn't load music</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="music-page">
      {/* ===== Page header ===== */}
      <div className="music-page__header">
        <div className="music-page__eyebrow">Music</div>
        <h1 className="music-page__title">
          Feel the <span className="gradient-text">Beat.</span>
        </h1>
        <p className="music-page__subtitle">
          Stream millions of tracks — discover new releases, charts, and hidden gems.
        </p>
      </div>

      {/* ===== Toolbar: genre chips + search + view toggle ===== */}
      <div className="music-toolbar">
        <div className="music-chips">
          {GENRES.map((g) => (
            <button
              key={g}
              className={`music-chip ${activeGenre === g ? 'is-active' : ''}`}
              onClick={() => setActiveGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="music-toolbar__right">
          <div className="music-toolbar__search">
            <Icon name="search" size={16} />
            <input
              type="text"
              placeholder="Filter tracks…"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>
          <div className="music-toolbar__views">
            <button
              className={`music-view-btn ${view === 'grid' ? 'is-active' : ''}`}
              onClick={() => setView('grid')}
              aria-label="Grid view"
            >
              <Icon name="home" size={16} />
            </button>
            <button
              className={`music-view-btn ${view === 'list' ? 'is-active' : ''}`}
              onClick={() => setView('list')}
              aria-label="List view"
            >
              <Icon name="newspaper" size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ===== Results count ===== */}
      <div className="music-results-bar">
        <span className="music-results-count">
          {filteredTracks.length} {filteredTracks.length === 1 ? 'track' : 'tracks'}
          {localSearch && ` for "${localSearch}"`}
        </span>
      </div>

      {/* ===== Empty state ===== */}
      {filteredTracks.length === 0 ? (
        <div className="music-empty">
          <Icon name="search" size={48} />
          <h3>No tracks found</h3>
          <p>Try a different search term or genre.</p>
        </div>
      ) : view === 'grid' ? (
        /* ===== Grid view ===== */
        <div className="music-grid">
          {filteredTracks.map((track) => (
            <article
              key={track.id}
              className={`music-card ${playingId === track.id ? 'is-playing' : ''}`}
              onClick={() => handlePlay(track)}
            >
              <div className="music-card__image">
                <img
                  src={track.thumbnail}
                  alt={track.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = 'https://picsum.photos/seed/fallback-music/400/400';
                  }}
                />
                <div className="music-card__overlay" />
                <button
                  className="music-card__play"
                  aria-label={`Play ${track.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlay(track);
                  }}
                >
                  <Icon name="play" size={18} />
                </button>
                <span className="music-card__duration">
                  {formatDuration(track.duration)}
                </span>
              </div>
              <div className="music-card__body">
                <h3 className="music-card__title" title={track.title}>
                  {track.title}
                </h3>
                <p className="music-card__artist" title={track.artist}>
                  {track.artist}
                </p>
                <p className="music-card__album" title={track.album}>
                  {track.album}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* ===== List view ===== */
        <div className="music-list">
          <div className="music-list__head">
            <span className="music-list__col music-list__col--num">#</span>
            <span className="music-list__col music-list__col--title">Title</span>
            <span className="music-list__col music-list__col--album">Album</span>
            <span className="music-list__col music-list__col--duration">
              <Icon name="search" size={14} />
            </span>
          </div>
          {filteredTracks.map((track, idx) => (
            <div
              key={track.id}
              className={`music-list__row ${playingId === track.id ? 'is-playing' : ''}`}
              onClick={() => handlePlay(track)}
            >
              <span className="music-list__col music-list__col--num">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="music-list__col music-list__col--title">
                <div className="music-list__thumb">
                  <img
                    src={track.thumbnail}
                    alt={track.title}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/seed/fallback-list/80/80';
                    }}
                  />
                  <button className="music-list__play" aria-label="Play">
                    <Icon name="play" size={14} />
                  </button>
                </div>
                <div className="music-list__info">
                  <span className="music-list__track-title" title={track.title}>
                    {track.title}
                  </span>
                  <span className="music-list__track-artist">{track.artist}</span>
                </div>
              </div>
              <span className="music-list__col music-list__col--album" title={track.album}>
                {track.album}
              </span>
              <span className="music-list__col music-list__col--duration">
                {formatDuration(track.duration)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Music;