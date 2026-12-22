import { useEffect, useRef, type FC } from 'react';
import { useFinePointer, useMotionAllowed } from '../../hooks/useMotionAllowed';
import '../../styles/cursor.css';

const INTERACTIVE = 'a, button, [role="button"], select, summary, label, [tabindex]:not([tabindex="-1"])';

/**
 * P3R arrow cursor with a lagging cyan blade and a ring pulse on click.
 * Mouse only and motion-allowed only; otherwise the native cursor stays.
 * Position is written straight to transforms in rAF, so React never re-renders.
 */
export const CustomCursor: FC = () => {
  const motionAllowed = useMotionAllowed();
  const finePointer = useFinePointer();
  const enabled = motionAllowed && finePointer;
  const arrowRef = useRef<HTMLDivElement>(null);
  const bladeRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const arrow = arrowRef.current;
    const blade = bladeRef.current;
    const ring = ringRef.current;
    if (!arrow || !blade || !ring) return;

    document.documentElement.classList.add('p3r-cursor-on');
    let x = -100;
    let y = -100;
    let bx = x;
    let by = y;
    let raf = 0;

    const tick = () => {
      bx += (x - bx) * 0.22;
      by += (y - by) * 0.22;
      arrow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      blade.style.transform = `translate3d(${bx}px, ${by}px, 0) rotate(-24deg)`;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      const hot = e.target instanceof Element && e.target.closest(INTERACTIVE) !== null;
      arrow.classList.toggle('is-hot', hot);
      blade.classList.toggle('is-hot', hot);
      arrow.classList.remove('is-hidden');
      blade.classList.remove('is-hidden');
    };
    const onLeave = () => {
      arrow.classList.add('is-hidden');
      blade.classList.add('is-hidden');
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      ring.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      ring.classList.remove('is-pulsing');
      void ring.offsetWidth; // restart the pulse animation
      ring.classList.add('is-pulsing');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.classList.remove('p3r-cursor-on');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="p3r-cursor" aria-hidden="true">
      <div ref={ringRef} className="p3r-cursor-ring" />
      <div ref={bladeRef} className="p3r-cursor-blade is-hidden" />
      <div ref={arrowRef} className="p3r-cursor-arrow is-hidden">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path d="M3 2 L21 11 L12 13 L9 22 Z" />
        </svg>
      </div>
    </div>
  );
};
