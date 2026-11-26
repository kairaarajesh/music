import { useState, useEffect, useRef, useCallback } from 'react';

let apiLoadingPromise = null;

/** Load YouTube IFrame API (once) */
const loadYouTubeAPI = () => {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiLoadingPromise) return apiLoadingPromise;

  apiLoadingPromise = new Promise((resolve) => {
    const existing = document.getElementById('youtube-iframe-api-script');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.id = 'youtube-iframe-api-script';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      console.log('✅ YouTube IFrame API loaded');
      if (prevCallback) prevCallback();
      resolve(window.YT);
    };
  });
  return apiLoadingPromise;
};

/* ═══════════════════════════════════════════════════════
   KEY FIX: Create the player container OUTSIDE React.
   
   YouTube's API replaces the container <div> with an <iframe>.
   If React manages that <div>, it crashes with:
   "Failed to execute 'removeChild' on 'Node'"
   
   Solution: create the div programmatically, append it to
   a hidden host element on <body>. React never sees it.
═══════════════════════════════════════════════════════ */
const createPlayerContainer = () => {
  // Find or create a hidden host element on <body>
  let host = document.getElementById('yt-player-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'yt-player-host';
    host.style.cssText =
      'position:fixed;width:1px;height:1px;left:-9999px;top:-9999px;overflow:hidden;pointer-events:none;';
    document.body.appendChild(host);
  }

  // Create a child div for YouTube to replace with an iframe
  const playerDiv = document.createElement('div');
  host.appendChild(playerDiv);

  return playerDiv;
};

export const useYouTubePlayer = ({ onEnded } = {}) => {
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [currentVideoId, setCurrentVideoId] = useState(null);

  const playerRef = useRef(null);
  const playerDivRef = useRef(null);
  const intervalRef = useRef(null);
  const onEndedRef = useRef(onEnded);
  const pendingVideoRef = useRef(null);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  /* ── Initialize player ── */
  useEffect(() => {
    let cancelled = false;

    const initPlayer = async () => {
      try {
        const YT = await loadYouTubeAPI();
        if (cancelled) return;

        // Create container OUTSIDE React's DOM tree
        playerDivRef.current = createPlayerContainer();

        console.log('🎬 Creating YouTube player (outside React)');

        playerRef.current = new YT.Player(playerDivRef.current, {
          height: '0',
          width: '0',
          videoId: '',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              console.log('✅ YouTube player READY');
              setIsReady(true);
              event.target.setVolume(70);

              // Play pending video if one was requested before ready
              if (pendingVideoRef.current) {
                console.log('▶️ Playing pending video:', pendingVideoRef.current);
                playerRef.current.loadVideoById(pendingVideoRef.current);
                pendingVideoRef.current = null;
              }
            },
            onStateChange: (event) => {
              const S = window.YT.PlayerState;
              if (event.data === S.PLAYING) {
                setIsPlaying(true);
                setDuration(playerRef.current.getDuration() || 0);
                startProgressTimer();
              } else if (event.data === S.PAUSED) {
                setIsPlaying(false);
                stopProgressTimer();
              } else if (event.data === S.ENDED) {
                setIsPlaying(false);
                stopProgressTimer();
                setCurrentTime(0);
                if (onEndedRef.current) onEndedRef.current();
              }
            },
            onError: (event) => {
              console.error('❌ YouTube player error:', event.data);
              setIsPlaying(false);
              stopProgressTimer();
              if (onEndedRef.current) onEndedRef.current();
            },
          },
        });
      } catch (err) {
        console.error('❌ Failed to init YouTube player:', err);
      }
    };

    initPlayer();

    /* ── Cleanup: destroy player + remove container safely ── */
    return () => {
      cancelled = true;
      stopProgressTimer();

      // Destroy the YouTube player
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // Safe to ignore — player may already be destroyed
          console.log('Player destroy (safe):', e.message);
        }
        playerRef.current = null;
      }

      // Remove the container div we created (NOT React's div)
      if (playerDivRef.current && playerDivRef.current.parentNode) {
        try {
          playerDivRef.current.parentNode.removeChild(playerDivRef.current);
        } catch (e) {
          // Safe to ignore — YouTube may have already replaced it
          console.log('Container remove (safe):', e.message);
        }
      }
      playerDivRef.current = null;

      setIsReady(false);
      setIsPlaying(false);
    };
  }, []);

  const startProgressTimer = () => {
    stopProgressTimer();
    intervalRef.current = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime());
        const dur = playerRef.current.getDuration();
        if (dur) setDuration(dur);
      }
    }, 500);
  };

  const stopProgressTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  /* ── Load video ── */
  const loadVideo = useCallback((videoId) => {
    if (!videoId) return;
    console.log('🎵 loadVideo:', videoId, 'isReady:', isReady);

    if (!playerRef.current || !isReady) {
      pendingVideoRef.current = videoId;
      return;
    }

    setCurrentVideoId(videoId);
    setCurrentTime(0);
    playerRef.current.loadVideoById(videoId);
  }, [isReady]);

  const play = useCallback(() => {
    if (playerRef.current && playerRef.current.playVideo) {
      playerRef.current.playVideo();
    }
  }, []);

  const pause = useCallback(() => {
    if (playerRef.current && playerRef.current.pauseVideo) {
      playerRef.current.pauseVideo();
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const seekTo = useCallback((seconds) => {
    if (playerRef.current && playerRef.current.seekTo) {
      playerRef.current.seekTo(seconds, true);
      setCurrentTime(seconds);
    }
  }, []);

  const setVolume = useCallback((vol) => {
    const clamped = Math.max(0, Math.min(100, vol));
    setVolumeState(clamped);
    if (playerRef.current && playerRef.current.setVolume) {
      playerRef.current.setVolume(clamped);
    }
  }, []);

  const volumeUp = useCallback(() => {
    setVolume(volume + 10);
  }, [volume, setVolume]);

  const volumeDown = useCallback(() => {
    setVolume(volume - 10);
  }, [volume, setVolume]);

  const toggleMute = useCallback(() => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  }, [isMuted]);

  // NOTE: containerRef is NO LONGER returned
  // The container is managed entirely by the hook, outside React
  return {
    isReady,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    currentVideoId,
    loadVideo,
    play,
    pause,
    togglePlay,
    seekTo,
    setVolume,
    volumeUp,
    volumeDown,
    toggleMute,
  };
};

export default useYouTubePlayer;