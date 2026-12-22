import { useEffect, useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { useAudioContext } from '../../hooks/useAudioContext';

export interface PlateTab<T extends string> {
  id: T;
  label: string;
  /** Second line under the label. */
  sub?: string;
}

interface PlateTabsProps<T extends string> {
  /** Shared with the SlashPanel this selector drives. */
  idBase: string;
  label: string;
  items: readonly PlateTab<T>[];
  value: T;
  onChange: (id: T) => void;
  layout?: 'row' | 'stack' | 'chain';
}

/**
 * P3R selector: slanted options with one white plate that slides to the pick.
 * `stack` is a column, `chain` an equal-width sequence; every layout is a
 * swipeable row on narrow screens.
 */
export function PlateTabs<T extends string>({
  idBase,
  label,
  items,
  value,
  onChange,
  layout = 'row',
}: PlateTabsProps<T>) {
  const { playSfx } = useAudioContext();
  const listRef = useRef<HTMLDivElement>(null);

  // On phones the row scrolls sideways: keep the picked plate in view.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [value]);

  const pick = (id: T) => {
    if (id === value) return;
    playSfx('select');
    onChange(id);
  };

  const handleKeyDown = (e: KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const target =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : -1;
    if (target < 0) return;
    e.preventDefault();
    pick(items[target].id);
    document.getElementById(`${idBase}-tab-${items[target].id}`)?.focus();
  };

  return (
    <motion.div
      ref={listRef}
      layoutScroll
      className={`p3r-ptabs p3r-ptabs--${layout}`}
      role="tablist"
      aria-label={label}
      aria-orientation={layout === 'stack' ? 'vertical' : 'horizontal'}
    >
      {items.map((item, i) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            id={`${idBase}-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idBase}-panel`}
            tabIndex={active ? 0 : -1}
            className={`p3r-ptab ${active ? 'is-active' : ''}`}
            onClick={() => pick(item.id)}
            onMouseEnter={() => playSfx('hover')}
            onKeyDown={(e) => handleKeyDown(e, i)}
          >
            {active && (
              <motion.span
                layoutId={`${idBase}-plate`}
                className="p3r-ptab-plate"
                style={{ skewX: -14 }}
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                aria-hidden="true"
              />
            )}
            <span className="p3r-ptab-label">{item.label}</span>
            {item.sub && <span className="p3r-ptab-sub">{item.sub}</span>}
          </button>
        );
      })}
    </motion.div>
  );
}
