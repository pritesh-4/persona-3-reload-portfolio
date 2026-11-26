export interface MenuItemConfig {
  id: string;
  label: string;
  sublabel: string;
  description: string;
  icon: string;
  route: string;
  characterId: string;
  bgKey: string;
}

/**
 * Primary 7 destinations positioned along the curved arc menu (001–007).
 * Kept at exactly 7 items to preserve verified Bézier plate spacing across desktop & mobile.
 */
export const MENU_ITEMS: MenuItemConfig[] = [
  {
    id: 'persona',
    label: 'PERSONA',
    sublabel: 'IDENTITY & PROFILE',
    description: 'View developer identity, background story, and personal philosophy. Discover the person behind the code.',
    icon: '♠',
    route: '/about',
    characterId: 'makoto',
    bgKey: 'keyArt',
  },
  {
    id: 'item',
    label: 'SKILL',
    sublabel: 'TECHNICAL TOOLKIT & COMPETENCIES',
    description: 'Explore the programming languages, frameworks, AI technologies and tools used across my projects.',
    icon: '◈',
    route: '/tools',
    characterId: 'aigis',
    bgKey: 'keyArt',
  },
  {
    id: 'equip',
    label: 'EQUIP',
    sublabel: 'EXPERIENCE & QUALIFICATIONS',
    description: 'Review professional experience, education, certifications, and career progression timeline.',
    icon: '⚔',
    route: '/resume',
    characterId: 'akihiko',
    bgKey: 'promoGroup',
  },
  {
    id: 'experience',
    label: 'EXPERIENCE',
    sublabel: 'PROFESSIONAL EXPERIENCE & ACHIEVEMENTS',
    description: 'Explore industry AI engineering, open-source participation, hackathon leadership, scientific research, and pursuits.',
    icon: '★',
    route: '/experience',
    characterId: 'mitsuru',
    bgKey: 'mainVisual',
  },
  {
    id: 'quest',
    label: 'QUEST',
    sublabel: 'PROJECT ARCHIVE & MISSION DOSSIERS',
    description: 'Inspect flagship software systems, AI orchestration tools, and independent research mission dossiers.',
    icon: '✦',
    route: '/projects',
    characterId: 'junpei',
    bgKey: 'promoGroup',
  },
  {
    id: 'stats',
    label: 'STATS',
    sublabel: 'DEVELOPER PERFORMANCE',
    description: 'Analyze development metrics, contribution activity, language distribution, and growth indicators.',
    icon: '◆',
    route: '/stats',
    characterId: 'fuuka',
    bgKey: 'keyArt',
  },
  {
    id: 'social',
    label: 'SOCIAL LINK',
    sublabel: 'COMMUNICATION',
    description: 'Connect through social platforms, professional networks, and direct communication channels.',
    icon: '♥',
    route: '/contact',
    characterId: 'yukari',
    bgKey: 'keyArt',
  },
];

/**
 * Section 008 (SYSTEM) exposed via a persistent compact HUD gear shortcut and Command Terminal
 * so all 8 canonical destinations remain one interaction away while the arc stays at 7 plates.
 */
export const SYSTEM_MENU_ITEM: MenuItemConfig = {
  id: 'system',
  label: 'SYSTEM',
  sublabel: 'SETTINGS & AUDIO',
  description: 'Configure audio preferences, visual settings, and system information for the portfolio interface.',
  icon: '⚙',
  route: '/system',
  characterId: 'koromaru',
  bgKey: 'keyArt',
};

export const ALL_MENU_DESTINATIONS: MenuItemConfig[] = [
  ...MENU_ITEMS,
  SYSTEM_MENU_ITEM,
];

// Route to canonical screen art identity mapping
export const ROUTE_TO_SCREEN_ID: Record<string, string> = {
  '/about': 'persona',
  '/tools': 'item',
  '/skills': 'item',
  '/resume': 'equip',
  '/experience': 'experience',
  '/stats': 'stats',
  '/projects': 'quest',
  '/contact': 'social',
  '/system': 'system',
};
