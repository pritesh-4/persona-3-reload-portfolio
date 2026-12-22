import { useEffect, useRef, type FC } from 'react';
import { animate } from 'framer-motion';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';

const format = (n: number) => n.toLocaleString('en-US');

/** Counts up to `value` on mount and whenever the value changes. */
export const CountUp: FC<{ value: number }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const allowed = useMotionAllowed();

  useEffect(() => {
    const el = ref.current;
    if (!allowed || !el) return;
    const controls = animate(0, value, {
      duration: 0.9,
      delay: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(Math.round(v));
      },
    });
    return () => {
      controls.stop();
      el.textContent = format(value);
    };
  }, [value, allowed]);

  return <span ref={ref}>{format(value)}</span>;
};
