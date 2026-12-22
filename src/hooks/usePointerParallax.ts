import { useEffect, type RefObject } from 'react';
import { useFinePointer, useMotionAllowed } from './useMotionAllowed';

/**
 * Writes the pointer position as --px / --py (each -1..1, eased) on the
 * element, so CSS layers can translate / rotate in 3D against it.
 * Off for touch pointers and reduced motion; the vars then rest at 0.
 */
export function usePointerParallax(ref: RefObject<HTMLElement | null>): void {
  const allowed = useMotionAllowed();
  const fine = useFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!allowed || !fine) {
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
      return;
    }

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty('--px', x.toFixed(4));
      el.style.setProperty('--py', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref, allowed, fine]);
}
