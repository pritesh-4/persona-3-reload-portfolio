import { useEffect, useCallback, useRef, type FC, type MouseEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MusicControl } from '../hud/MusicControl';
import { SeaOfSouls } from '../shared/SeaOfSouls';
import { PERSONA_BACKGROUNDS } from '../../config/personaAssets';
import { useExploration } from '../../hooks/useExploration';
import { useFinePointer } from '../../hooks/useMotionAllowed';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import '../../styles/title.css';

const NAME_LINES = ['PRITESH', 'KUMAR JENA'];
const ROLES = ['Full-stack developer', 'AI builder', 'NIT Rourkela'];
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TitleScreenProps {
  visible: boolean;
  onEnter: () => void;
}

export const TitleScreen: FC<TitleScreenProps> = ({
  visible,
  onEnter,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  usePointerParallax(rootRef);
  const { count, total } = useExploration();
  const finePointer = useFinePointer();

  const handleEnter = useCallback(() => {
    onEnter();
  }, [onEnter]);

  const handleScreenClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, .title-music-container')) {
        return;
      }
      handleEnter();
    },
    [handleEnter]
  );

  useEffect(() => {
    if (!visible) return;

    const handleKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.title-music-container')) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [visible, handleEnter]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={rootRef}
          className="title-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          onClick={handleScreenClick}
        >
          {/* Background image composition */}
          <div className="title-bg">
            <img
              className="title-bg-image"
              src={PERSONA_BACKGROUNDS.keyArt.path}
              alt="Persona 3 Reload Presentation Key Art"
              fetchPriority="high"
              decoding="async"
            />
            <SeaOfSouls mode="overlay" moon={[0.86, 0.86]} horizon={0.2} intensity={0.85} motes={180} />
            <div className="title-bg-overlay" />
            <div className="title-bg-vignette" />
            <motion.div
              className="title-plane"
              aria-hidden="true"
              initial={{ x: '-110%' }}
              animate={{ x: 0 }}
              transition={{ delay: 0.15, duration: 0.9, ease: EASE }}
            />
            <div className="title-sweep" aria-hidden="true" />
            <div className="title-diagonal-slice" />
          </div>

          {/* Subtle Persona 3 Music Toggle */}
          <motion.div
            className="title-music-container"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            onClick={(e) => e.stopPropagation()}
          >
            <MusicControl variant="title" />
          </motion.div>

          {/* Main title typography & prompt */}
          <div className="title-content">
            <div className="title-main-text">
              <h1 className="title-name" aria-label="Pritesh Kumar Jena">
                {NAME_LINES.map((line, li) => (
                  <span className="title-name-line" key={line} aria-hidden="true">
                    {Array.from(line).map((ch, ci) => (
                      <motion.span
                        key={`${ch}-${ci}`}
                        className="title-name-char"
                        initial={{ opacity: 0, y: '0.6em', rotateX: -80, skewX: -18 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, skewX: 0 }}
                        transition={{ delay: 0.45 + li * 0.18 + ci * 0.035, duration: 0.7, ease: EASE }}
                      >
                        {ch === ' ' ? '\u00A0' : ch}
                      </motion.span>
                    ))}
                  </span>
                ))}
              </h1>
              <ul className="title-roles" aria-label="Roles">
                {ROLES.map((role, i) => (
                  <motion.li
                    key={role}
                    className="title-role"
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.0 + i * 0.09, duration: 0.5, ease: EASE }}
                  >
                    <span>{role}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <motion.div
              className="title-prompt"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.25, duration: 0.45 }}
            >
              <button
                type="button"
                className="title-prompt-box"
                onClick={handleEnter}
              >
                <span className="title-prompt-text">
                  {count > 0 ? 'CONTINUE' : finePointer ? 'PRESS ENTER' : 'TAP TO START'}
                  {count > 0 && (
                    <span className="title-prompt-save">
                      {count}/{total} <span className="sr-only">sections opened</span>
                    </span>
                  )}
                </span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
