import { useCallback, useEffect, useRef, type FC, type ReactNode } from 'react';
import { ALL_MENU_DESTINATIONS, MENU_ITEMS } from '../../data/menuConfig';
import { MusicControl } from '../hud/MusicControl';
import { SystemGearButton } from '../hud/SystemGearButton';
import { CalendarHud } from '../hud/CalendarHud';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useExploration } from '../../hooks/useExploration';
import { nextUnvisited } from '../../lib/nextSection';
import '../../styles/plate.css';

const sentenceCase = (label: string) => label[0] + label.slice(1).toLowerCase();

const ROUTES = ALL_MENU_DESTINATIONS.map((d) => d.route);

interface PlateLayoutProps {
  title: string;
  currentRoute: string;
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
  /** Where the arrow and Escape lead, when that is not the menu. */
  backLabel?: string;
  /** The button at the end, when it is not the next unopened section. */
  next?: { name: string; route: string };
  children: ReactNode;
}

/** Page shell of the plate system (DESIGN.md). */
export const PlateLayout: FC<PlateLayoutProps> = ({
  title,
  currentRoute,
  onNavigate,
  onBackToMenu,
  backLabel = 'Back to menu',
  next: nextOverride,
  children,
}) => {
  const { toggleBgm, playSfx } = useAudioContext();
  const { visited, count } = useExploration();
  const activeRef = useRef<HTMLButtonElement>(null);

  const unopenedNext = ALL_MENU_DESTINATIONS.find((d) => d.route === nextUnvisited(ROUTES, visited, currentRoute));
  const named = nextOverride ?? (unopenedNext && { name: sentenceCase(unopenedNext.label), route: unopenedNext.route });
  const next =
    named
      ? { label: `Next: ${named.name}`, route: named.route }
      : currentRoute !== '/contact'
        ? { label: 'Send a message', route: '/contact' }
        : { label: 'Back to the start', route: '/about' };

  const handleBack = useCallback(() => {
    playSfx('back');
    onBackToMenu();
  }, [playSfx, onBackToMenu]);

  // On phones the section list scrolls sideways; keep the current one in view.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('[role="dialog"]')) return;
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
    <div className="pl-page" role="region" aria-label={`${title} screen`}>
      <a href="#main" className="p3r-skip-link">Skip to main content</a>

      <header className="pl-header">
        <button type="button" className="pl-back" onClick={handleBack} aria-label={backLabel} title={backLabel}>
          <svg viewBox="0 0 30 18" width="30" height="18" aria-hidden="true">
            <path d="M10 0 0 9l10 9h5L8.3 11.6H30V6.4H8.3L15 0Z" />
          </svg>
        </button>

        <nav className="pl-nav" aria-label="Sections">
          {MENU_ITEMS.map((item) => {
            const active = item.route === currentRoute;
            const unopened = count > 0 && !active && !visited.includes(item.route);
            return (
              <button
                key={item.id}
                ref={active ? activeRef : undefined}
                type="button"
                className="pl-nav-item"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  if (active) return;
                  playSfx('select');
                  onNavigate(item.route);
                }}
                onMouseEnter={() => playSfx('hover')}
              >
                <span>{item.label}</span>
                {unopened && <span className="sr-only"> (not opened yet)</span>}
                {unopened && <i className="pl-nav-mark" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        <div className="pl-tools">
          <MusicControl />
          <SystemGearButton variant="header" active={currentRoute === '/system'} onNavigate={onNavigate} />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="pl-main">
        {children}

        <footer className="pl-end">
          <div className="pl-wrap pl-end-row">
            <button
              type="button"
              className="pl-button pl-button--large"
              onClick={() => onNavigate(next.route)}
              onMouseEnter={() => playSfx('hover')}
            >
              <span>
                {next.label}
                <ArchiveIcon name="chevron-right" size={20} />
              </span>
            </button>
            <CalendarHud variant="compact" />
          </div>
        </footer>
      </main>
    </div>
  );
};
