export interface MenuItemConfig {
  id: string;
  label: string;
  sublabel: string;
  description: string;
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
    description: 'Who I am, what I study, and how I approach the work.',
    route: '/about',
    characterId: 'makoto',
    bgKey: 'keyArt',
  },
  {
    id: 'item',
    label: 'SKILL',
    sublabel: 'TECHNICAL TOOLKIT',
    description: 'The languages, frameworks and AI tools I use, and which projects used them.',
    route: '/tools',
    characterId: 'aigis',
    bgKey: 'keyArt',
  },
  {
    id: 'equip',
    label: 'EQUIP',
    sublabel: 'EDUCATION & RESUME',
    description: 'My degree at NIT Rourkela, my resume, and the projects in order.',
    route: '/resume',
    characterId: 'akihiko',
    bgKey: 'promoGroup',
  },
  {
    id: 'experience',
    label: 'EXPERIENCE',
    sublabel: 'WORK, COMMUNITY & RESEARCH',
    description: 'AI engineering at HoardSpace, open source, hackathons and research.',
    route: '/experience',
    characterId: 'mitsuru',
    bgKey: 'mainVisual',
  },
  {
    id: 'quest',
    label: 'QUEST',
    sublabel: 'PROJECT ARCHIVE',
    description: 'Seven project dossiers: the problem, the architecture, and what is still unfinished.',
    route: '/projects',
    characterId: 'shinjiro',
    bgKey: 'promoGroup',
  },
  {
    id: 'stats',
    label: 'STATS',
    sublabel: 'GITHUB ACTIVITY',
    description: 'Live GitHub numbers and a calendar of what I built when.',
    route: '/stats',
    characterId: 'fuuka',
    bgKey: 'keyArt',
  },
  {
    id: 'social',
    label: 'SOCIAL LINK',
    sublabel: 'CONTACT',
    description: 'Email me, or find me on GitHub, LinkedIn and X.',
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
  description: 'Volume, sound effects, reduced motion and artwork intensity.',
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
