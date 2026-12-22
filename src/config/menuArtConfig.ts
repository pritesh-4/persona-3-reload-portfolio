import { PERSONA_BACKGROUNDS } from './personaAssets';

/**
 * Main menu art direction. The scene behind the cast (clouds, moon, water) is
 * the same for every section, so only the character changes. menuConfig.ts says
 * who stands there; colours come from the theme tokens (menu.css).
 */

/** Only the clouds along the top of this picture are shown. */
export const MENU_SKY = PERSONA_BACKGROUNDS.promoGroup.path;

/** Portraits whose head is off-centre, moved sideways by a share of their width. */
export const CHARACTER_SHIFT: Record<string, number> = {
  shinjiro: 0.08,
};
