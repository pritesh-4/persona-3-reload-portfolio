import { useId, useRef, type FC, type ReactNode } from 'react';
import { useInView } from 'framer-motion';

interface PlateSheetProps {
  /** Shown on the closed plate, then heads the opened page. */
  title: string;
  children: ReactNode;
}

/** The signature move: a slanted menu plate that opens into a white reading page. */
export const PlateSheet: FC<PlateSheetProps> = ({ title, children }) => {
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  const open = useInView(ref, { once: true, margin: '0px 0px -30% 0px' });

  return (
    <section ref={ref} className={`pl-sheet ${open ? 'is-open' : ''}`} aria-labelledby={titleId}>
      <div className="pl-sheet-paper">
        <div className="pl-wrap">
          <h2 id={titleId} className="pl-sheet-title">{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
};
