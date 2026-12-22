import { useState, useCallback, useEffect, useRef, type FC } from 'react';
import { MENU_ITEMS, type MenuItemConfig } from '../../data/menuConfig';
import { useMenuNavigation } from '../../hooks/useMenuNavigation';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArcNavigation } from './ArcNavigation';
import { MenuBriefing } from './MenuBriefing';
import { MenuMoon } from './MenuMoon';
import { CalendarHud } from '../hud/CalendarHud';
import { MusicControl } from '../hud/MusicControl';
import { SystemGearButton } from '../hud/SystemGearButton';
import { CharacterBackdrop } from '../shared/CharacterBackdrop';
import { SeaOfSouls } from '../shared/SeaOfSouls';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { PERSONA_CHARACTERS } from '../../config/personaAssets';
import { getCutout } from '../../lib/cutout';
import '../../styles/plate.css';
import '../../styles/menu.css';

interface MainMenuProps {
  onBackToTitle: () => void;
  onNavigate?: (route: string) => void;
}

export const MainMenu: FC<MainMenuProps> = ({
  onBackToTitle,
  onNavigate,
}) => {
  const { playSfx, toggleBgm } = useAudioContext();
  const { activeIndex, activeItem, selectIndex } = useMenuNavigation();
  const rootRef = useRef<HTMLDivElement>(null);
  usePointerParallax(rootRef);
  const [isDarkHour, setIsDarkHour] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('darkHour') === 'true' || params.get('darkhour') === '1';
    } catch {
      return false;
    }
  });

  // Cut out the whole cast up front, one at a time, so no switch shows an empty scene
  useEffect(() => {
    void MENU_ITEMS.reduce<Promise<unknown>>(
      (queue, { characterId }) => queue.then(() => getCutout(PERSONA_CHARACTERS[characterId].path)),
      Promise.resolve()
    );
  }, []);

  const handleHover = useCallback(() => {
    playSfx('hover');
  }, [playSfx]);

  const handleSelect = useCallback(
    (index: number) => {
      if (index !== activeIndex) {
        playSfx('select');
        selectIndex(index);
      }
    },
    [activeIndex, selectIndex, playSfx]
  );

  const handleConfirm = useCallback(
    (item: MenuItemConfig) => onNavigate?.(item.route),
    [onNavigate]
  );

  const handleToggleDarkHour = useCallback(() => {
    setIsDarkHour((prev) => {
      const next = !prev;
      playSfx(next ? 'confirm' : 'back');
      return next;
    });
  }, [playSfx]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isDarkHour) {
          playSfx('back');
          setIsDarkHour(false);
        } else {
          playSfx('back');
          onBackToTitle();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleBgm();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const interactiveTarget = target?.closest('button, a');
        if (interactiveTarget && !interactiveTarget.classList.contains('p3r-menu-item-btn')) {
          // Let focused HUD buttons handle their own Enter / Space activation
          return;
        }
        e.preventDefault();
        handleConfirm(activeItem);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToTitle, toggleBgm, handleConfirm, activeItem, playSfx, isDarkHour]);

  return (
    <div
      ref={rootRef}
      className={`p3r-main-menu-container ${isDarkHour ? 'p3r-dark-hour-active' : ''}`}
      role="main"
      aria-label="Main Portfolio Menu"
    >
      <CharacterBackdrop characterId={activeItem.characterId}>
        {/* Its own moon is kept below the frame: MenuMoon draws the only one */}
        <SeaOfSouls mode="overlay" moon={[0.78, -1]} horizon={0.18} intensity={0.6} motes={200} />
        <MenuMoon darkHourActive={isDarkHour} onToggleDarkHour={handleToggleDarkHour} />
      </CharacterBackdrop>

      <div className="p3r-menu-plane" aria-hidden="true" />
      <h1 className="sr-only">Main menu</h1>

      <div className="p3r-hud-top-left">
        <MusicControl />
        {onNavigate && <SystemGearButton variant="menu" onNavigate={onNavigate} />}
      </div>

      <div className="p3r-menu-status-hud">
        <CalendarHud darkHourActive={isDarkHour} />
      </div>

      <MenuBriefing item={activeItem} />

      <ArcNavigation
        items={MENU_ITEMS}
        activeIndex={activeIndex}
        onSelectIndex={handleSelect}
        onConfirm={handleConfirm}
        onHover={handleHover}
      />
    </div>
  );
};
