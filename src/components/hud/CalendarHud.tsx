import { useEffect, useState, type FC } from 'react';
import { isDarkHour, moonPhase } from '../../lib/moon';
import { useExploration } from '../../hooks/useExploration';
import '../../styles/hud.css';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

/** Lit share of the moon as an SVG path (northern-hemisphere view). */
function moonPath(fraction: number): string {
  const k = Math.cos(2 * Math.PI * fraction); // 1 at new moon, -1 at full
  const rx = (Math.abs(k) * 10).toFixed(2);
  const waxing = fraction < 0.5;
  const crescent = k > 0;
  const outer = waxing ? 1 : 0;
  const terminator = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M12 2 A10 10 0 0 ${outer} 12 22 A${rx} 10 0 0 ${terminator} 12 2 Z`;
}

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
  /** Menu only: the hidden Dark Hour theme, switched by pressing the moon. */
  darkHourActive?: boolean;
  onToggleDarkHour?: () => void;
}

/**
 * The P3R date block: today's real date, weekday, moon phase and the Dark Hour.
 * Also shows the visitor's compendium progress.
 */
export const CalendarHud: FC<CalendarHudProps> = ({
  variant = 'full',
  darkHourActive = false,
  onToggleDarkHour,
}) => {
  const now = useNow();
  const { count, total } = useExploration();
  const moon = moonPhase(now);
  const darkHour = darkHourActive || isDarkHour(now);
  const month = String(now.getMonth() + 1);
  const day = String(now.getDate()).padStart(2, '0');
  const weekday = WEEKDAYS[now.getDay()];

  const size = variant === 'full' ? 40 : 20;
  const moonFace = (
    <>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <circle cx="12" cy="12" r="10" className="p3r-moon-dark" />
        <path d={moonPath(moon.fraction)} className="p3r-moon-lit" />
      </svg>
      {variant === 'full' && (
        <span className="p3r-calendar-phase">{darkHour ? 'DARK HOUR' : moon.name.toUpperCase()}</span>
      )}
    </>
  );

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

      {onToggleDarkHour ? (
        <button
          type="button"
          className="p3r-calendar-moon p3r-calendar-moon--btn"
          onClick={onToggleDarkHour}
          aria-pressed={darkHourActive}
          aria-label={`${moon.name}. ${darkHourActive ? 'Leave' : 'Enter'} the Dark Hour`}
        >
          {moonFace}
        </button>
      ) : (
        <div className="p3r-calendar-moon" aria-hidden="true">
          {moonFace}
        </div>
      )}

      <div className="p3r-compendium" aria-hidden="true">
        <span className="p3r-compendium-label">COMPENDIUM</span>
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
