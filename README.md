# Persona 3 Reload — Interactive Portfolio

[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite)](https://vite.dev)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-14-ff0055?style=for-the-badge&logo=framer)](https://www.framer.com/motion/)
[![Deploy to GitHub Pages](https://github.com/pritesh-4/persona-3-reload-portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/pritesh-4/persona-3-reload-portfolio/actions/workflows/deploy.yml)

An interactive developer portfolio for **Pritesh Kumar Jena** (`@pritesh-4`) inspired by the visual identity, curved navigation, and audio-reactive UI of **Persona 3 Reload**. Built with **React 19**, **TypeScript 6**, **Vite 8**, **React Router 7**, and **Framer Motion**, it combines an atmospheric game shell (keyboard/touch curved arc navigation, synthesized UI SFX, command terminal, Dark Hour toggle) with grounded project dossiers, live public GitHub telemetry, and a print-ready quick profile (`/recruiter`).

- **Live Site**: [https://pritesh-4.github.io/persona-3-reload-portfolio/](https://pritesh-4.github.io/persona-3-reload-portfolio/)
- **Documentation Hub**: [`docs/INDEX.md`](./docs/INDEX.md) &bull; [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) &bull; [`docs/ASSET_MANAGEMENT.md`](./docs/ASSET_MANAGEMENT.md) &bull; [`AGENTS.md`](./AGENTS.md)

---

## Screenshots

> Local verification screenshots can be generated into gitignored `screenshots/` using Playwright against `npm run preview`.

- **Title Screen & Quick Profile Entry** — Full-viewport composition with `PRESS ENTER TO INITIALIZE` and direct `QUICK PROFILE` shortcut (`/recruiter`).
- **Main Menu & Vertical Quadratic Bézier Arc** — 7 primary command plates along a responsive vertical arc plus persistent `SYSTEM` (`008`) HUD trigger and per-section wallpaper transitions.
- **Internal Editorial Dossiers** — Split character/artwork framing and structured project, skills, telemetry, and recruiter layouts across desktop and mobile viewports.

---

## Getting Started

### Prerequisites
- **Node.js**: `20.19+` or `22.12+` (CI runs Node 22)
- **Package Manager**: `npm`

### Installation & Local Development
```bash
# Clone the repository
git clone https://github.com/pritesh-4/persona-3-reload-portfolio.git
cd persona-3-reload-portfolio

# Install dependencies reproducibly
npm ci

# Start local development server (with HMR)
npm run dev
```

Navigate to `http://localhost:5173/` in your browser.

### Verification, Build & Preview
```bash
# ESLint check
npm run lint

# TypeScript strict type checking
npm run type-check

# Repository asset, route & data integrity checks (scripts/run-tests.mjs)
npm test

# Production build (tsc -b && vite build)
npm run build

# Preview production build locally on port 4173
npm run preview -- --port 4173
```

---

## Controls Reference

| Input | Action |
|---|---|
| <kbd>ENTER</kbd> / <kbd>SPACE</kbd> | Confirm selection / Initialize title / Activate focused mission |
| <kbd>&uarr;</kbd> / <kbd>&darr;</kbd> or <kbd>W</kbd> / <kbd>S</kbd> | Navigate along the curved arc menu; move between QUEST mission entries |
| <kbd>CTRL+K</kbd> / <kbd>CMD+K</kbd> | Open global S.E.E.S. Command Terminal |
| <kbd>ESC</kbd> | Return to Main Menu / Close active modal, terminal, or lightbox |
| <kbd>M</kbd> | Toggle master audio mute |
| **Mouse / Touch** | Tap, hover, or swipe menu plates; click anywhere on the title prompt to enter |

---

## Project Architecture & Destinations

```text
src/
├── components/
│   ├── boot/             # Preloader and boot sequence
│   ├── title/            # Title presentation & prompt screen
│   ├── menu/             # Vertical Bézier arc, section indicator & menu status HUD
│   ├── hud/              # Audio toggle, persistent SYSTEM button, status drawer & key hints
│   ├── layout/           # InternalPageLayout reusable editorial frame & top nav pills
│   ├── quest/            # Interactive architecture explorer & capture lightbox
│   ├── terminal/         # Global Ctrl+K / Cmd+K S.E.E.S. Command Terminal
│   └── shared/           # Character stage backdrop, Suspense loader & diagonal slash wipe
├── context/              # AudioProvider, AudioContextValue & MotionConfigBridge
├── config/               # Typed registries: personaAssets, menuArtConfig, screenArtConfig
├── data/                 # Profile, inventory/skills, experience, projects, status, social, system data
├── hooks/                # useAudioContext, useFocusTrap, useMenuNavigation
├── pages/                # 8 P3R destinations, RecruiterPage (/recruiter) & 404 Anomaly fallback
├── styles/               # Theme tokens, layout, HUD, menu & per-page CSS modules
├── App.tsx               # Master router & state/transition orchestrator
└── main.tsx              # Application mount with BrowserRouter & AudioProvider
```

### Canonical Routes
1. **PERSONA (`/about`, `001`)** — Personnel bio, combat/engineering attribute profile, and core directives.
2. **SKILL (`/tools`, `002`)** — Categorized technical toolkit and proficiency inspection panel (legacy `/skills` redirects here).
3. **EQUIP (`/resume`, `003`)** — Timeline vs. RPG equipment loadout view and browser print/save resume export.
4. **EXPERIENCE (`/experience`, `004`)** — Roles, leadership, research, and verified achievements.
5. **QUEST (`/projects`, `005`)** — Seven selectable project dossiers (SALVUS, AETHON, ROUTEMIND, ZOGAN, F.R.I.D.A.Y., HOLY TRIAL, ORBIT) with category filters, interactive `ArchitectureExplorer`, and image `CaptureLightbox`.
6. **STATS (`/stats`, `006`)** — Public GitHub REST telemetry (`@pritesh-4`) calculating language distribution from repository byte counts, with `localStorage` caching and static benchmark fallback.
7. **SOCIAL LINK (`/contact`, `007`)** — Direct contact channels (GitHub, LinkedIn, Email, Chronicles of Fate) with one-click email copy toast.
8. **SYSTEM (`/system`, `008`)** — Accessible via the persistent HUD gear button; manages BGM/SFX volumes, mute, reduced motion (`MotionConfig` + CSS), backdrop brightness, and settings reset in `localStorage`.
9. **QUICK PROFILE (`/recruiter`)** — Single-page scannable recruiter view accessible directly from the Title Screen, Main Menu HUD, and Command Terminal, paired with `@media print` multi-page export rules.

---

## Technical & Feature Highlights

- **Vertical Quadratic Bézier Arc (`ArcNavigation.tsx`)**: Computes plate positions dynamically via $\mathbf{B}(t) = (1-t)^2 P_0 + 2(1-t)t P_1 + t^2 P_2$ with `ResizeObserver`, horizontal plate skew (`skewX(-14deg)`), traveling SVG indicator on desktop ($\ge 900\text{px}$), and a touch/keyboard partial-arc carousel below `900px`.
- **Audio Channel Decoupling & Fallback (`AudioProvider.tsx`)**: Gesturally unlocked playback, independent BGM/SFX gain controls, throttled singleton SFX playback (70ms hover / 45ms select), and automatic runtime failover from an optional local `colour-your-night.mp3` to the bundled procedural ambient track (`bgm-ambient-test.wav`).
- **Route-Level Code Splitting & Reduced Motion**: Internal routes load lazily via `React.lazy()` (`<Suspense fallback={<P3RLoader />}>`), keeping initial entry transfer at **165.47 kB gzipped** (`157.00 kB` JS across entry + React/Router + Framer Motion chunks + `8.47 kB` CSS). In-app reduced motion connects directly to Framer Motion's `<MotionConfig>` alongside CSS overrides and OS `prefers-reduced-motion` support.
- **Automated Deployment**: `.github/workflows/deploy.yml` runs `eslint`, `tsc --noEmit`, `scripts/run-tests.mjs`, and `vite build` on Node 22 before publishing to GitHub Pages; SPA fallback manifests (`vercel.json`, `public/_redirects`, `public/404.html`) support static/cloud hosts as well.

---

## Legal & Intellectual Property Notice

All characters, trademarks, logos, and visual designs of **Persona 3 Reload** are the intellectual property of **ATLUS Co., Ltd.** and **SEGA Corporation**.

- **Character Artwork & Backdrops**: Official character renders and background compositions remain local for non-commercial portfolio demonstration under `REFERENCE ONLY` attribution; replacement with original illustrations can be configured cleanly in [`src/config/personaAssets.ts`](./src/config/personaAssets.ts).
- **Social Share Artwork**: [`public/og-image.png`](./public/og-image.png) is an original `1200x630` composition using project theme colors and the developer's own portrait asset ([`public/assets/profile/`](./public/assets/profile/)).
- **Audio Compliance**: `public/assets/persona3/audio/bgm/colour-your-night.mp3` is gitignored and NOT distributed in this repository. When absent, `AudioProvider` automatically switches to the original synthesized ambient track (`bgm-ambient-test.wav`) and updates displayed track metadata accordingly. UI sound cues are original procedural WAVs.
