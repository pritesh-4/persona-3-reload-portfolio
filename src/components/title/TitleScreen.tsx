import { useEffect, useCallback, type FC, type MouseEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MusicControl } from '../hud/MusicControl';
import { PERSONA_BACKGROUNDS } from '../../config/personaAssets';
import '../../styles/title.css';

interface TitleScreenProps {
  visible: boolean;
  onEnter: () => void;
  onOpenQuickProfile?: () => void;
}

export const TitleScreen: FC<TitleScreenProps> = ({
  visible,
  onEnter,
  onOpenQuickProfile,
}) => {
  const handleEnter = useCallback(() => {
    onEnter();
  }, [onEnter]);

  const handleScreenClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, .title-music-container, .title-quick-profile-wrap')) {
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
      if (target?.closest('.title-quick-profile-wrap, .title-music-container')) {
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
            <div className="title-bg-overlay" />
            <div className="title-bg-vignette" />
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
              <motion.h1
                className="title-name"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                PRITESH KUMAR JENA
              </motion.h1>
              <motion.p
                className="title-subtitle"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.55, duration: 0.6 }}
              >
                FULL-STACK DEVELOPER &bull; AI BUILDER &bull; NIT ROURKELA
              </motion.p>
            </div>

            <motion.div
              className="title-prompt"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.45 }}
            >
              <button
                type="button"
                className="title-prompt-box"
                onClick={handleEnter}
                aria-label="Press Enter or Click to initialize portfolio menu"
              >
                <span className="title-prompt-text">
                  PRESS ENTER TO INITIALIZE
                </span>
              </button>
              <div className="title-prompt-line" />
            </motion.div>

            {onOpenQuickProfile && (
              <motion.div
                className="title-quick-profile-wrap"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.45 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="title-quick-profile-btn"
                  onClick={onOpenQuickProfile}
                  aria-label="Open Quick Profile Recruiter Summary (/recruiter)"
                >
                  <span className="title-quick-profile-inner">
                    <span className="title-quick-keycap" aria-hidden="true">CV</span>
                    <span className="title-quick-label">QUICK PROFILE</span>
                    <span className="title-quick-sub">RECRUITER DOSSIER</span>
                    <span className="title-quick-arrow" aria-hidden="true">{'\u2197'}</span>
                  </span>
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
