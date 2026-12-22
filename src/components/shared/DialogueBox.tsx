import { useEffect, useState, type FC } from 'react';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { useAudioContext } from '../../hooks/useAudioContext';
import { ArchiveIcon } from './ArchiveIcons';
import '../../styles/dialogue.css';

interface DialogueBoxProps {
  speaker: string;
  /** Existing copy, one beat per line. Never invent text here. */
  beats: readonly string[];
  className?: string;
}

const CHAR_MS = 16;

/**
 * P3R conversation box: speaker plate, typewriter line, arrow to advance.
 * Click or Enter finishes the line, then moves to the next beat.
 * Under reduced motion every line shows in full at once.
 */
export const DialogueBox: FC<DialogueBoxProps> = ({ speaker, beats, className = '' }) => {
  const motionAllowed = useMotionAllowed();
  const { playSfx } = useAudioContext();
  const [beat, setBeat] = useState(0);
  const [chars, setChars] = useState(0);

  const line = beats[beat] ?? '';
  const shown = motionAllowed ? Math.min(chars, line.length) : line.length;
  const typing = shown < line.length;
  const last = beat === beats.length - 1;

  useEffect(() => {
    if (!motionAllowed) return;
    const id = window.setInterval(() => {
      setChars((c) => {
        if (c >= line.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, CHAR_MS);
    return () => window.clearInterval(id);
  }, [line, motionAllowed]);

  const advance = () => {
    if (typing) {
      setChars(line.length);
      return;
    }
    playSfx('select');
    setBeat((b) => (last ? 0 : b + 1));
    setChars(0);
  };

  return (
    <div className={`p3r-dialogue ${className}`}>
      <span className="p3r-dialogue-speaker">
        <span>{speaker}</span>
      </span>
      <button
        type="button"
        className="p3r-dialogue-box"
        onClick={advance}
        aria-label={typing ? 'Show the full line' : last ? 'Replay from the first line' : 'Next line'}
      >
        <span className="p3r-dialogue-text" aria-hidden="true">
          {line.slice(0, shown)}
          <span className="p3r-dialogue-ghost">{line.slice(shown)}</span>
        </span>
        <span className="p3r-dialogue-footer" aria-hidden="true">
          <span className="p3r-dialogue-progress">
            {beat + 1}/{beats.length}
          </span>
          <span className={`p3r-dialogue-next ${typing ? 'is-waiting' : ''}`}><ArchiveIcon name={last ? 'reset' : 'chevron-down'} size={18} /></span>
        </span>
      </button>
      {/* Screen readers get every line at once, not the typing animation. */}
      <div className="sr-only">
        {beats.map((b) => (
          <p key={b}>{b}</p>
        ))}
      </div>
    </div>
  );
};
