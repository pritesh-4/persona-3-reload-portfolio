import { type CSSProperties, type FC } from 'react';
import { type MenuItemConfig } from '../../data/menuConfig';
import { MENU_SECTION_ART_CONFIG } from '../../config/menuArtConfig';

/** Tells the visitor what the highlighted section holds before they open it. */
export const MenuBriefing: FC<{ item: MenuItemConfig }> = ({ item }) => {
  const accent = (MENU_SECTION_ART_CONFIG[item.id] ?? MENU_SECTION_ART_CONFIG.persona).accentColor;

  return (
    <div
      key={item.id}
      className="p3r-briefing"
      style={{ '--briefing-accent': accent } as CSSProperties}
    >
      <h2 className="p3r-briefing-title">{item.sublabel}</h2>
      <p className="p3r-briefing-text">{item.description}</p>
    </div>
  );
};
