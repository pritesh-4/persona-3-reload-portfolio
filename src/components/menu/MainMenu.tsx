import { useState, useCallback, useEffect, useRef, type FC } from 'react';
import { MENU_ITEMS, type MenuItemConfig } from '../../data/menuConfig';
import { useMenuNavigation } from '../../hooks/useMenuNavigation';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArcNavigation } from './ArcNavigation';
import { MenuBriefing } from './MenuBriefing';
import { CalendarHud } from '../hud/CalendarHud';
import { MusicControl } from '../hud/MusicControl';
import { SystemGearButton } from '../hud/SystemGearButton';
import { CharacterBackdrop } from '../shared/CharacterBackdrop';
import { SeaOfSouls } from '../shared/SeaOfSouls';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { PERSONA_BACKGROUNDS, PERSONA_CHARACTERS } from '../../config/personaAssets';
import { MENU_SECTION_ART_CONFIG, DARK_HOUR_THEME_OVERRIDE } from '../../config/menuArtConfig';
import '../../styles/menu.css';

interface MainMenuProps {
  onBackToTitle: () => void;
  onNavigate?: (route: string) => void;
}

const PRELOAD_ASSETS = [
  PERSONA_BACKGROUNDS.keyArt.path,
  PERSONA_BACKGROUNDS.mainVisual.path,
  PERSONA_BACKGROUNDS.promoGroup.path,
  PERSONA_BACKGROUNDS.titleComposition.path,
  PERSONA_CHARACTERS.makoto.path,
  PERSONA_CHARACTERS.aigis.path,
  PERSONA_CHARACTERS.akihiko.path,
  PERSONA_CHARACTERS.mitsuru.path,
  PERSONA_CHARACTERS.shinjiro.path,
  PERSONA_CHARACTERS.fuuka.path,
  PERSONA_CHARACTERS.yukari.path,
  PERSONA_CHARACTERS.koromaru.path,
];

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

  // Preload all high-res background images and character cutouts on mount
  useEffect(() => {
    PRELOAD_ASSETS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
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

  // Determine current art direction configuration based on active section and Dark Hour state
  const artConfig =
    MENU_SECTION_ART_CONFIG[activeItem.id] || MENU_SECTION_ART_CONFIG.persona;

  const effectiveBgPath = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.bgPath
    : artConfig.bgPath;

  const effectiveBgPosDesktop = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.bgPositionDesktop
    : artConfig.bgPositionDesktop;

  const effectiveBgPosMobile = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.bgPositionMobile
    : artConfig.bgPositionMobile;

  const effectiveBgScale = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.bgScale
    : artConfig.bgScale;

  const effectiveBgFilter = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.bgFilter
    : artConfig.bgFilter;

  const effectiveGradientOverlay = isDarkHour
    ? DARK_HOUR_THEME_OVERRIDE.gradientOverlay
    : artConfig.gradientOverlay;

  return (
    <div
      ref={rootRef}
      className={`p3r-main-menu-container ${isDarkHour ? 'p3r-dark-hour-active' : ''}`}
      role="main"
      aria-label="Main Portfolio Menu"
    >
      <CharacterBackdrop
        characterId={activeItem.characterId}
        selectionId={isDarkHour ? 'dark-hour' : activeItem.id}
        backgroundPath={effectiveBgPath}
        bgPositionDesktop={effectiveBgPosDesktop}
        bgPositionMobile={effectiveBgPosMobile}
        bgFilter={effectiveBgFilter}
        bgScale={effectiveBgScale}
        gradientOverlay={effectiveGradientOverlay}
        atmosphere={
          <SeaOfSouls mode="overlay" moon={[0.56, 0.8]} horizon={0.18} intensity={0.9} motes={200} />
        }
      />

      <div className="p3r-menu-plane" aria-hidden="true" />
      <h1 className="sr-only">Main menu</h1>

      <div className="p3r-hud-top-left">
        <MusicControl variant="compact" className="p3r-music-toggle--inline" />
        {onNavigate && <SystemGearButton variant="menu" onNavigate={onNavigate} />}
      </div>

      <div className="p3r-menu-status-hud">
        <CalendarHud darkHourActive={isDarkHour} onToggleDarkHour={handleToggleDarkHour} />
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
