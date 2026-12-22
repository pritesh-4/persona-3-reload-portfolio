import { useCallback, useEffect, type FC } from 'react';
import { DEVELOPER_STATUS } from '../../data/developerStatusData';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ArchiveIcon } from '../shared/ArchiveIcons';
import { PlateTags } from '../shared/PlateEntry';
import '../../styles/plate.css';
import '../../styles/hud.css';

interface DeveloperStatusPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

export const DeveloperStatusPanel: FC<DeveloperStatusPanelProps> = ({ isOpen, onClose, onNavigate }) => {
  const { playSfx } = useAudioContext();
  const trapRef = useFocusTrap<HTMLDivElement>(isOpen);

  const handleClose = useCallback(() => {
    playSfx('back');
    onClose();
  }, [playSfx, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      handleClose();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const { currentlyBuilding, currentlyExploring, technicalFocus, availability, lastUpdated } = DEVELOPER_STATUS;

  return (
    <div
      ref={trapRef}
      className="p3r-status"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-status-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="p3r-status-plate">
        <button type="button" className="p3r-status-close" onClick={handleClose} aria-label="Close">
          <ArchiveIcon name="close" size={22} />
        </button>
        <h2 id="dev-status-title">What I’m doing now</h2>
        <p className="p3r-status-updated">Updated {lastUpdated}</p>

        <h3>Building {currentlyBuilding.project}</h3>
        <p>{currentlyBuilding.description}</p>
        <button
          type="button"
          className="pl-link"
          onClick={() => {
            onClose();
            onNavigate(`/projects?mission=${currentlyBuilding.missionId}`);
          }}
        >
          See the project
        </button>

        <h3>Exploring</h3>
        <ul>
          {currentlyExploring.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h3>{availability.label}</h3>
        <p>{availability.notes}</p>

        <PlateTags label="Focus" items={technicalFocus} />
      </div>
    </div>
  );
};
