import { type FC, type ReactNode } from 'react';
import { CutoutPortrait } from './CutoutPortrait';
import { PERSONA_CHARACTERS } from '../../config/personaAssets';

interface StagePortraitProps {
  characterId: string;
  alt: string;
  /** Accessible name of the whole card. */
  label: string;
  caption: readonly [string, string];
  children?: ReactNode;
}

/** Character cutout in a slanted window, with two colour slabs behind it. */
export const StagePortrait: FC<StagePortraitProps> = ({ characterId, alt, label, caption, children }) => (
  <div className="p3r-portrait" role="group" aria-label={label}>
    <span className="p3r-portrait-slab" aria-hidden="true" />
    <div className="p3r-portrait-window">
      <CutoutPortrait src={PERSONA_CHARACTERS[characterId].path} alt={alt} className="p3r-portrait-img" />
    </div>
    {children}
    <div className="p3r-portrait-caption">
      <span>{caption[0]}</span>
      <span>{caption[1]}</span>
    </div>
  </div>
);
