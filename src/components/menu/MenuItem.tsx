import { type CSSProperties, type FC } from 'react';
import { type MenuItemConfig } from '../../data/menuConfig';
import '../../styles/menu.css';

interface MenuItemProps {
  item: MenuItemConfig;
  index: number;
  isActive: boolean;
  /** Not opened yet, once the visitor has started exploring. */
  isNew: boolean;
  position: { x: number; y: number; angle: number };
  onSelect: () => void;
  onConfirm: () => void;
  onHover: () => void;
}

export const MenuItem: FC<MenuItemProps> = ({
  item,
  index,
  isActive,
  isNew,
  position,
  onSelect,
  onConfirm,
  onHover,
}) => (
  <button
    type="button"
    className={`p3r-menu-item-btn ${isActive ? 'active' : ''}`}
    style={{
      transform: `translate3d(${position.x}px, ${position.y}px, 0) translateY(-50%) rotate(${position.angle}deg)`,
      '--p3r-plate-i': index,
    } as CSSProperties}
    onClick={() => {
      onSelect();
      onConfirm();
    }}
    onMouseEnter={() => {
      onHover();
      onSelect();
    }}
    onFocus={onSelect}
    role="menuitem"
    aria-label={`${item.label} - ${item.sublabel}${isNew ? ' (not opened yet)' : ''}`}
    aria-current={isActive ? 'true' : undefined}
  >
    <span className="p3r-menu-plate">
      <span className="p3r-item-label">{item.label}</span>
      {isNew && <span className="p3r-item-new" aria-hidden="true">NEW</span>}
    </span>
  </button>
);
