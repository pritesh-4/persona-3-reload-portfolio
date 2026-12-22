import { useCallback, useEffect, useRef, type FC, type MouseEvent } from 'react';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import '../../styles/hud.css';

export interface MusicControlProps {
  variant?: 'full' | 'compact' | 'title';
  className?: string;
}

export const MusicControl: FC<MusicControlProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { bgmEnabled, bgmPlaying, toggleBgm, readBgmLevels } = useAudioContext();
  const motionAllowed = useMotionAllowed();
  const eqRef = useRef<HTMLSpanElement>(null);

  const isMusicActive = bgmEnabled && bgmPlaying;

  // Live equaliser: bar heights follow the actual BGM spectrum, written to
  // transforms in rAF so React does not re-render every frame.
  useEffect(() => {
    const bars = eqRef.current ? Array.from(eqRef.current.children) as HTMLElement[] : [];
    if (!isMusicActive || !motionAllowed || bars.length === 0) return;
    const levels = new Float32Array(bars.length);
    let raf = 0;
    const tick = () => {
      if (readBgmLevels(levels)) {
        bars.forEach((bar, i) => {
          bar.style.transform = `scaleY(${(0.18 + levels[i] * 0.95).toFixed(3)})`;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      bars.forEach((bar) => bar.style.removeProperty('transform'));
    };
  }, [isMusicActive, motionAllowed, readBgmLevels]);

  const handleClick = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation();
      toggleBgm();
    },
    [toggleBgm]
  );

  return (
    <div
      className={`p3r-music-toggle-wrap p3r-music-toggle--${variant} ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={`p3r-music-toggle-btn ${bgmEnabled ? 'is-enabled' : 'is-disabled'} ${isMusicActive ? 'is-playing' : ''}`}
        onClick={handleClick}
        aria-label={bgmEnabled ? 'Disable Background Music (Key: M)' : 'Enable Background Music (Key: M)'}
        title={bgmEnabled ? 'BGM: ON (Press M to toggle)' : 'BGM: OFF (Press M to toggle)'}
      >
        <span className="p3r-music-toggle-icon" aria-hidden="true">
          <ArchiveIcon name="music" size={16} />
        </span>
        <span ref={eqRef} className="p3r-music-eq" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className="p3r-music-toggle-label">
          MUSIC {bgmEnabled ? 'ON' : 'OFF'}
        </span>
        <span className="p3r-music-toggle-dot" aria-hidden="true" />
      </button>
    </div>
  );
};
