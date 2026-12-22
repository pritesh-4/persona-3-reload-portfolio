import { type FC, type ReactNode } from 'react';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArchiveIcon, type ArchiveIconName } from './ArchiveIcons';

interface PlateRowProps {
  name: ReactNode;
  children?: ReactNode;
  id?: string;
  compact?: boolean;
  icon?: ArchiveIconName;
  /** Opens in a new tab. Without it the row is a button. */
  href?: string;
  onSelect?: () => void;
}

/** One line to pick on the deep field. Pointing at it turns it into a white plate. */
export const PlateRow: FC<PlateRowProps> = ({ name, children, id, compact, icon, href, onSelect }) => {
  const { playSfx } = useAudioContext();
  const shared = {
    id,
    className: `pl-row ${compact ? 'pl-row--compact' : ''}`,
    onClick: onSelect,
    onMouseEnter: () => playSfx('hover'),
  };
  const content = (
    <>
      <span className="pl-row-name">{name}</span>
      <span className="pl-row-text">{children}</span>
      <ArchiveIcon name={icon ?? (href ? 'arrow-up-right' : 'chevron-right')} size={compact ? 26 : 32} className="pl-row-icon" />
    </>
  );

  return (
    <li>
      {href ? (
        <a {...shared} href={href} target="_blank" rel="noopener noreferrer">{content}</a>
      ) : (
        <button {...shared} type="button">{content}</button>
      )}
    </li>
  );
};
