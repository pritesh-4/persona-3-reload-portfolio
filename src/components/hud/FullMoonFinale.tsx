import { useEffect, type FC } from 'react';
import { motion } from 'framer-motion';
import { CutoutPortrait } from '../shared/CutoutPortrait';
import { PERSONA_CHARACTERS } from '../../config/personaAssets';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import '../../styles/finale.css';

interface FullMoonFinaleProps {
  total: number;
  onContact: () => void;
  onClose: () => void;
}

const CUT_INS = ['yukari', 'mitsuru', 'makoto', 'akihiko', 'aigis'];

/** All-Out-Attack style payoff, shown once when every section has been opened. */
export const FullMoonFinale: FC<FullMoonFinaleProps> = ({ total, onContact, onClose }) => {
  const { playSfx } = useAudioContext();
  const motionAllowed = useMotionAllowed();
  const ref = useFocusTrap<HTMLDivElement>(true);

  useEffect(() => {
    playSfx('transition');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, playSfx]);

  return (
    <div
      ref={ref}
      className="p3r-finale"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finale-title"
      aria-describedby="finale-text"
    >
      <div className="p3r-finale-cutins" aria-hidden="true">
        {CUT_INS.map((id, i) => (
          <motion.div
            key={id}
            className="p3r-finale-cutin"
            initial={motionAllowed ? { y: i % 2 ? '-110%' : '110%' } : false}
            animate={{ y: 0 }}
            transition={{ delay: 0.06 * i, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <CutoutPortrait src={PERSONA_CHARACTERS[id].path} alt="" className="p3r-finale-art" />
          </motion.div>
        ))}
      </div>

      <motion.div
        className="p3r-finale-slab"
        initial={motionAllowed ? { x: '-105%' } : false}
        animate={{ x: 0 }}
        transition={{ delay: 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2 id="finale-title" className="p3r-finale-title">FULL MOON</h2>
        <div className="p3r-finale-body">
          <p id="finale-text" className="p3r-finale-text">
            You opened all {total} sections. If something here is useful to you, tell me about it.
          </p>
          <div className="p3r-finale-actions">
            <button type="button" className="p3r-finale-btn p3r-finale-btn--main" onClick={onContact}>
              <span>SEND A MESSAGE</span>
            </button>
            <button type="button" className="p3r-finale-btn" onClick={onClose}>
              <span>KEEP EXPLORING</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
