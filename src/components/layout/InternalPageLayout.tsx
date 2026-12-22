import { useEffect, useCallback, useRef, type FC, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ALL_MENU_DESTINATIONS, MENU_ITEMS, ROUTE_TO_SCREEN_ID } from '../../data/menuConfig';
import { CharacterBackdrop } from '../shared/CharacterBackdrop';
import { SeaOfSouls } from '../shared/SeaOfSouls';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { useCardTilt } from '../../hooks/useCardTilt';
import { MusicControl } from '../hud/MusicControl';
import { SystemGearButton } from '../hud/SystemGearButton';
import { CalendarHud } from '../hud/CalendarHud';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useExploration } from '../../hooks/useExploration';
import { nextUnvisited } from '../../lib/nextSection';
import '../../styles/layout/internalLayout.css';
import '../../styles/editorial.css';
import '../../styles/kit.css';

const ROUTES = ALL_MENU_DESTINATIONS.map((d) => d.route);

interface InternalPageLayoutProps {
  title: string;
  sublabel: string;
  sectionId: string;
  characterId?: string;
  backgroundPath?: string;
  screenId?: string;
  currentRoute: string;
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
  children: ReactNode;
}

export const InternalPageLayout: FC<InternalPageLayoutProps> = ({
  title,
  sublabel,
  sectionId,
  characterId,
  backgroundPath,
  screenId,
  currentRoute,
  onNavigate,
  onBackToMenu,
  children,
}) => {
  const { toggleBgm, playSfx } = useAudioContext();
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  usePointerParallax(pageRef);
  useCardTilt(stageRef);
  const { scrollYProgress } = useScroll({ container: stageRef });
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });

  const deducedScreenId = screenId || ROUTE_TO_SCREEN_ID[currentRoute] || 'persona';

  // The footer always points somewhere: the next unopened section, then contact.
  const { visited, count } = useExploration();
  const nextRoute = nextUnvisited(ROUTES, visited, currentRoute);
  const next = ALL_MENU_DESTINATIONS.find((d) => d.route === nextRoute);

  const handleBack = useCallback(() => {
    playSfx('back');
    onBackToMenu();
  }, [playSfx, onBackToMenu]);

  const handlePillClick = useCallback(
    (route: string) => {
      if (route !== currentRoute) {
        playSfx('select');
        onNavigate(route);
      }
    },
    [currentRoute, playSfx, onNavigate]
  );

  // Global keybindings on internal pages
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        handleBack();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleBgm();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleBack, toggleBgm]);

  return (
    <div ref={pageRef} className="p3r-internal-page" role="region" aria-label={`${title} Screen`}>
      <a href="#main" className="p3r-skip-link">
        SKIP TO MAIN CONTENT
      </a>

      <CharacterBackdrop
        characterId={characterId}
        backgroundPath={backgroundPath}
        screenId={deducedScreenId}
        atmosphere={<SeaOfSouls mode="backdrop" moon={[0.84, 0.8]} horizon={0.22} intensity={0.9} motes={120} />}
      />

      {/* Giant outlined section number, drifting against the pointer */}
      <div className="p3r-page-watermark" aria-hidden="true">
        <span>{sectionId}</span>
      </div>

      {/* Page-enter wipe: three P3R bands cross the screen once */}
      <div className="p3r-page-wipe" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className={`p3r-page-wipe-band p3r-page-wipe-band--${i}`}
            initial={{ x: '-100vw' }}
            animate={{ x: '125vw' }}
            transition={{ duration: 0.75, delay: i * 0.07, ease: [0.76, 0, 0.24, 1] }}
          />
        ))}
      </div>

      {/* Compact, Unified Editorial Header */}
      <header className="p3r-internal-header">
        <div className="p3r-header-left">
          <button
            type="button"
            className="p3r-back-btn p3r-back-btn--icon"
            onClick={handleBack}
            onMouseEnter={() => playSfx('hover')}
            aria-label="Back to menu"
            title="Back to menu (Esc)"
          >
            <svg className="p3r-back-arrow" viewBox="0 0 30 18" width="30" height="18" aria-hidden="true">
              <path d="M10 0 0 9l10 9h5L8.3 11.6H20V6.4H8.3L15 0Z" />
              <path className="p3r-back-arrow-tail" d="M22.5 6.4H30v5.2h-7.5Z" />
            </svg>
          </button>

          <div className="p3r-header-title-group">
            <motion.div
              className="p3r-header-title-plate"
              initial={{ rotateY: -80, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="p3r-header-title">{title}</h1>
              <span className="p3r-header-id-tag">{sectionId}</span>
            </motion.div>
            <span className="p3r-header-sep" aria-hidden="true">//</span>
            <span className="p3r-header-sublabel">{sublabel}</span>
          </div>
        </div>

        <nav className="p3r-header-nav-pills" aria-label="Section Selector">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`p3r-nav-pill ${item.route === currentRoute ? 'active' : ''}`}
              aria-current={item.route === currentRoute ? 'page' : undefined}
              onClick={() => handlePillClick(item.route)}
              onMouseEnter={() => playSfx('hover')}
            >
              <span className="p3r-nav-pill-inner">{item.label}</span>
              {count > 0 && item.route !== currentRoute && !visited.includes(item.route) && (
                <>
                  <span className="p3r-new-dot" aria-hidden="true" />
                  <span className="sr-only"> (not opened yet)</span>
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="p3r-header-right">
          <MusicControl />
          <SystemGearButton
            variant="header"
            active={currentRoute === '/system'}
            onNavigate={onNavigate}
          />
        </div>
      </header>

      <motion.div className="p3r-scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <motion.main id="main" ref={stageRef} layoutScroll tabIndex={-1} className="p3r-internal-stage">
        <motion.div
          className="p3r-stage-enter"
          initial={{ opacity: 0, x: 48, skewX: -3 }}
          animate={{ opacity: 1, x: 0, skewX: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </motion.main>

      <footer className="p3r-internal-footer">
        <CalendarHud variant="compact" />
        {(next || currentRoute !== '/contact') && (
          <button
            type="button"
            className="p3r-next-btn"
            onClick={() => onNavigate(next?.route ?? '/contact')}
            onMouseEnter={() => playSfx('hover')}
          >
            <span className="p3r-next-inner">
              {next ? (
                <>
                  <span className="p3r-next-word">NEXT</span>
                  <span>{next.label}</span>
                </>
              ) : (
                <span>SEND A MESSAGE</span>
              )}
              <ArchiveIcon name="chevron-right" size={16} />
            </span>
          </button>
        )}
      </footer>
    </div>
  );
};
