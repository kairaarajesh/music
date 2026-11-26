import React from 'react';
import Icon from '../common/Icons';
import { formatDuration } from '../api/musicApi';
import './SongPopup.css';

const SongPopup = ({
  track,
  isOpen,
  onClose,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onVolumeUp,
  onVolumeDown,
  onToggleMute,
}) => {
  if (!track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const displayVolume = isMuted ? 0 : volume;
  const volumeIcon = isMuted || volume === 0 ? 'volumeMute' : volume < 40 ? 'volumeLow' : 'volume';

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`song-popup__backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
      />

      {/* Popup panel */}
      <div className={`song-popup ${isOpen ? 'is-open' : ''}`}>

        {/* Blurred background from album art */}
        <div className="song-popup__bg">
          <img src={track.thumbnail} alt="" />
          <div className="song-popup__bg-overlay" />
        </div>

        <div className="song-popup__content">

          {/* ── Top bar: close button ── */}
          <div className="song-popup__top">
            <button
              className="song-popup__close"
              onClick={onClose}
              aria-label="Close"
            >
              <Icon name="close" size={24} />
            </button>
            <div className="song-popup__top-label">
              <span className="song-popup__now-playing-text">Now Playing</span>
            </div>
            <div className="song-popup__top-spacer" />
          </div>

          {/* ── Album artwork ── */}
          <div className="song-popup__artwork-wrap">
            <div className={`song-popup__artwork ${isPlaying ? 'is-spinning' : ''}`}>
              <img
                src={track.thumbnail}
                alt={track.title}
                onError={(e) => {
                  e.target.src = 'https://picsum.photos/seed/popup-artwork/500/500';
                }}
              />
            </div>
            {/* Glow ring behind artwork */}
            <div className="song-popup__artwork-glow" />
          </div>

          {/* ── Track info ── */}
          <div className="song-popup__info">
            <h2 className="song-popup__title" title={track.title}>
              {track.title}
            </h2>
            <p className="song-popup__artist" title={track.artist}>
              {track.artist}
            </p>
            {track.album && (
              <p className="song-popup__album" title={track.album}>
                {track.album}
              </p>
            )}
          </div>

          {/* ── Progress bar ── */}
          <div className="song-popup__progress-section">
            <div className="song-popup__progress" onClick={onSeek}>
              <div
                className="song-popup__progress-fill"
                style={{ width: `${progress}%` }}
              >
                <div className="song-popup__progress-handle" />
              </div>
            </div>
            <div className="song-popup__times">
              <span className="song-popup__time">{formatDuration(currentTime)}</span>
              <span className="song-popup__time">{formatDuration(duration)}</span>
            </div>
          </div>

          {/* ── Main controls ── */}
          <div className="song-popup__controls">
            <button
              className="song-popup__ctrl song-popup__ctrl--secondary"
              onClick={onPrev}
              aria-label="Previous"
            >
              <Icon name="skipBack" size={28} />
            </button>

            <button
              className="song-popup__ctrl song-popup__ctrl--play"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              <Icon name={isPlaying ? 'pause' : 'play'} size={32} />
            </button>

            <button
              className="song-popup__ctrl song-popup__ctrl--secondary"
              onClick={onNext}
              aria-label="Next"
            >
              <Icon name="skipForward" size={28} />
            </button>
          </div>

          {/* ── Volume controls ── */}
          <div className="song-popup__volume-section">
            <button
              className="song-popup__vol-btn"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              <Icon name={volumeIcon} size={22} />
            </button>

            <button
              className="song-popup__vol-btn song-popup__vol-btn--down"
              onClick={onVolumeDown}
              aria-label="Volume down"
            >
              <Icon name="volumeLow" size={20} />
            </button>

            <div className="song-popup__volume" onClick={onVolumeChange}>
              <div
                className="song-popup__volume-fill"
                style={{ width: `${displayVolume}%` }}
              >
                <div className="song-popup__volume-handle" />
              </div>
            </div>

            <button
              className="song-popup__vol-btn song-popup__vol-btn--up"
              onClick={onVolumeUp}
              aria-label="Volume up"
            >
              <Icon name="volume" size={20} />
            </button>
          </div>

          {/* ── Bottom action bar ── */}
          <div className="song-popup__actions">
            <button className="song-popup__action">
              <Icon name="heart" size={20} />
              <span>Like</span>
            </button>
            <button className="song-popup__action">
              <Icon name="shuffle" size={20} />
              <span>Shuffle</span>
            </button>
            <button className="song-popup__action">
              <Icon name="repeat" size={20} />
              <span>Repeat</span>
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default SongPopup;