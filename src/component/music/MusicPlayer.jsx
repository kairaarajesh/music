import React from 'react';
import Icon from '../common/Icons';
import { formatDuration } from '../api/musicApi';
import './MusicPlayer.css';

const MusicPlayer = ({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  fxActive,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onVolumeUp,
  onVolumeDown,
  onToggleMute,
  onOpenPopup,
  onOpenFX,
}) => {
  if (!track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const displayVolume = isMuted ? 0 : volume;
  const volumeIcon = isMuted || volume === 0 ? 'volumeMute' : volume < 40 ? 'volumeLow' : 'volume';

  return (
    <>
      <div className="mp__hidden" id="yt-player-container" />

      <div className="mp">
        <div className="mp__left" onClick={onOpenPopup} style={{ cursor: 'pointer' }}>
          <div className="mp__cover">
            <img
              src={track.thumbnail}
              alt={track.title}
              onError={(e) => {
                e.target.src = 'https://picsum.photos/seed/mp-cover/80/80';
              }}
            />
            {isPlaying && (
              <div className="mp__cover-bars">
                <span /><span /><span /><span />
              </div>
            )}
          </div>
          <div className="mp__info">
            <div className="mp__title" title={track.title}>{track.title}</div>
            <div className="mp__artist" title={track.artist}>{track.artist}</div>
          </div>
          <div className="mp__expand-hint">
            <Icon name="arrowRight" size={14} />
          </div>
        </div>

        {/* ── CENTER: Controls + Progress ── */}
        <div className="mp__center">
          <div className="mp__controls">
            <button className="mp__btn" onClick={onPrev} aria-label="Previous" title="Previous">
              <Icon name="skipBack" size={20} />
            </button>

            <button
              className="mp__btn mp__btn--play"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              <Icon name={isPlaying ? 'pause' : 'play'} size={22} />
            </button>

            <button className="mp__btn" onClick={onNext} aria-label="Next" title="Next">
              <Icon name="skipForward" size={20} />
            </button>
          </div>

          <div className="mp__progress-row">
            <span className="mp__time">{formatDuration(currentTime)}</span>
            <div className="mp__progress" onClick={onSeek}>
              <div className="mp__progress-fill" style={{ width: `${progress}%` }}>
                <div className="mp__progress-handle" />
              </div>
            </div>
            <span className="mp__time">{formatDuration(duration)}</span>
          </div>
        </div>

        {/* ── RIGHT: FX + Volume ── */}
        <div className="mp__right">
          <button
            className={`mp__btn mp__btn--vol mp__fx-btn ${fxActive ? 'is-active' : ''}`}
            onClick={onOpenFX}
            aria-label="Audio FX"
            title="Equalizer & 3D/4D FX"
          >
            FX
          </button>
          <button className="mp__btn mp__btn--vol" onClick={onVolumeDown} aria-label="Volume down">
            <Icon name="volumeLow" size={18} />
          </button>
          <div className="mp__volume" onClick={onVolumeChange}>
            <div className="mp__volume-fill" style={{ width: `${displayVolume}%` }}>
              <div className="mp__volume-handle" />
            </div>
          </div>
          <button className="mp__btn mp__btn--vol" onClick={onVolumeUp} aria-label="Volume up">
            <Icon name="volume" size={18} />
          </button>
          <button className="mp__btn mp__btn--vol" onClick={onToggleMute} aria-label="Mute">
            <Icon name={volumeIcon} size={20} />
          </button>
        </div>
      </div>
    </>
  );
};

export default MusicPlayer;