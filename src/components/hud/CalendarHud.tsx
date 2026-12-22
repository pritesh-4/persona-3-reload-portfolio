import { useEffect, useState, type FC } from 'react';
import { isDarkHour, moonPath, moonPhase } from '../../lib/moon';
import { useExploration } from '../../hooks/useExploration';
import '../../styles/hud.css';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

interface CalendarHudProps {
  variant?: 'full' | 'compact';
  /** Menu only: the hidden Dark Hour theme is on. */
  darkHourActive?: boolean;
}

/**
 * The P3R date block: today's real date, weekday, moon phase and the Dark Hour.
 * Also shows the visitor's compendium progress. On the menu the moon itself is
 * drawn in the scene (MenuMoon), so only its phase is named here.
 */
export const CalendarHud: FC<CalendarHudProps> = ({ variant = 'full', darkHourActive = false }) => {
  const now = useNow();
  const { count, total } = useExploration();
  const moon = moonPhase(now);
  const darkHour = darkHourActive || isDarkHour(now);
  const month = String(now.getMonth() + 1);
  const day = String(now.getDate()).padStart(2, '0');
  const weekday = WEEKDAYS[now.getDay()];

  return (
    <div
      className={`p3r-calendar p3r-calendar--${variant} ${darkHour ? 'is-dark-hour' : ''}`}
      aria-label={`${now.toDateString()}, ${moon.name}${darkHour ? ', Dark Hour' : ''}. Compendium ${count} of ${total}.`}
      role="group"
    >
      <div className="p3r-calendar-date" aria-hidden="true">
        <span className="p3r-calendar-md">
          {month}
          <span className="p3r-calendar-slash">/</span>
          {day}
        </span>
        <span className="p3r-calendar-weekday">{weekday}</span>
      </div>

      {variant === 'full' ? (
        <span className="p3r-calendar-phase" aria-hidden="true">{darkHour ? 'Dark Hour' : moon.name}</span>
      ) : (
        <svg className="p3r-calendar-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="12" cy="12" r="10" className="p3r-moon-dark" />
          <path d={moonPath(moon.fraction)} className="p3r-moon-lit" />
        </svg>
      )}

      <div className="p3r-compendium" aria-hidden="true">
        <span className="p3r-compendium-label">Compendium</span>
        <span className="p3r-compendium-bar">
          <span className="p3r-compendium-fill" style={{ transform: `scaleX(${count / total})` }} />
        </span>
        <span className="p3r-compendium-count">
          {count}/{total}
        </span>
      </div>
    </div>
  );
};
