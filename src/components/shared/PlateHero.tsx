import { type FC, type ReactNode } from 'react';
import { PERSONA_CHARACTERS } from '../../config/personaAssets';
import { useCutout } from '../../hooks/useCutout';
import { Waterline } from './Waterline';

interface PlateHeroProps {
  title: string;
  /** Key of PERSONA_CHARACTERS: who stands on this page. */
  characterId: string;
  lead: string;
  children?: ReactNode;
}

/** Opens a page: its title in the water, and its character on a slanted panel. */
export const PlateHero: FC<PlateHeroProps> = ({ title, characterId, lead, children }) => {
  const art = useCutout(PERSONA_CHARACTERS[characterId].path);

  return (
    <section className="pl-hero" aria-label="Introduction">
      <div className="pl-hero-art" aria-hidden="true">
        <div className="pl-hero-panel">{art && <img src={art} alt="" decoding="async" />}</div>
      </div>
      <div className="pl-wrap pl-hero-copy">
        <h1 className="pl-hero-title">{title}</h1>
        <p className="pl-hero-lead">{lead}</p>
        {children}
      </div>
      <Waterline />
    </section>
  );
};
