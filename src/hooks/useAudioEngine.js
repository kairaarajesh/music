import { useRef, useState, useEffect, useCallback } from 'react';

export const EQ_BANDS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const EQ_LABELS = ['32', '64', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];

export const EQ_PRESETS = {
  Flat:       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost': [7, 6, 5, 3, 1, 0, 0, 0, 0, 0],
  Vocal:      [-2, -2, -1, 1, 3, 4, 3, 1, 0, -1],
  Rock:       [5, 4, 2, -1, -2, -1, 2, 4, 5, 5],
  Pop:        [-1, 1, 3, 4, 3, 0, -1, -1, 1, 2],
  Electronic: [6, 5, 2, 0, -2, 2, 1, 3, 5, 6],
  'Hip-Hop':  [6, 5, 3, 3, -1, -1, 1, -1, 2, 3],
  Cinema:     [4, 3, 1, 0, -1, 0, 2, 3, 4, 4],
  Classical:  [0, 0, 0, 0, 0, 0, -2, -2, -2, -4],
};

export const DEFAULT_FX = {
  enabled: true,
  preamp: 0,          // dB  (-12..12)
  eq: Array(10).fill(0), // dB per band (-12..12)
  bass: 0,            // dB  (0..12) extra low shelf
  treble: 0,          // dB  (-6..12) extra high shelf
  spatial: 'off',     // 'off' | '3d' | '4d'
  speed: 0.6,         // rad/sec orbit speed
  radius: 3,          // orbit radius
  width: 0,           // 0..1 stereo widener
  reverb: 0,          // 0..1 room / hall amount
  loudness: false,    // compressor + limiter (louder, punchier)
};

const NEUTRAL_FX = { ...DEFAULT_FX, eq: Array(10).fill(0) };
const STORAGE_KEY = 'music_fx_settings_v1';
const dbToGain = (db) => Math.pow(10, db / 20);

const loadSavedFx = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_FX, ...JSON.parse(raw) };
  } catch (_) {}
  return DEFAULT_FX;
};

// Generates a reverb impulse response (no external files needed)
const createImpulse = (ctx, seconds = 2.4, decay = 3) => {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
};

export const useAudioEngine = ({ onEnded } = {}) => {
  const graphRef = useRef(null);
  const onEndedRef = useRef(onEnded);
  const fxRef = useRef(loadSavedFx());
  const rafRef = useRef(null);

  const [graphReady, setGraphReady] = useState(false);
  const [fx, setFxState] = useState(fxRef.current);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(80);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => { onEndedRef.current = onEnded; }, [onEnded]);

  /* ───────── Apply FX settings to the audio nodes ───────── */
  const applyFx = useCallback(() => {
    const g = graphRef.current;
    if (!g) return;
    const { ctx } = g;
    const t = ctx.currentTime;
    const e = fxRef.current.enabled ? fxRef.current : NEUTRAL_FX;

    g.pre.gain.setTargetAtTime(dbToGain(e.preamp), t, 0.03);
    g.filters.forEach((f, i) => f.gain.setTargetAtTime(e.eq[i] || 0, t, 0.03));
    g.bass.gain.setTargetAtTime(e.bass, t, 0.03);
    g.treble.gain.setTargetAtTime(e.treble, t, 0.03);

    // Stereo widener (Haas effect, up to 25ms)
    g.haas.delayTime.setTargetAtTime(e.width * 0.025, t, 0.05);

    // Spatial on/off routing
    const spatialOn = e.spatial !== 'off';
    g.directGain.gain.setTargetAtTime(spatialOn ? 0 : 1, t, 0.08);
    g.spatialGain.gain.setTargetAtTime(spatialOn ? 1.5 : 0, t, 0.08);

    // Reverb
    g.dryGain.gain.setTargetAtTime(1 - e.reverb * 0.35, t, 0.05);
    g.wetGain.gain.setTargetAtTime(e.reverb * 0.8, t, 0.05);

    // Compressor / limiter
    if (e.loudness) {
      g.comp.threshold.setTargetAtTime(-24, t, 0.05);
      g.comp.knee.setTargetAtTime(20, t, 0.05);
      g.comp.ratio.setTargetAtTime(6, t, 0.05);
      g.makeup.gain.setTargetAtTime(dbToGain(4), t, 0.05);
    } else {
      g.comp.threshold.setTargetAtTime(0, t, 0.05);
      g.comp.knee.setTargetAtTime(0, t, 0.05);
      g.comp.ratio.setTargetAtTime(1, t, 0.05);
      g.makeup.gain.setTargetAtTime(1, t, 0.05);
    }
  }, []);

  /* ───────── Build the audio graph once ───────── */
  const ensureGraph = useCallback(() => {
    if (graphRef.current) return graphRef.current;

    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();

    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
    audio.volume = 0.8;

    const source = ctx.createMediaElementSource(audio);
    const pre = ctx.createGain();

    // 10-band EQ
    const filters = EQ_BANDS.map((freq, i) => {
      const f = ctx.createBiquadFilter();
      f.type = i === 0 ? 'lowshelf' : i === EQ_BANDS.length - 1 ? 'highshelf' : 'peaking';
      f.frequency.value = freq;
      f.Q.value = 1.1;
      f.gain.value = 0;
      return f;
    });

    // Extra bass / treble shelves
    const bass = ctx.createBiquadFilter();
    bass.type = 'lowshelf';
    bass.frequency.value = 100;
    const treble = ctx.createBiquadFilter();
    treble.type = 'highshelf';
    treble.frequency.value = 10000;

    // Stereo widener
    const splitter = ctx.createChannelSplitter(2);
    const merger = ctx.createChannelMerger(2);
    const haas = ctx.createDelay(0.05);
    haas.delayTime.value = 0;

    // 3D / 4D panner (HRTF = binaural headphone surround)
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.rolloffFactor = 0.25;
    panner.positionX.value = 0;
    panner.positionY.value = 0;
    panner.positionZ.value = -1;

    const directGain = ctx.createGain();
    const spatialGain = ctx.createGain();
    spatialGain.gain.value = 0;
    const bus = ctx.createGain();

    // Reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulse(ctx);
    const dryGain = ctx.createGain();
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0;
    const mix = ctx.createGain();

    // Compressor + master
    const comp = ctx.createDynamicsCompressor();
    const makeup = ctx.createGain();
    const master = ctx.createGain();

    // ── Wire it up ──
    source.connect(pre);
    let node = pre;
    [...filters, bass, treble].forEach((f) => { node.connect(f); node = f; });

    node.connect(splitter);
    splitter.connect(merger, 0, 0);
    splitter.connect(haas, 1);
    haas.connect(merger, 0, 1);

    merger.connect(directGain);
    merger.connect(panner);
    panner.connect(spatialGain);
    directGain.connect(bus);
    spatialGain.connect(bus);

    bus.connect(dryGain);
    bus.connect(convolver);
    convolver.connect(wetGain);
    dryGain.connect(mix);
    wetGain.connect(mix);

    mix.connect(comp);
    comp.connect(makeup);
    makeup.connect(master);
    master.connect(ctx.destination);

    // Audio element events
    audio.addEventListener('play', () => setIsPlaying(true));
    audio.addEventListener('pause', () => setIsPlaying(false));
    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime));
    audio.addEventListener('durationchange', () => setDuration(audio.duration || 0));
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration || 0));
    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      onEndedRef.current && onEndedRef.current();
    });
    audio.addEventListener('error', () => console.error('Audio error:', audio.error));

    graphRef.current = {
      ctx, audio, pre, filters, bass, treble, haas, panner,
      directGain, spatialGain, dryGain, wetGain, comp, makeup, master,
    };
    applyFx();
    setGraphReady(true);
    return graphRef.current;
  }, [applyFx]);

  /* ───────── Update nodes whenever fx state changes ───────── */
  useEffect(() => {
    fxRef.current = fx;
    applyFx();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fx)); } catch (_) {}
  }, [fx, applyFx]);

  /* ───────── 3D / 4D orbit animation ───────── */
  useEffect(() => {
    const g = graphRef.current;
    if (!g) return undefined;
    cancelAnimationFrame(rafRef.current);

    const { panner } = g;
    const setPos = (x, y, z) => {
      if (panner.positionX) {
        panner.positionX.value = x;
        panner.positionY.value = y;
        panner.positionZ.value = z;
      } else {
        panner.setPosition(x, y, z);
      }
    };

    if (!fx.enabled || fx.spatial === 'off') {
      setPos(0, 0, -1);
      return undefined;
    }

    let angle = 0;
    let last = performance.now();
    const loop = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      angle += fx.speed * dt;

      if (fx.spatial === '3d') {
        // Horizontal circle around the listener
        setPos(Math.sin(angle) * fx.radius, 0, -Math.cos(angle) * fx.radius);
      } else {
        // 4D: orbit + elevation + breathing depth (sound moves in all dimensions)
        const r = fx.radius * (0.7 + 0.3 * Math.sin(angle * 0.6));
        setPos(
          Math.sin(angle * 1.3) * r,
          Math.sin(angle * 1.9) * fx.radius * 0.6,
          -Math.cos(angle * 1.3) * r
        );
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [fx.enabled, fx.spatial, fx.speed, fx.radius, graphReady]);

  /* ───────── Cleanup ───────── */
  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    const g = graphRef.current;
    if (g) {
      try { g.audio.pause(); g.audio.src = ''; g.ctx.close(); } catch (_) {}
      graphRef.current = null;
    }
  }, []);

  /* ───────── Public controls ───────── */
  const load = useCallback((url) => {
    const g = ensureGraph();
    if (g.ctx.state === 'suspended') g.ctx.resume();
    g.audio.src = url;
    g.audio.load();
    setCurrentTime(0);
    return g.audio.play().catch((err) => console.warn('Autoplay blocked:', err));
  }, [ensureGraph]);

  const play = useCallback(() => {
    const g = graphRef.current;
    if (!g) return;
    if (g.ctx.state === 'suspended') g.ctx.resume();
    g.audio.play().catch(() => {});
  }, []);

  const pause = useCallback(() => {
    const g = graphRef.current;
    if (g) g.audio.pause();
  }, []);

  const togglePlay = useCallback(() => {
    const g = graphRef.current;
    if (!g) return;
    if (g.audio.paused) play(); else pause();
  }, [play, pause]);

  const seekTo = useCallback((sec) => {
    const g = graphRef.current;
    if (g && isFinite(sec)) g.audio.currentTime = Math.max(0, sec);
  }, []);

  const setVolume = useCallback((v) => {
    const vol = Math.min(100, Math.max(0, v));
    setVolumeState(vol);
    setIsMuted(false);
    const g = graphRef.current;
    if (g) { g.audio.muted = false; g.audio.volume = vol / 100; }
  }, []);

  const volumeUp = useCallback(() => setVolume(volume + 10), [setVolume, volume]);
  const volumeDown = useCallback(() => setVolume(volume - 10), [setVolume, volume]);

  const toggleMute = useCallback(() => {
    const g = graphRef.current;
    setIsMuted((m) => {
      if (g) g.audio.muted = !m;
      return !m;
    });
  }, []);

  /* FX setters */
  const setFx = useCallback((patch) => setFxState((p) => ({ ...p, ...patch })), []);
  const setEqBand = useCallback((i, val) => setFxState((p) => {
    const eq = [...p.eq];
    eq[i] = val;
    return { ...p, eq };
  }), []);
  const applyPreset = useCallback((name) => {
    if (EQ_PRESETS[name]) setFxState((p) => ({ ...p, eq: [...EQ_PRESETS[name]] }));
  }, []);
  const resetFx = useCallback(() => setFxState({ ...DEFAULT_FX, eq: Array(10).fill(0) }), []);

  return {
    isPlaying, currentTime, duration, volume, isMuted,
    load, play, pause, togglePlay, seekTo, setVolume, volumeUp, volumeDown, toggleMute,
    fx, setFx, setEqBand, applyPreset, resetFx,
  };
};

export default useAudioEngine;