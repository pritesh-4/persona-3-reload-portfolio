import { ALL_MENU_DESTINATIONS } from '../data/menuConfig';

/**
 * Per-route document metadata.
 *
 * The single-page app replaces the whole view on navigation, so the static
 * `<title>` and description in `index.html` would otherwise stay identical on
 * every screen. Each destination gets its own tab title (and description) so
 * history entries, bookmarks, and assistive tooling can tell the screens apart.
 */

export interface PageMeta {
  title: string;
  description: string;
}

const SITE_NAME = 'Pritesh Jena';

const DEFAULT_DESCRIPTION =
  'Interactive developer portfolio of Pritesh Jena, inspired by Persona 3 Reload (ATLUS / SEGA). Explore technical skills, project missions, GitHub telemetry, and experience through an authentic game UI.';

const STATIC_META: Record<string, PageMeta> = {
  '/': {
    title: `${SITE_NAME} — Persona 3 Reload Developer Portfolio`,
    description: DEFAULT_DESCRIPTION,
  },
  '/menu': {
    title: `Main Menu — ${SITE_NAME}`,
    description:
      'Enter the Persona 3 Reload portfolio hub: open a dossier or run the command terminal.',
  },
};

// The seven arc destinations plus the SYSTEM shortcut, keyed by route.
const MENU_META: Record<string, PageMeta> = Object.fromEntries(
  ALL_MENU_DESTINATIONS.map((item) => [
    item.route,
    {
      title: `${item.label} — ${SITE_NAME}`,
      description: item.description,
    },
  ])
);

const NOT_FOUND: PageMeta = {
  title: `404 // Dark Hour Anomaly — ${SITE_NAME}`,
  description:
    'This route is not part of the Persona 3 Reload portfolio. Return to the main menu to continue.',
};

export function pageMetaFor(pathname: string): PageMeta {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return STATIC_META[normalized] ?? MENU_META[normalized] ?? NOT_FOUND;
}
