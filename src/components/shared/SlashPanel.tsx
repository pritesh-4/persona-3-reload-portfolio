import { type FC, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';

interface SlashPanelProps {
  /** Same idBase as the PlateTabs that drives this panel. */
  idBase: string;
  /** Id of the picked tab. */
  active: string;
  className?: string;
  children: ReactNode;
}

const CLOSED = 'polygon(0% -5%, 0% -5%, -30% 105%, -30% 105%)';
const OPEN = 'polygon(0% -5%, 130% -5%, 100% 105%, -30% 105%)';

/** Tab panel that is cut open by a slanted blade each time the pick changes. */
export const SlashPanel: FC<SlashPanelProps> = ({ idBase, active, className = '', children }) => {
  const allowed = useMotionAllowed();
  return (
    <div className="p3r-slash-frame">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          id={`${idBase}-panel`}
          role="tabpanel"
          aria-labelledby={`${idBase}-tab-${active}`}
          className={className}
          initial={allowed ? { clipPath: CLOSED } : { opacity: 0 }}
          animate={allowed ? { clipPath: OPEN, transitionEnd: { clipPath: 'none' } } : { opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: allowed ? 0.5 : 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
      {allowed && <span key={active} className="p3r-slash-blade" aria-hidden="true" />}
    </div>
  );
};
