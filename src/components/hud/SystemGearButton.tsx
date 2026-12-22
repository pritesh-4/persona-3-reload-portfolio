import { type FC } from 'react';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useExploration } from '../../hooks/useExploration';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import '../../styles/hud.css';

interface SystemGearButtonProps {
  onNavigate: (route: string) => void;
  active?: boolean;
  variant?: 'menu' | 'header';
}

export const SystemGearButton: FC<SystemGearButtonProps> = ({
  onNavigate,
  active = false,
  variant = 'menu',
}) => {
  const { playSfx } = useAudioContext();
  const { visited, count } = useExploration();
  const isNew = count > 0 && !active && !visited.includes('/system');

  const handleClick = () => {
    if (active) return;
    if (variant === 'header') {
      playSfx('select');
    }
    onNavigate('/system');
  };

  return (
    <button
      type="button"
      className={`p3r-system-gear-btn p3r-system-gear--${variant} ${active ? 'active' : ''}`}
      onClick={handleClick}
      onMouseEnter={() => playSfx('hover')}
      aria-label={`System settings and audio${isNew ? ' (not opened yet)' : ''}`}
      aria-current={active ? 'page' : undefined}
      title="Settings and audio"
    >
      <span className="p3r-system-gear-icon" aria-hidden="true">
        <ArchiveIcon name="gear" size={16} />
      </span>
      <span className="p3r-system-gear-label">SYSTEM</span>
      {isNew && <span className="p3r-new-dot" aria-hidden="true" />}
    </button>
  );
};
