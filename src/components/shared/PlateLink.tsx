import { type FC, type ReactNode } from 'react';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArchiveIcon } from './ArchiveIcons';

interface PlateLinkProps {
  href: string;
  children: ReactNode;
  /** The white plate button, for the main action of a page. */
  button?: boolean;
  onSelect?: () => void;
}

/** External link. Opens in a new tab, except mail links. */
export const PlateLink: FC<PlateLinkProps> = ({ href, children, button, onSelect }) => {
  const { playSfx } = useAudioContext();
  const external = !href.startsWith('mailto:');
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={button ? 'pl-button' : 'pl-link'}
      onClick={() => {
        playSfx('confirm');
        onSelect?.();
      }}
      onMouseEnter={() => playSfx('hover')}
    >
      <span>
        {children}
        <ArchiveIcon name={external ? 'arrow-up-right' : 'mail'} size={18} />
      </span>
    </a>
  );
};
