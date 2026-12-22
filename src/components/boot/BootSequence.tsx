import { useState, useEffect, type CSSProperties, type FC } from 'react';
import { motion } from 'framer-motion';
import { Waterline } from '../shared/Waterline';
import { PERSONA_BACKGROUNDS, PERSONA_CHARACTERS } from '../../config/personaAssets';
import '../../styles/plate.css';
import '../../styles/boot.css';

interface BootSequenceProps {
  onComplete: () => void;
}

const PRELOAD = [PERSONA_BACKGROUNDS.keyArt.path, PERSONA_CHARACTERS.makoto.path];
const BOOT_MS = 2000;

/** The water rises while the title screen's artwork loads. */
export const BootSequence: FC<BootSequenceProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    PRELOAD.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => setProgress((p) => Math.min(p + 25, 100));
      img.src = src;
    });
    const rise = window.setTimeout(() => setProgress(100), BOOT_MS * 0.6);
    const done = window.setTimeout(onComplete, BOOT_MS);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(rise);
      window.clearTimeout(done);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onComplete]);

  return (
    <div className="boot-screen" style={{ '--level': progress / 100 } as CSSProperties}>
      <motion.div
        className="boot-content"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="boot-title">Persona 3 Reload</h1>
        <p>The portfolio of Pritesh Kumar Jena</p>
      </motion.div>

      <div
        className="boot-water"
        role="progressbar"
        aria-label="Loading"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <Waterline />
      </div>

      <button type="button" className="boot-skip" onClick={onComplete}>Skip</button>
    </div>
  );
};
