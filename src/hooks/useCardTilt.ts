import { useEffect, type RefObject } from 'react';
import { useFinePointer, useMotionAllowed } from './useMotionAllowed';

/**
 * One delegated listener tilts whichever card is under the pointer in 3D.
 * Cards opt in by class (the shared list below) or with `data-tilt`.
 * The card reads --tilt-x / --tilt-y / --glare-x / --glare-y in CSS
 * (styles/layout/internalLayout.css). Off for touch and reduced motion.
 */
export const TILT_SELECTOR = [
  '[data-tilt]',
  '.p3r-portrait',
  '.p3r-ref-card',
  '.p3r-interest-card',
].join(',');

export function useCardTilt(ref: RefObject<HTMLElement | null>): void {
  const allowed = useMotionAllowed();
  const fine = useFinePointer();

  useEffect(() => {
    const root = ref.current;
    if (!root || !allowed || !fine) return;

    let active: HTMLElement | null = null;
    let raf = 0;
    let last: PointerEvent | null = null;

    const reset = (el: HTMLElement) => {
      el.classList.remove('is-tilting');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
      el.style.removeProperty('--glare-x');
      el.style.removeProperty('--glare-y');
      el.style.removeProperty('--tilt-nx');
      el.style.removeProperty('--tilt-ny');
    };

    const apply = () => {
      raf = 0;
      if (!last) return;
      const card = (last.target as Element | null)?.closest?.(TILT_SELECTOR) as HTMLElement | null;
      if (card !== active) {
        if (active) reset(active);
        active = card && root.contains(card) ? card : null;
      }
      if (!active) return;
      const r = active.getBoundingClientRect();
      const nx = (last.clientX - r.left) / r.width; // 0..1
      const ny = (last.clientY - r.top) / r.height;
      // Bigger cards tilt less, so long panels never swing wildly
      const max = Math.max(2, Math.min(9, 2600 / Math.max(r.width, r.height)));
      active.classList.add('is-tilting');
      active.style.setProperty('--tilt-x', `${((0.5 - ny) * max).toFixed(2)}deg`);
      active.style.setProperty('--tilt-y', `${((nx - 0.5) * max).toFixed(2)}deg`);
      active.style.setProperty('--glare-x', `${(nx * 100).toFixed(1)}%`);
      active.style.setProperty('--glare-y', `${(ny * 100).toFixed(1)}%`);
      active.style.setProperty('--tilt-nx', (nx - 0.5).toFixed(3));
      active.style.setProperty('--tilt-ny', (ny - 0.5).toFixed(3));
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      last = null;
      if (active) reset(active);
      active = null;
    };

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      if (active) reset(active);
    };
  }, [ref, allowed, fine]);
}
