import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Icon from '../common/Icons';
import MusicPlayer from '../music/MusicPlayer';
import SongPopup from '../music/SongPopup';
import { allMusic, getMusic, extractVideoId, formatDuration } from '../api/musicApi';
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer';
import './Music.css';

const GENRES = ['All', 'Indie', 'Pop', 'Hip-Hop', 'Electronic', 'Ambient', 'Rock', 'R&B'];
const TOP_COUNT = 5;

const extractArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (res.data && Array.isArray(res.data)) return res.data;
  if (res.data && res.data.data && Array.isArray(res.data.data)) return res.data.data;
  if (res.data && res.data.tracks && Array.isArray(res.data.tracks)) return res.data.tracks;
  if (res.tracks && Array.isArray(res.tracks)) return res.tracks;
  if (res.results && Array.isArray(res.results)) return res.results;
  return [];
};

const Music = () => {
  const [allTracks, setAllTracks] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeGenre, setActiveGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [popupOpen, setPopupOpen] = useState(false);

  const searchTimerRef = useRef(null);
  const displayTracksRef = useRef([]);

  const handleSongEnded = useCallback(() => {
    const list = displayTracksRef.current;
    if (!list || list.length === 0) return;
    setCurrentIndex((prev) => {
      const nextIdx = prev + 1;
      return nextIdx < list.length ? nextIdx : 0;
    });
  }, []);

  // NOTE: No containerRef anymore — hook handles it internally
  const player = useYouTubePlayer({ onEnded: handleSongEnded });

  // Fetch all music
  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await allMusic.getAll(1, 50);
        const tracks = extractArray(res);
        setAllTracks(tracks);
      } catch (err) {
        console.error('Failed to load music:', err);
        setError(err?.message || 'Could not load music.');
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef);
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    searchTimerRef.current = setTimeout(async () => {
      try {
        const res = await getMusic.search(searchQuery, 50);
        const tracks = extractArray(res);
        setSearchResults(tracks);
      } catch (err) {
        console.error('Search failed:', err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 500);
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [searchQuery]);

  const sourceTracks = searchResults !== null ? searchResults : allTracks;
  const genreFiltered = useMemo(() => {
    if (!Array.isArray(sourceTracks)) return [];
    return sourceTracks;
  }, [sourceTracks]);
  const displayTracks = Array.isArray(genreFiltered) ? genreFiltered : [];

  useEffect(() => {
    displayTracksRef.current = displayTracks;
  }, [displayTracks]);

  const topSongs = displayTracks.slice(0, TOP_COUNT);
  const remainingSongs = displayTracks.slice(TOP_COUNT);

  // Load video when currentIndex changes
  useEffect(() => {
    if (currentIndex < 0 || !displayTracks[currentIndex]) return;
    const track = displayTracks[currentIndex];
    const videoId = extractVideoId(track.url);
    if (!videoId) return;
    player.loadVideo(videoId);
    allMusic.trackPlay(track.id).catch(() => {});
  }, [currentIndex]);

  // Click a song
  const handlePlayTrack = (index) => {
    if (currentIndex === index) {
      player.togglePlay();
    } else {
      setCurrentIndex(index);
      setPopupOpen(true);
    }
  };

  const handleNext = () => {
    if (displayTracks.length === 0) return;
    setCurrentIndex((prev) => {
      if (prev < 0) return 0;
      const next = prev + 1;
      return next < displayTracks.length ? next : 0;
    });
  };

  const handlePrev = () => {
    if (displayTracks.length === 0) return;
    setCurrentIndex((prev) => {
      if (prev < 0) return 0;
      const prevIdx = prev - 1;
      return prevIdx >= 0 ? prevIdx : displayTracks.length - 1;
    });
  };

  const handleSeek = (e) => {
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    player.seekTo(pct * player.duration);
  };

  const handleVolumeChange = (e) => {
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    player.setVolume(Math.round(pct * 100));
  };

  const currentTrack = currentIndex >= 0 ? displayTracks[currentIndex] : null;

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
    <>
      {/* ═══════════════════════════════════════════════════
          NOTE: NO <div ref={player.containerRef} /> here!
          The YouTube container is created by the hook
          OUTSIDE React's DOM tree. This prevents the
          "removeChild" error when navigating between pages.
      ═══════════════════════════════════════════════════ */}

      <div className="music-page">
        <div className="music-page__header">
          <div className="music-page__eyebrow">Music</div>
          <h1 className="music-page__title">
            Feel the <span className="gradient-text">Beat.</span>
          </h1>
          <p className="music-page__subtitle">
            Stream millions of tracks — discover new releases, charts, and hidden gems.
          </p>
        </div>

        <div className="music-search-bar">
          <Icon name="search" size={20} />
          <input
            type="text"
            placeholder="Search songs, artists, albums…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="music-search-bar__input"
          />
          {searchLoading && <span className="music-search-bar__loading">Searching…</span>}
          {searchQuery && !searchLoading && (
            <button className="music-search-bar__clear" onClick={() => setSearchQuery('')}>
              <Icon name="close" size={18} />
            </button>
          )}
        </div>

        {searchResults === null && (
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
        )}

        <div className="music-results-bar">
          <span className="music-results-count">
            {searchResults !== null
              ? `${displayTracks.length} results for "${searchQuery}"`
              : `${displayTracks.length} tracks available`}
          </span>
        </div>

        {displayTracks.length === 0 ? (
          <div className="music-empty">
            <Icon name="search" size={48} />
            <h3>No tracks found</h3>
            <p>Try a different search term.</p>
          </div>
        ) : (
          <>
            {/* TOP 5 SONGS */}
            <section className="music-top">
              <div className="music-top__head">
                <h2 className="music-top__title">
                  {searchResults !== null ? 'Search Results' : 'Top Songs'}
                </h2>
                <span className="music-top__badge">{topSongs.length} tracks</span>
              </div>

              <div className="music-top__list">
                {topSongs.map((track, idx) => {
                  const isCurrent = currentIndex === idx;
                  const isPlayingThis = isCurrent && player.isPlaying;
                  return (
                    <div
                      key={track.id || idx}
                      className={`music-top__row ${isCurrent ? 'is-current' : ''}`}
                      onClick={() => handlePlayTrack(idx)}
                    >
                      <div className="music-top__num">
                        {isPlayingThis ? (
                          <div className="music-top__bars">
                            <span /><span /><span />
                          </div>
                        ) : isCurrent ? (
                          <Icon name="pause" size={14} />
                        ) : (
                          <span>{String(idx + 1).padStart(2, '0')}</span>
                        )}
                      </div>

                      <div className="music-top__thumb">
                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          loading="lazy"
                          onError={(e) => {
                            e.target.src = 'https://picsum.photos/seed/top-fallback/80/80';
                          }}
                        />
                        <div className={`music-top__play-overlay ${isCurrent ? 'is-visible' : ''}`}>
                          <Icon name={isPlayingThis ? 'pause' : 'play'} size={14} />
                        </div>
                      </div>

                      <div className="music-top__info">
                        <span className={`music-top__track-title ${isCurrent ? 'is-active' : ''}`}>
                          {track.title}
                        </span>
                        <span className="music-top__track-artist">{track.artist}</span>
                      </div>

                      <span className="music-top__album">{track.album}</span>
                      <span className="music-top__duration">
                        {formatDuration(track.duration)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SHOW MORE */}
            {remainingSongs.length > 0 && (
              <section className="music-all">
                {!showAll ? (
                  <button className="music-show-more" onClick={() => setShowAll(true)}>
                    <span>Show More</span>
                    <span className="music-show-more__count">
                      +{remainingSongs.length} more songs
                    </span>
                    <Icon name="arrowRight" size={18} />
                  </button>
                ) : (
                  <>
                    <div className="music-all__head">
                      <h2 className="music-all__title">All Songs</h2>
                      <button className="music-all__collapse" onClick={() => setShowAll(false)}>
                        <Icon name="close" size={16} />
                        Show Less
                      </button>
                    </div>

                    <div className="music-grid">
                      {remainingSongs.map((track, i) => {
                        const idx = TOP_COUNT + i;
                        const isCurrent = currentIndex === idx;
                        const isPlayingThis = isCurrent && player.isPlaying;
                        return (
                          <article
                            key={track.id || `remaining-${i}`}
                            className={`music-card ${isCurrent ? 'is-playing' : ''}`}
                            onClick={() => handlePlayTrack(idx)}
                          >
                            <div className="music-card__image">
                              <img
                                src={track.thumbnail}
                                alt={track.title}
                                loading="lazy"
                                onError={(e) => {
                                  e.target.src = 'https://picsum.photos/seed/grid-fallback/400/400';
                                }}
                              />
                              <div className="music-card__overlay" />
                              <button
                                className="music-card__play"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePlayTrack(idx);
                                }}
                              >
                                <Icon name={isPlayingThis ? 'pause' : 'play'} size={18} />
                              </button>
                              <span className="music-card__duration">
                                {formatDuration(track.duration)}
                              </span>
                              {isCurrent && (
                                <div className="music-card__playing-badge">
                                  <Icon name="music" size={12} />
                                  {isPlayingThis ? 'Playing' : 'Paused'}
                                </div>
                              )}
                            </div>
                            <div className="music-card__body">
                              <h3 className="music-card__title">{track.title}</h3>
                              <p className="music-card__artist">{track.artist}</p>
                              <p className="music-card__album">{track.album}</p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {/* Player + Popup (only show when a track is selected) */}
      {currentTrack && (
        <MusicPlayer
          track={currentTrack}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          volume={player.volume}
          isMuted={player.isMuted}
          onTogglePlay={player.togglePlay}
          onNext={handleNext}
          onPrev={handlePrev}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onVolumeUp={player.volumeUp}
          onVolumeDown={player.volumeDown}
          onToggleMute={player.toggleMute}
          onOpenPopup={() => setPopupOpen(true)}
        />
      )}

      {currentTrack && (
        <SongPopup
          track={currentTrack}
          isOpen={popupOpen}
          onClose={() => setPopupOpen(false)}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          volume={player.volume}
          isMuted={player.isMuted}
          onTogglePlay={player.togglePlay}
          onNext={handleNext}
          onPrev={handlePrev}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onVolumeUp={player.volumeUp}
          onVolumeDown={player.volumeDown}
          onToggleMute={player.toggleMute}
        />
      )}
    </>
  );
};

export default Music;