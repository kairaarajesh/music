import React, { useState, useEffect, useRef, useCallback } from 'react';
import Icon from '../common/Icons';
import MusicPlayer from '../music/MusicPlayer';
import SongPopup from '../music/SongPopup';
import AudioFX from '../music/AudioFX';
import { allMusic, getMusic, extractVideoId, formatDuration } from '../api/musicApi';
import { jamendoMusic } from '../api/jamendoApi';
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import './Music.css';

const GENRES = ['All', 'Indie', 'Pop', 'Hip-Hop', 'Electronic', 'Ambient', 'Rock', 'R&B'];
const TOP_COUNT = 5;
const FX_TRACKS_FIRST = true; // true = tracks with FX are shown first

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

const AUDIO_FILE = /\.(mp3|m4a|aac|ogg|oga|wav|flac|opus)(\?.*)?$/i;

// Finds a direct audio link in a track, whatever the field is called
const getAudioUrl = (track) => {
  if (!track) return null;
  const candidates = [
    track.audioUrl, track.audio_url, track.streamUrl, track.stream_url,
    track.preview_url, track.previewUrl, track.audio, track.mp3, track.file,
    track.fileUrl, track.file_url,
  ];
  const found = candidates.find((u) => typeof u === 'string' && u.startsWith('http'));
  if (found) return found;
  // Last chance: the main url is itself an audio file
  if (typeof track.url === 'string' && AUDIO_FILE.test(track.url)) return track.url;
  return null;
};

// Merge two lists, remove duplicates
const mergeTracks = (own, jam) => {
  const list = FX_TRACKS_FIRST ? [...jam, ...own] : [...own, ...jam];
  const seen = new Set();
  const result = list.filter((t) => {
    const key = String(t.id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!FX_TRACKS_FIRST) return result;
  // keep own tracks that have audio files at the front too
  return result.sort((a, b) => Number(!!getAudioUrl(b)) - Number(!!getAudioUrl(a)));
};

const settled = (r) => (r.status === 'fulfilled' ? extractArray(r.value) : []);

const Music = () => {
  const [allTracks, setAllTracks] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeGenre, setActiveGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [playingTrack, setPlayingTrack] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [fxOpen, setFxOpen] = useState(false);

  const searchTimerRef = useRef(null);
  const queueRef = useRef([]);
  const nextRef = useRef(null);

  const handleSongEnded = useCallback(() => {
    if (nextRef.current) nextRef.current();
  }, []);

  const ytPlayer = useYouTubePlayer({ onEnded: handleSongEnded });
  const engine = useAudioEngine({ onEnded: handleSongEnded });

  /* ───────── Load music from BOTH sources ───────── */
  useEffect(() => {
    let cancelled = false;
    const fetchMusic = async () => {
      setLoading(true);
      setError(null);
      const [own, jam] = await Promise.allSettled([
        allMusic.getAll(1, 40),
        jamendoMusic.getAll(25),
      ]);
      if (cancelled) return;

      if (own.status === 'rejected') console.error('Own API failed:', own.reason);
      if (jam.status === 'rejected') console.error('Jamendo failed:', jam.reason);

      if (own.status === 'rejected' && jam.status === 'rejected') {
        setError(own.reason?.message || 'Could not load music.');
      } else {
        setAllTracks(mergeTracks(settled(own), settled(jam)));
      }
      setLoading(false);
    };
    fetchMusic();
    return () => { cancelled = true; };
  }, []);

  /* ───────── Debounced search in BOTH sources ───────── */
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setSearchLoading(false);
      return undefined;
    }
    setSearchLoading(true);
    searchTimerRef.current = setTimeout(async () => {
      const [own, jam] = await Promise.allSettled([
        getMusic.search(searchQuery, 40),
        jamendoMusic.search(searchQuery, 25),
      ]);
      setSearchResults(mergeTracks(settled(own), settled(jam)));
      setSearchLoading(false);
    }, 500);
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [searchQuery]);

  const displayTracks = searchResults !== null ? searchResults : allTracks;
  const topSongs = displayTracks.slice(0, TOP_COUNT);
  const remainingSongs = displayTracks.slice(TOP_COUNT);

  const isEngineTrack = !!getAudioUrl(playingTrack);
  const player = isEngineTrack ? engine : ytPlayer;

  /* ───────── Play the selected track ───────── */
  useEffect(() => {
    if (!playingTrack) return;
    const audioUrl = getAudioUrl(playingTrack);

    if (audioUrl) {
      if (ytPlayer.isPlaying) ytPlayer.togglePlay(); // stop YouTube
      engine.load(audioUrl);                          // play with FX
    } else {
      engine.pause();
      const videoId = extractVideoId(playingTrack.url);
      if (videoId) ytPlayer.loadVideo(videoId);
    }

    // count the play only for tracks from your own backend
    if (!String(playingTrack.id).startsWith('jamendo-')) {
      try {
        const p = allMusic.trackPlay(playingTrack.id);
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingTrack]);

  /* ───────── Controls ───────── */
  const selectTrack = (track) => {
    queueRef.current = displayTracks;
    setPlayingTrack(track);
    setPopupOpen(true);
  };

  const handlePlayTrack = (track) => {
    if (playingTrack && playingTrack.id === track.id) player.togglePlay();
    else selectTrack(track);
  };

  const stepTrack = (direction) => {
    const list = queueRef.current;
    if (!list || list.length === 0) return;
    const idx = list.findIndex((t) => playingTrack && t.id === playingTrack.id);
    let next = idx + direction;
    if (next >= list.length) next = 0;
    if (next < 0) next = list.length - 1;
    setPlayingTrack(list[next]);
  };

  const handleNext = () => stepTrack(1);
  const handlePrev = () => stepTrack(-1);
  nextRef.current = handleNext;

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    player.seekTo(((e.clientX - rect.left) / rect.width) * player.duration);
  };

  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    player.setVolume(Math.round(((e.clientX - rect.left) / rect.width) * 100));
  };

  const playerProps = {
    track: playingTrack,
    isPlaying: player.isPlaying,
    currentTime: player.currentTime,
    duration: player.duration,
    volume: player.volume,
    isMuted: player.isMuted,
    onTogglePlay: player.togglePlay,
    onNext: handleNext,
    onPrev: handlePrev,
    onSeek: handleSeek,
    onVolumeChange: handleVolumeChange,
    onVolumeUp: player.volumeUp,
    onVolumeDown: player.volumeDown,
    onToggleMute: player.toggleMute,
  };

  /* ───────── Loading / error ───────── */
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

  /* ───────── Page ───────── */
  return (
    <>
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
                  const isCurrent = playingTrack && playingTrack.id === track.id;
                  const isPlayingThis = isCurrent && player.isPlaying;
                  return (
                    <div
                      key={track.id || idx}
                      className={`music-top__row ${isCurrent ? 'is-current' : ''}`}
                      onClick={() => handlePlayTrack(track)}
                    >
                      <div className="music-top__num">
                        {isPlayingThis ? (
                          <div className="music-top__bars"><span /><span /><span /></div>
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
                          onError={(e) => { e.target.src = 'https://picsum.photos/seed/top-fallback/80/80'; }}
                        />
                        <div className={`music-top__play-overlay ${isCurrent ? 'is-visible' : ''}`}>
                          <Icon name={isPlayingThis ? 'pause' : 'play'} size={14} />
                        </div>
                      </div>

                      <div className="music-top__info">
                        <span className={`music-top__track-title ${isCurrent ? 'is-active' : ''}`}>
                          {track.title}
                          {getAudioUrl(track) && <span className="fx-badge">FX</span>}
                        </span>
                        <span className="music-top__track-artist">{track.artist}</span>
                      </div>

                      <span className="music-top__album">{track.album}</span>
                      <span className="music-top__duration">{formatDuration(track.duration)}</span>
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
                    <span className="music-show-more__count">+{remainingSongs.length} more songs</span>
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
                        const isCurrent = playingTrack && playingTrack.id === track.id;
                        const isPlayingThis = isCurrent && player.isPlaying;
                        return (
                          <article
                            key={track.id || `remaining-${i}`}
                            className={`music-card ${isCurrent ? 'is-playing' : ''}`}
                            onClick={() => handlePlayTrack(track)}
                          >
                            <div className="music-card__image">
                              <img
                                src={track.thumbnail}
                                alt={track.title}
                                loading="lazy"
                                onError={(e) => { e.target.src = 'https://picsum.photos/seed/grid-fallback/400/400'; }}
                              />
                              <div className="music-card__overlay" />
                              <button
                                className="music-card__play"
                                onClick={(e) => { e.stopPropagation(); handlePlayTrack(track); }}
                              >
                                <Icon name={isPlayingThis ? 'pause' : 'play'} size={18} />
                              </button>
                              <span className="music-card__duration">{formatDuration(track.duration)}</span>
                              {isCurrent && (
                                <div className="music-card__playing-badge">
                                  <Icon name="music" size={12} />
                                  {isPlayingThis ? 'Playing' : 'Paused'}
                                </div>
                              )}
                            </div>
                            <div className="music-card__body">
                              <h3 className="music-card__title">
                                {track.title}
                                {getAudioUrl(track) && <span className="fx-badge">FX</span>}
                              </h3>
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

      {playingTrack && (
        <MusicPlayer
          {...playerProps}
          fxActive={isEngineTrack && engine.fx.enabled}
          onOpenPopup={() => setPopupOpen(true)}
          onOpenFX={() => setFxOpen(true)}
        />
      )}

      {playingTrack && (
        <SongPopup {...playerProps} isOpen={popupOpen} onClose={() => setPopupOpen(false)} />
      )}

      <AudioFX
        isOpen={fxOpen}
        onClose={() => setFxOpen(false)}
        fxAvailable={isEngineTrack}
        fx={engine.fx}
        setFx={engine.setFx}
        setEqBand={engine.setEqBand}
        applyPreset={engine.applyPreset}
        resetFx={engine.resetFx}
      />
    </>
  );
};

export default Music;