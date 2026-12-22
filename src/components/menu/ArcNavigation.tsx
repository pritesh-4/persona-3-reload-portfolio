import { useState, useEffect, useRef, useMemo, type FC } from 'react';
import { type MenuItemConfig } from '../../data/menuConfig';
import { useExploration } from '../../hooks/useExploration';
import { MenuItem } from './MenuItem';
import '../../styles/menu.css';

interface ArcNavigationProps {
  items: MenuItemConfig[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onConfirm: (item: MenuItemConfig) => void;
  onHover: () => void;
}

/** Degrees between the first and last label: the list opens like a fan. */
const FAN_DEG = 9;
/** Gap from the rail to the left edge of a label, in px. */
const LABEL_GAP = 20;

/**
 * Vertical quadratic Bézier in a 420 x 700 space:
 * P0 (110, 40) top, P1 (330, 350) apex bowing right, P2 (110, 660) bottom.
 */
function arcPoint(t: number) {
  const inv = 1 - t;
  return {
    vx: inv * inv * 110 + 2 * inv * t * 330 + t * t * 110,
    vy: inv * inv * 40 + 2 * inv * t * 350 + t * t * 660,
  };
}

export const ArcNavigation: FC<ArcNavigationProps> = ({
  items,
  activeIndex,
  onSelectIndex,
  onConfirm,
  onHover,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 420, height: 700 });
  const { visited, count } = useExploration();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // Fires once on observe, so this also takes the initial measurement.
    const observer = new ResizeObserver(() => {
      setDimensions({ width: el.clientWidth || 420, height: el.clientHeight || 700 });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const points = useMemo(
    () =>
      items.map((_, i) => {
        const t = items.length > 1 ? i / (items.length - 1) : 0.5;
        return { ...arcPoint(t), angle: (t - 0.5) * FAN_DEG };
      }),
    [items]
  );

  const marker = points[activeIndex] ?? points[0];

  return (
    <nav className="p3r-arc-nav-stage" ref={containerRef} aria-label="Portfolio sections">
      <svg
        className="p3r-arc-svg-guide"
        viewBox="0 0 420 700"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="p3r-arc-track" d="M 110 40 Q 330 350 110 660" />
      </svg>
      <span
        className="p3r-arc-marker"
        aria-hidden="true"
        style={{
          transform: `translate(${(marker.vx * dimensions.width) / 420}px, ${(marker.vy * dimensions.height) / 700}px)`,
        }}
      />

      <div className="p3r-arc-items-layer" role="menubar" aria-orientation="vertical">
        {items.map((item, index) => (
          <MenuItem
            key={item.id}
            item={item}
            index={index}
            isActive={index === activeIndex}
            isNew={count > 0 && !visited.includes(item.route)}
            position={{
              x: (points[index].vx * dimensions.width) / 420 + LABEL_GAP,
              y: (points[index].vy * dimensions.height) / 700,
              angle: points[index].angle,
            }}
            onSelect={() => onSelectIndex(index)}
            onConfirm={() => onConfirm(item)}
            onHover={onHover}
          />
        ))}
      </div>
    </nav>
  );
};
