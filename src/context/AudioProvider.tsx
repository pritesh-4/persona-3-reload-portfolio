import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from 'react';
import { PERSONA_AUDIO } from '../config/personaAssets';
import {
  loadStoredSettings,
  saveStoredSettings,
  DEFAULT_SYSTEM_SETTINGS,
  type SystemSettings,
} from '../data/systemConfig';
import { AudioContext, type AudioTrackInfo } from './AudioContextValue';

// Audio pool for SFX with reusable elements
const sfxPool: Record<string, HTMLAudioElement> = {};

function getSfxAudio(key: string, path: string): HTMLAudioElement {
  if (!sfxPool[key]) {
    const audio = new Audio(path);
    audio.preload = 'auto';
    sfxPool[key] = audio;
  }
  return sfxPool[key];
}

export const AudioProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SystemSettings>(() => loadStoredSettings());
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [trackInfo, setTrackInfo] = useState<AudioTrackInfo>({
    id: PERSONA_AUDIO.bgm.primary.id,
    name: PERSONA_AUDIO.bgm.primary.name,
    artist: PERSONA_AUDIO.bgm.primary.artist,
    album: PERSONA_AUDIO.bgm.primary.album,
    path: PERSONA_AUDIO.bgm.primary.path,
    fallbackPath: PERSONA_AUDIO.bgm.primary.fallbackPath,
    isFallback: false,
    isMissing: false,
  });

  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const wasPlayingRef = useRef(false);
  const lastSfxTimeRef = useRef<Record<string, number>>({});
  const analyserRef = useRef<{ ctx: InstanceType<typeof window.AudioContext>; node: AnalyserNode; bins: Uint8Array<ArrayBuffer> } | null>(null);

  // Routes the BGM element through an AnalyserNode so the HUD can draw a live
  // equaliser. Only ever called from a user gesture (Enter / music toggle), so
  // the AudioContext starts running and playback is never muted by autoplay rules.
  const ensureAnalyser = useCallback(() => {
    const el = bgmRef.current;
    if (!el) return;
    try {
      if (!analyserRef.current) {
        const ctx = new window.AudioContext();
        const node = ctx.createAnalyser();
        node.fftSize = 64;
        node.smoothingTimeConstant = 0.78;
        ctx.createMediaElementSource(el).connect(node);
        node.connect(ctx.destination);
        analyserRef.current = { ctx, node, bins: new Uint8Array(node.frequencyBinCount) };
      }
      if (analyserRef.current.ctx.state === 'suspended') void analyserRef.current.ctx.resume();
    } catch {
      // Web Audio unavailable: music still plays, the equaliser just stays static.
    }
  }, []);

  /** Fills `out` with 0..1 band levels; returns false when no live audio is available. */
  const readBgmLevels = useCallback((out: Float32Array): boolean => {
    const a = analyserRef.current;
    const el = bgmRef.current;
    if (!a || !el || el.paused || a.ctx.state !== 'running') return false;
    a.node.getByteFrequencyData(a.bins);
    const per = Math.floor(a.bins.length / out.length) || 1;
    for (let i = 0; i < out.length; i++) {
      let sum = 0;
      for (let j = 0; j < per; j++) sum += a.bins[i * per + j] ?? 0;
      out[i] = sum / per / 255;
    }
    return true;
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.loop = true;
    audio.src = PERSONA_AUDIO.bgm.primary.path;
    bgmRef.current = audio;

    const handlePlay = () => setBgmPlaying(true);
    const handlePause = () => setBgmPlaying(false);

    const handleLoadedMetadata = () => {
      if (audio.src.includes('colour-your-night.mp3')) {
        setTrackInfo({
          id: PERSONA_AUDIO.bgm.primary.id,
          name: PERSONA_AUDIO.bgm.primary.name,
          artist: PERSONA_AUDIO.bgm.primary.artist,
          album: PERSONA_AUDIO.bgm.primary.album,
          path: PERSONA_AUDIO.bgm.primary.path,
          fallbackPath: PERSONA_AUDIO.bgm.primary.fallbackPath,
          isFallback: false,
          isMissing: false,
          errorMessage: undefined,
        });
      }
    };

    const handleError = () => {
      // If optional primary track (colour-your-night.mp3) is not present locally,
      // gracefully failover to the procedural ambient track and update displayed metadata honestly
      if (audio.src.includes('colour-your-night.mp3')) {
        console.info(
          '[AudioProvider] Optional track colour-your-night.mp3 not present; engaging original procedural ambient track.'
        );
        const fb = PERSONA_AUDIO.bgm.fallback;
        setTrackInfo({
          id: fb.id,
          name: fb.name,
          artist: fb.artist,
          album: fb.album,
          path: fb.path,
          fallbackPath: fb.fallbackPath,
          isMissing: true,
          isFallback: true,
          errorMessage:
            'Optional OST track not bundled in this build; playing original procedural ambient loop.',
        });
        audio.src = fb.path;
        audio.load();
        if (wasPlayingRef.current) {
          audio.play().catch(() => {});
        }
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      bgmRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = muted || !settings.bgmEnabled ? 0 : settings.bgmVolume;
    }
  }, [settings.bgmVolume, settings.bgmEnabled, muted]);

  useEffect(() => {
    saveStoredSettings(settings);
    if (settings.reducedMotion) {
      document.body.classList.add('reduced-motion-active');
    } else {
      document.body.classList.remove('reduced-motion-active');
    }
    document.documentElement.style.setProperty(
      '--p3r-artwork-intensity',
      String(settings.artworkIntensity)
    );
  }, [settings]);

  const playBgm = useCallback(async (): Promise<boolean> => {
    if (!bgmRef.current || !settings.bgmEnabled) return false;
    wasPlayingRef.current = true;
    ensureAnalyser();
    try {
      await bgmRef.current.play();
      setBgmPlaying(true);
      return true;
    } catch (err) {
      console.warn('[AudioProvider] Playback suspended by browser autoplay policy pending interaction', err);
      return false;
    }
  }, [settings.bgmEnabled, ensureAnalyser]);

  const pauseBgm = useCallback(() => {
    if (!bgmRef.current) return;
    wasPlayingRef.current = false;
    bgmRef.current.pause();
    setBgmPlaying(false);
  }, []);

  // Canonical BGM ON/OFF toggle: updates persistent setting and pauses/plays immediately
  const toggleBgm = useCallback(() => {
    setSettings(prev => {
      const nextEnabled = !prev.bgmEnabled;
      wasPlayingRef.current = nextEnabled;
      if (!nextEnabled) {
        if (bgmRef.current) {
          bgmRef.current.pause();
          setBgmPlaying(false);
        }
      } else {
        if (bgmRef.current) {
          ensureAnalyser();
          bgmRef.current.volume = prev.bgmVolume;
          bgmRef.current.play().then(() => setBgmPlaying(true)).catch((err) => {
            console.warn('[AudioProvider] Playback suspended by browser autoplay policy pending interaction', err);
          });
        }
      }
      return { ...prev, bgmEnabled: nextEnabled };
    });
  }, [ensureAnalyser]);

  const setBgmVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      setSettings(prev => ({ ...prev, bgmVolume: clamped }));
      if (bgmRef.current && settings.bgmEnabled) {
        bgmRef.current.volume = clamped;
      }
    },
    [settings.bgmEnabled]
  );

  const setSfxVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setSettings(prev => ({ ...prev, sfxVolume: clamped }));
  }, []);

  const toggleMute = useCallback(() => {
    toggleBgm();
  }, [toggleBgm]);

  const toggleSfx = useCallback(() => {
    setSettings(prev => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
  }, []);

  const setReducedMotion = useCallback((enabled: boolean) => {
    setSettings(prev => ({ ...prev, reducedMotion: enabled }));
  }, []);

  const setArtworkIntensity = useCallback((intensity: number) => {
    const clamped = Math.max(0.1, Math.min(1, intensity));
    setSettings(prev => ({ ...prev, artworkIntensity: clamped }));
  }, []);

  const resetAllSettings = useCallback(() => {
    setSettings(DEFAULT_SYSTEM_SETTINGS);
    setMuted(false);
    if (bgmRef.current) {
      bgmRef.current.volume = DEFAULT_SYSTEM_SETTINGS.bgmVolume;
    }
  }, []);

  const playSfx = useCallback(
    (cue: 'select' | 'hover' | 'confirm' | 'back' | 'transition') => {
      if (!settings.sfxEnabled) return;

      const now = performance.now();
      const lastTime = lastSfxTimeRef.current[cue] || 0;

      // Throttle hover to max 1 per 70ms and select to max 1 per 45ms
      if (cue === 'hover' && now - lastTime < 70) return;
      if (cue === 'select' && now - lastTime < 45) return;
      lastSfxTimeRef.current[cue] = now;

      try {
        const sfxConfig = PERSONA_AUDIO.sfx[cue];
        if (!sfxConfig) return;
        const audio = getSfxAudio(cue, sfxConfig.path);
        audio.currentTime = 0;
        audio.volume = settings.sfxVolume;
        audio.play().catch(() => {});
      } catch {
        // Silently handle audio play restriction
      }
    },
    [settings.sfxEnabled, settings.sfxVolume]
  );

  return (
    <AudioContext.Provider
      value={{
        bgmEnabled: settings.bgmEnabled,
        bgmPlaying,
        bgmVolume: settings.bgmVolume,
        sfxEnabled: settings.sfxEnabled,
        sfxVolume: settings.sfxVolume,
        muted: !settings.bgmEnabled,
        trackInfo,
        reducedMotion: settings.reducedMotion,
        artworkIntensity: settings.artworkIntensity,
        playBgm,
        pauseBgm,
        toggleBgm,
        setBgmVolume,
        toggleMute,
        toggleSfx,
        setSfxVolume,
        setReducedMotion,
        setArtworkIntensity,
        resetAllSettings,
        playSfx,
        readBgmLevels,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};
