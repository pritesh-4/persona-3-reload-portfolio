import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useAudioContext } from './useAudioContext';

/** False when the OS or the in-game System setting asks for reduced motion. */
export function useMotionAllowed(): boolean {
  const osReduced = useReducedMotion();
  const { reducedMotion } = useAudioContext();
  return !osReduced && !reducedMotion;
}

/** True on devices with a fine, hovering pointer (mouse / trackpad). */
export function useFinePointer(): boolean {
  const query = '(hover: hover) and (pointer: fine)';
  const [fine, setFine] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const onChange = () => setFine(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return fine;
}
