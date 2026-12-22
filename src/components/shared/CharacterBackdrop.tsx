import { useEffect, useState, type CSSProperties, type FC, type ReactNode } from 'react';
import { PERSONA_CHARACTERS } from '../../config/personaAssets';
import { CHARACTER_SHIFT, MENU_SKY } from '../../config/menuArtConfig';
import { getCutout } from '../../lib/cutout';
import { Waterline } from './Waterline';

interface CharacterBackdropProps {
  characterId: string;
  /** Placed between the sky and the character (the sea and the moon). */
  children?: ReactNode;
}

/** The right side of the main menu: one night scene, with the section's character standing in the water. */
export const CharacterBackdrop: FC<CharacterBackdropProps> = ({ characterId, children }) => {
  // The last character stays until the next one is ready, so the scene is never empty
  const [shown, setShown] = useState<{ id: string; src: string } | null>(null);

  useEffect(() => {
    let alive = true;
    getCutout(PERSONA_CHARACTERS[characterId].path).then((src) => {
      if (alive && src) setShown({ id: characterId, src });
    });
    return () => {
      alive = false;
    };
  }, [characterId]);

  return (
    <div className="p3r-character-backdrop">
      <div className="p3r-backdrop-sky" aria-hidden="true">
        <div style={{ backgroundImage: `url("${MENU_SKY}")` }} />
      </div>

      {children}

      {shown && (
        <div
          className="p3r-backdrop-char-stage"
          style={{ '--shift': CHARACTER_SHIFT[shown.id] ?? 0 } as CSSProperties}
          aria-hidden="true"
        >
          <img key={shown.id} src={shown.src} alt="" className="p3r-backdrop-char-img" decoding="async" />
        </div>
      )}
      <Waterline />
    </div>
  );
};
