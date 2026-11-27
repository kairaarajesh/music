import React from 'react';
import { EQ_LABELS, EQ_PRESETS } from '../../hooks/useAudioEngine';
import './AudioFX.css';

const Slider = ({ label, value, min, max, step = 0.1, onChange, unit = '' }) => (
  <label className="fx-slider">
    <span className="fx-slider__label">
      {label}
      <b>{Number(value).toFixed(step < 1 ? 1 : 0)}{unit}</b>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </label>
);

const AudioFX = ({
  isOpen,
  onClose,
  fx,
  setFx,
  setEqBand,
  applyPreset,
  resetFx,
  fxAvailable,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fx-backdrop" onClick={onClose}>
      <div className="fx-panel" onClick={(e) => e.stopPropagation()}>
        <div className="fx-panel__head">
          <div>
            <h2>Audio FX</h2>
            <p>Equalizer · 3D / 4D Surround · Bass · Reverb</p>
          </div>
          <div className="fx-panel__head-actions">
            <button
              className={`fx-toggle ${fx.enabled ? 'is-on' : ''}`}
              onClick={() => setFx({ enabled: !fx.enabled })}
            >
              {fx.enabled ? 'ON' : 'OFF'}
            </button>
            <button className="fx-close" onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>

        {!fxAvailable && (
          <div className="fx-warning">
            This track plays through YouTube, so audio effects can't be applied to it.
            Effects work on tracks with a direct audio URL (audioUrl / streamUrl).
          </div>
        )}

        <div className={`fx-body ${!fx.enabled ? 'is-disabled' : ''}`}>
          {/* Presets */}
          <section>
            <h3>Presets</h3>
            <div className="fx-presets">
              {Object.keys(EQ_PRESETS).map((name) => (
                <button key={name} className="fx-chip" onClick={() => applyPreset(name)}>
                  {name}
                </button>
              ))}
            </div>
          </section>

          {/* Equalizer */}
          <section>
            <h3>Equalizer</h3>
            <div className="fx-eq">
              {fx.eq.map((val, i) => (
                <div className="fx-eq__band" key={EQ_LABELS[i]}>
                  <span className="fx-eq__db">{val > 0 ? `+${val}` : val}</span>
                  <input
                    type="range"
                    className="fx-eq__range"
                    min={-12}
                    max={12}
                    step={1}
                    value={val}
                    onChange={(e) => setEqBand(i, parseInt(e.target.value, 10))}
                  />
                  <span className="fx-eq__hz">{EQ_LABELS[i]}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Spatial */}
          <section>
            <h3>3D / 4D Surround <small>(best with headphones)</small></h3>
            <div className="fx-modes">
              {['off', '3d', '4d'].map((m) => (
                <button
                  key={m}
                  className={`fx-mode ${fx.spatial === m ? 'is-active' : ''}`}
                  onClick={() => setFx({ spatial: m })}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
            {fx.spatial !== 'off' && (
              <div className="fx-grid">
                <Slider label="Rotation speed" value={fx.speed} min={0.1} max={3} step={0.1} onChange={(v) => setFx({ speed: v })} />
                <Slider label="Distance" value={fx.radius} min={1} max={8} step={0.5} onChange={(v) => setFx({ radius: v })} />
              </div>
            )}
          </section>

          {/* Enhancers */}
          <section>
            <h3>Enhancers</h3>
            <div className="fx-grid">
              <Slider label="Pre-amp" value={fx.preamp} min={-12} max={12} step={1} unit=" dB" onChange={(v) => setFx({ preamp: v })} />
              <Slider label="Bass boost" value={fx.bass} min={0} max={12} step={1} unit=" dB" onChange={(v) => setFx({ bass: v })} />
              <Slider label="Treble" value={fx.treble} min={-6} max={12} step={1} unit=" dB" onChange={(v) => setFx({ treble: v })} />
              <Slider label="Stereo width" value={fx.width} min={0} max={1} step={0.05} onChange={(v) => setFx({ width: v })} />
              <Slider label="Reverb / Hall" value={fx.reverb} min={0} max={1} step={0.05} onChange={(v) => setFx({ reverb: v })} />
            </div>
            <label className="fx-check">
              <input
                type="checkbox"
                checked={fx.loudness}
                onChange={(e) => setFx({ loudness: e.target.checked })}
              />
              <span>Loudness / Limiter (louder & punchier, prevents clipping)</span>
            </label>
          </section>
        </div>

        <div className="fx-panel__foot">
          <button className="fx-reset" onClick={resetFx}>Reset all</button>
        </div>
      </div>
    </div>
  );
};

export default AudioFX;