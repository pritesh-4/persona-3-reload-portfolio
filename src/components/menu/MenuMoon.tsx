import { type FC } from 'react';
import { moonPath, moonPhase } from '../../lib/moon';

interface MenuMoonProps {
  darkHourActive: boolean;
  onToggleDarkHour: () => void;
}

/** Tonight's real moon, behind the character. Pressing it switches the hidden Dark Hour. */
export const MenuMoon: FC<MenuMoonProps> = ({ darkHourActive, onToggleDarkHour }) => {
  const moon = moonPhase(new Date());

  return (
    <button
      type="button"
      className="p3r-menu-moon"
      onClick={onToggleDarkHour}
      aria-pressed={darkHourActive}
      aria-label={`${moon.name}. ${darkHourActive ? 'Leave' : 'Enter'} the Dark Hour`}
    >
      <svg viewBox="2 2 20 20" aria-hidden="true">
        <filter id="p3r-moon-seas" x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="4" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -2.5" />
          <feComposite in="SourceGraphic" operator="in" result="seas" />
          <feComposite in="SourceGraphic" in2="seas" operator="in" />
        </filter>
        <circle cx="12" cy="12" r="10" className="p3r-menu-moon-dark" />
        <path d={moonPath(moon.fraction)} className="p3r-menu-moon-lit" />
        <path d={moonPath(moon.fraction)} className="p3r-menu-moon-seas" filter="url(#p3r-moon-seas)" />
      </svg>
    </button>
  );
};
