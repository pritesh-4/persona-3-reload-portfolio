import { pagePortal } from '../shared/pagePortal';
import { useEffect, useCallback, type FC } from 'react';
import { useAudioContext } from '../../hooks/useAudioContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ArchiveIcon } from '../shared/ArchiveIcons';

/**
 * Fullscreen inspection overlay for QUEST dossier capture galleries.
 * Keyboard: Escape closes, ArrowLeft/ArrowRight navigate. Backdrop click
 * closes. Images are always the real captures declared in projectsData.
 */

interface CaptureLightboxProps {
  captures: Array<{ src: string; alt: string }>;
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export const CaptureLightbox: FC<CaptureLightboxProps> = ({
  captures,
  index,
  onClose,
  onNavigate,
}) => {
  const { playSfx } = useAudioContext();
  const isOpen = index !== null && captures.length > 0;
  const trapRef = useFocusTrap<HTMLDivElement>(isOpen);

  const goPrev = useCallback(() => {
    if (index === null) return;
    playSfx('select');
    onNavigate((index - 1 + captures.length) % captures.length);
  }, [index, captures.length, onNavigate, playSfx]);

  const goNext = useCallback(() => {
    if (index === null) return;
    playSfx('select');
    onNavigate((index + 1) % captures.length);
  }, [index, captures.length, onNavigate, playSfx]);

  useEffect(() => {
    if (!isOpen) return;
    // Capture-phase listener: closes the lightbox and swallows the keydown so
    // PlateLayout's global Escape handler cannot also fire back-to-menu.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        playSfx('back');
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen, onClose, goPrev, goNext, playSfx]);

  if (!isOpen || index === null) return null;

  const capture = captures[index];

  return pagePortal(
    <div
      ref={trapRef}
      className="qc-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={capture.alt}
      onClick={() => {
        playSfx('back');
        onClose();
      }}
    >
      <div className="qc-lightbox-stage" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="qc-lightbox-btn qc-lightbox-close"
          aria-label="Close picture"
          onClick={() => {
            playSfx('back');
            onClose();
          }}
        >
          <ArchiveIcon name="close" size={22} />
        </button>

        <figure>
          <img src={capture.src} alt={capture.alt} decoding="async" />
          <figcaption>{capture.alt}</figcaption>
        </figure>

        {captures.length > 1 && (
          <div className="qc-lightbox-nav">
            <button type="button" className="qc-lightbox-btn" aria-label="Previous picture" onClick={goPrev}>
              <ArchiveIcon name="chevron-left" size={22} />
            </button>
            <span>
              {index + 1} of {captures.length}
            </span>
            <button type="button" className="qc-lightbox-btn" aria-label="Next picture" onClick={goNext}>
              <ArchiveIcon name="chevron-right" size={22} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
