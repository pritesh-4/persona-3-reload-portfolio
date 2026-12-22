import { useEffect, type FC } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import '../../styles/hud.css';

export interface AchievementToastData {
  id: number;
  label: string;
  count: number;
  total: number;
}

interface AchievementToastProps {
  toast: AchievementToastData | null;
  onDone: () => void;
}

const SHOW_MS = 3400;

/** P3R-style "registered" plate that slides in when a section is opened for the first time. */
export const AchievementToast: FC<AchievementToastProps> = ({ toast, onDone }) => {
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(onDone, SHOW_MS);
    return () => window.clearTimeout(t);
  }, [toast, onDone]);

  return (
    <div className="p3r-toast-region" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="p3r-toast"
            initial={{ x: '120%', skewX: -14, opacity: 0 }}
            animate={{ x: 0, skewX: -14, opacity: 1 }}
            exit={{ x: '120%', skewX: -14, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="p3r-toast-inner">
              <span className="p3r-toast-icon" aria-hidden="true">
                <ArchiveIcon name="check" size={16} />
              </span>
              <div className="p3r-toast-copy">
                <span className="p3r-toast-kicker">
                  COMPENDIUM REGISTERED
                </span>
                <span className="p3r-toast-title">
                  {toast.label}
                </span>
              </div>
              <span className="p3r-toast-count">
                {toast.count}/{toast.total}
              </span>
            </div>
            <motion.span
              className="p3r-toast-timer"
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: SHOW_MS / 1000, ease: 'linear' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
