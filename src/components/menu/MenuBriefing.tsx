import { type FC } from 'react';
import { type MenuItemConfig } from '../../data/menuConfig';

/** Tells the visitor what the highlighted section holds before they open it. */
export const MenuBriefing: FC<{ item: MenuItemConfig }> = ({ item }) => (
  <div key={item.id} className="p3r-briefing">
    <h2>{item.sublabel}</h2>
    <p>{item.description}</p>
  </div>
);
