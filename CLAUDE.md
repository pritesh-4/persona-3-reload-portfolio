# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

AGENTS.md (imported above) is the source of truth for commands, conventions, audio rules, deployment and content integrity. This file adds only the architecture that takes several files to piece together.

## Testing

There is no unit-test framework and no way to run a single test. `npm test` runs every assertion in `scripts/run-tests.mjs` (a hand-rolled `assert()` that exits 1 if any fail). To check one area, read the matching section of that script, which is split into numbered blocks: assets, data, routing/config, SEO/deploy files. Run the whole CI chain before you call work done: `npm run lint && npm run type-check && npm test && npm run build`.

## Architecture

**Provider stack** (`src/main.tsx`): `BrowserRouter` → `AudioProvider` → `MotionConfigBridge` → `App`. The router `basename` is computed at runtime from `window.location.pathname` (matches a `…persona-3-reload-portfolio…` segment, otherwise `/`), so one build serves both the GitHub Pages subpath and root domains. `MotionConfigBridge` reads `reducedMotion` from the audio context (which also holds the system settings) and passes it to Framer Motion's `MotionConfig`.

**App shell** (`src/App.tsx`) owns all cross-screen state:
- `bootCompleted`: skipped on deep links, and remembered per tab in `sessionStorage` (`p3r_boot_completed`).
- `navigateWithTransition`: every navigation goes through it. It shows `ScreenTransition` (diagonal slash), waits 300 ms, navigates, then clears the overlay after 260 ms. Pages never call `useNavigate` directly; they get `onNavigate(route)` and `onBackToMenu()` props, which also play the confirm/back/transition SFX.
- Global overlays that sit outside `<Routes>`: `CommandTerminal` (Ctrl/Cmd+K) and `DeveloperStatusPanel`.
- Extra routes not listed in AGENTS.md: `/recruiter` and `/quick-profile` → `/about` redirects (retired page, old shared links), and a `*` NotFoundPage.

**Menu data drives navigation** (`src/data/menuConfig.ts`): `MENU_ITEMS` is exactly 7 arc destinations (001–007), because the Bézier plate spacing in `ArcNavigation.tsx` is tuned for 7 (math in `docs/ARCHITECTURE.md`). SYSTEM (008) is a separate `SYSTEM_MENU_ITEM`, reached through the HUD gear and the terminal rather than the arc. `ALL_MENU_DESTINATIONS` and `ROUTE_TO_SCREEN_ID` are built from these. To add a section, update menuConfig, App.tsx routes, the three SPA fallback files, and `run-tests.mjs` together.

**Internal pages** all wrap their content in `components/layout/PlateLayout.tsx`, which supplies the header (back arrow, sections, music, settings), Esc handling and the button to the next section. They are built from `components/shared/Plate*.tsx` and `styles/plate.css`; the rules are in `DESIGN.md`. Page content comes from `src/data/*Data.ts` modules; pages hold layout only, and copy lives in data files. Keyboard navigation for the main menu is in `hooks/useMenuNavigation.ts`; `hooks/useFocusTrap.ts` handles modal focus (finale, status window, picture viewer).

**Asset resolution**: components never use raw paths. `config/personaAssets.ts` (characters, backgrounds, audio) and `config/menuArtConfig.ts` (the menu's sky and portrait framing) map keys to `public/assets/persona3/...`. Menu items name their character by `characterId`; the scene behind it is the same for every section. See `docs/ASSET_MANAGEMENT.md`.

**Audio** is one context (`context/AudioProvider.tsx`, typed in `AudioContextValue.ts`, consumed via `hooks/useAudioContext.ts`) exposing `playBgm` / `playSfx`. The same context also holds the persisted system settings (volumes, mute, reduced motion) that `SystemPage` and `MusicControl` read and write.

## Not part of the app

`Design/`, `scratch/`, `screenshots/`, `dist/`, `.agents/` and `Persona3_Reload_Acquired_Assets.zip` are reference material, output or tooling. Don't edit them as part of feature work.
