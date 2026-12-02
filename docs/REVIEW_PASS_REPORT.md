# Portfolio Engineering Review Pass Report (`chore/review-pass`)

Non-destructive engineering review pass completed on branch `chore/review-pass` from `main` (`8cc728e`) without modifying portfolio biographical copy in `src/data/*.ts`, adding runtime dependencies to `package.json`, or deleting original user assets under `public/assets/`.

---

## 1. Phase Summary & Commit Log (`main..HEAD`)

| Phase / Scope | Commit | Summary of Changes |
|---|---|---|
| **Phase 1 — Discoverability** | `5c37520` | Restored `QUEST` (`/projects`, `005`) to the 7-plate vertical arc navigation with `junpei` art mapping; moved `SYSTEM` (`008`) to persistent [`SystemGearButton.tsx`](../src/components/hud/SystemGearButton.tsx) in `MainMenu` HUD and `InternalPageLayout` header (`ALL_MENU_DESTINATIONS`); added `QUICK PROFILE` (`/recruiter`) shortcuts on `TitleScreen` and `MenuStatusHud`; added `sessionStorage` (`p3r_boot_completed`) repeat-visit boot skip; added `Escape` handler to `RecruiterPage`; synced `NotFoundPage`, `CommandTerminal`, and `scripts/run-tests.mjs` (`75/75`). |
| **Phase 2 — Legal & Security Exposure** | `e187477` | Added `public/assets/persona3/audio/bgm/colour-your-night.mp3` to `.gitignore` and untracked it via `git rm --cached` (local copy preserved on disk); made MP3 validation optional in `scripts/run-tests.mjs`; updated `AudioProvider`, `SystemPage`, and `CommandTerminal` to display honest `Midnight Ambient Loop (Original Synth)` metadata when falling back to `bgm-ambient-test.wav`; generated original `1200x630` [`public/og-image.png`](../public/og-image.png) (`506,036 B`) and pointed `index.html` OG/Twitter image meta to it; removed `VITE_GITHUB_TOKEN` client usage from `StatsPage.tsx`, `.env.example`, `AGENTS.md`, and `README.md` (`76/76`). |
| **Phase 3 — SEO Files** | `5d38b6f` | Corrected `Person-3-Reload-Portfolio` case typo in [`public/sitemap.xml`](../public/sitemap.xml) and [`public/robots.txt`](../public/robots.txt) to `https://pritesh-4.github.io/persona-3-reload-portfolio/`; removed `/skills` from `sitemap.xml`, added `/experience` and `/recruiter`, updated `<lastmod>` to `2026-11-26`, and added sitemap/robots assertions in `scripts/run-tests.mjs` (`78/78`). |
| **Phase 4 — Accessibility & Print** | `2840b3b` | Wired in-app `reducedMotion` setting to Framer Motion `<MotionConfig>` via [`MotionConfigBridge.tsx`](../src/context/MotionConfigBridge.tsx) in `src/main.tsx`; fixed `/recruiter` screen scroll and added `@media print` overflow/height resets in [`recruiter.css`](../src/styles/pages/recruiter.css) for multi-page PDF export; added `.p3r-skip-link` in `theme.css` + `#main` landmarks; moved `@keyframes p3rSpin` out of inline `<style>` in `P3RLoader.tsx`; audited all `<img>` tags (`alt=""` on decorative cutouts inside `aria-hidden="true"`, `decoding="async"`, `loading="lazy"` on below-the-fold captures). |
| **Phase 5 — Performance** | `a6cd3cd` | Trimmed unused Google Font weights (`0,800`, `0,900`, `1,700`, `1,800`, `1,900`) from `Montserrat` in [`index.html`](../index.html), leaving `ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap` alongside `Anton` and `Bebas Neue`; generated sized `144px`-wide [`pritesh-profile-inset.webp`](../public/assets/profile/pritesh-profile-inset.webp) (`11,330 B`, down `95.3%` from `239,706 B` `pritesh-profile.webp`) for the `36x44` badge in `PersonaPage.tsx`. |
| **Phase 6 — Docs Honesty** | `68cd44f` | Replaced broken/missing release report links and fabricated/static badges in [`README.md`](../README.md) with the real GitHub Actions deploy badge and existing `docs/` references; converted all `file:///c:/Users/HP/...` URIs across `docs/` to relative repo links; fixed `AGENTS.md` and `docs/ARCHITECTURE.md` references (`src/context/AudioProvider.tsx`, actual component tree). |
| **Visual QA Bugfix** | `f4b60ea` | Replaced unsupported JSX `&nearr;` entity in `MenuStatusHud.tsx` and `TitleScreen.tsx` (which rendered literally as `&NEARR;`) with Unicode `{'\u2197'}` (`↗`) and tightened `TitleScreen` entrance stagger timing (`0.4s` / `0.5s`) caught during screenshot review. |
| **Final Report & Metric Sync** | *(HEAD commit)* | Added this report (`docs/REVIEW_PASS_REPORT.md`), linked it from `docs/INDEX.md`, and aligned the README bundle metric (`165.47 kB` gzipped) with the latest `f4b60ea` production build. |

---

## 2. Automated & Browser Verification Results

### Static, Build & Integrity Checks (Run after final edits)
- `npm ci` (`package-lock.json` unchanged): `169` packages audited, `0` vulnerabilities.
- `npm run lint` (`eslint .`): **PASSED** (0 errors, 0 warnings).
- `npm run type-check` (`tsc --noEmit`): **PASSED**.
- `npm test` (`node scripts/run-tests.mjs`): **78 / 78 PASSED (0 failed)**.
- `npm run build` (`tsc -b && vite build`): **PASSED** in `382ms` (`512` modules transformed).
  - Entry initial transfer: `dist/assets/index-Bz-SBdVr.js` (`28.98 kB` gz) + `vendor-react` (`79.23 kB` gz) + `vendor-framer` (`48.43 kB` gz) + `rolldown-runtime` (`0.36 kB` gz) + `index.css` (`8.47 kB` gz) = **`165.47 kB` gzipped** total initial JS+CSS (`dist/index.html` `2.01 kB` gz).
- Markdown link verifier across `README.md`, `AGENTS.md`, `docs/*.md`: **PASSED** (0 broken relative links, 0 `file:///` URIs).

### Headless Edge Verification (`playwright-core` on `vite preview` build of `f4b60ea`)
- **Viewport Matrix** (`1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, `390x844`, `360x800`):
  - **0 horizontal scroll overflow** (`scrollWidth <= innerWidth`) on `/menu` across all 7 viewports and on `/about`, `/projects`, `/recruiter`, `/stats`, `/system` at `1440x900` and `390x844`.
  - **0 overlapping or clipped arc plates** on `/menu`: vertical gaps measured `56.7px` (`1920x1080`, `1440x900`), `41.8px` (`1366x768`), `45.9px` (`1024x768`), `33.5px` (`768x1024`), `75.1px` (`390x844`, `360x800`).
  - `QUEST` visible on all desktop viewports (`>= 900px`) and reachable on `390x844` via 4 `ArrowDown` presses (`mobileQuestReachable: true`).
  - `QUICK PROFILE` and `SYSTEM` gear button visible across all 7 viewports.
  - **0 first-party network errors / `pageerror`s**. *(Note: `/stats` unauthenticated GitHub REST API calls hit external HTTP `403` rate limiting from repeated test runs, handled cleanly by `StatsPage.tsx` cache/benchmark fallback without uncaught errors.)*
- **Keyboard, Session Boot Skip & Terminal Controls** (`1440x900`):
  - Audio `<audio>` element remained paused prior to Title Screen gesture (`audioPausedBeforeGesture: true`).
  - Skipping/completing boot -> `Enter` -> `/menu` stored `sessionStorage.p3r_boot_completed = "1"`.
  - `ArrowDown` -> `SKILL`, `S` -> `EQUIP`, `W` -> `SKILL`, `ArrowUp` -> `PERSONA`.
  - `M` toggled `MusicControl` state (`Disable Background Music (Key: M)` <-> `Enable Background Music (Key: M)`).
  - `Ctrl+K` opened `CommandTerminal` dialog (`role="dialog"`) and `Escape` closed it; `Enter` opened `/about` and `Escape` returned to `/menu`.
- **Deep Links, Redirects & 404** (all 11 routes skipped `BootSequence` immediately and rendered `#main` / anomaly):
  - `/about`, `/skills` -> `/tools`, `/resume`, `/experience`, `/projects?mission=quest-02` (rendered `AETHON`), `/stats`, `/contact`, `/system`, `/recruiter`, `/quick-profile` -> `/recruiter`, `/nonexistent-test-route` (404 anomaly).
- **Missing MP3 Failover**:
  - Intercepting `**/colour-your-night.mp3` with HTTP `404` and entering `/menu` switched cleanly to `bgm-ambient-test.wav` and displayed `Midnight Ambient Loop (Original Synth)` + original synth/ambient indicator on `/system` (`0` `pageerror`s).
- **`/recruiter` Print Media & Multi-Page PDF**:
  - Under `page.emulateMedia({ media: 'print' })`, `html`, `body`, and `.p3r-recruiter-page` resolved `overflow: visible` (`scrollHeight: 3580px`) and exported cleanly to a **6-page A4 PDF** (`323,446 B`).
- **Before / After Visual Captures** (gitignored under `screenshots/review-before-*.png` and `screenshots/review-after-*.png`):
  - Captured `main` (`8cc728e`) vs `chore/review-pass` (`f4b60ea`) across `1440x900` and `390x844` and inspected visually.

---

## 3. Proposals Needing Your Decision

None of the items below were altered automatically because they involve product identity, portfolio copy, or destructive asset cleanup:

1. **ATLUS / SEGA Persona 3 Reload Artwork (`public/assets/persona3/characters/` & `backgrounds/`)**
   - *Context*: Official P3R character cutouts and backgrounds are currently tracked locally with `REFERENCE ONLY` attribution.
   - *Decision*: Keep for personal portfolio demonstration or replace with original commissioned illustrations in `src/config/personaAssets.ts` (all components consume paths from this registry).
2. **Consolidating Display Fonts (`Anton` vs `Bebas Neue` in `src/styles/theme.css:54-55`)**
   - *Context*: `--font-display` (`Anton`) and `--font-ui` (`Bebas Neue`) are both loaded (`114` total CSS rule references across `src/styles/`).
   - *Decision*: Keep both to preserve subtle display/HUD hierarchy, or consolidate into a single condensed display family (`Bebas Neue` or `Anton`) to save one webfont download on first paint.
3. **Self-Declared `"VERIFIED"` Badges & Senior-Sounding Titles in UI / Data**
   - *Context*: Several UI components and data strings use authoritative labels that a technical recruiter may scrutinize if not backed by third-party verification links:
     - `"VERIFIED RECORD"` (`src/pages/PersonaPage.tsx:82`)
     - `"VERIFIED PRODUCTION SKILL"` & `"SHIPPED PROJECT DEPLOYMENTS"` (`src/pages/ItemPage.tsx:157, 181`)
     - `"VERIFIED CREDENTIALS // OFFICIAL DOSSIER"` (`src/pages/EquipPage.tsx:124`)
     - `"RECORD VERIFIED: MANUALLY VERIFIED PERSONNEL RECORD"` (`src/components/hud/DeveloperStatusPanel.tsx:84-85`, `src/data/developerStatusData.ts:54`)
     - `"VERIFIED IMPLEMENTED"` status tag in `src/data/projectsData.ts`
     - `"Lead Systems Architect"` role title for SIH 2026 / SALVUS (`src/data/experienceData.ts:87`, `src/pages/RecruiterPage.tsx:130`, `src/data/projectsData.ts`) on a 2nd-year undergraduate portfolio.
   - *Decision*: Confirm whether to keep as stylized in-world archive terminology or soften to grounded phrasing such as `"PROJECT RECORD"`, `"DOCUMENTED CAPABILITY"`, and `"Systems & Full-Stack Lead (Student Team)"`.
4. **Measured Telemetry Metrics for `RouteMind` and `SALVUS`**
   - *Context*: Narrative summaries describe architectures cleanly without empirical benchmarks.
   - *Decision*: Supply verified latency, throughput, accuracy, or load-test numbers from your own runs if you would like concrete quantitative highlights added to `projectsData.ts` / `/recruiter`.
5. **Routing `getBasename()` + Vite `base: './'` Cleanup (`src/main.tsx:11`, `vite.config.ts`)**
   - *Context*: `vite.config.ts` defaults to relative `base: './'` while `src/main.tsx` calls `getBasename()` dynamically for GitHub Pages subpath (`/persona-3-reload-portfolio`) vs root hosting.
   - *Decision*: Decide on one canonical deployment strategy (GitHub Pages subpath `base` vs custom domain root `/`) so nested routes never risk relative asset lookup ambiguity under deep paths.
6. **Refactoring Monolithic `ExperiencePage.tsx` (`950` lines) & `experience.css` (`1,351` lines)**
   - *Decision*: Split section drawers (Engineering, Open Source, Leadership, Sponsorship, Research/Astronomy, Chess) into modular components and CSS files once feature scope stabilizes.
7. **Automated Unit / Component Test Framework**
   - *Context*: `scripts/run-tests.mjs` only asserts static source/file patterns (`78` checks).
   - *Decision*: Approve adding `vitest` + `@testing-library/react` + `jsdom` devDependencies in a dedicated PR for component behavior tests (keyboard arc navigation, CommandTerminal filtering, AudioProvider failover, Settings persistence).
8. **Exact SHA-256 Duplicate Assets in `Design/` vs `public/assets/persona3/` (Untouched — `1,810,085 B` / `~1.73 MB`)**
   - *Decision*: Safe to delete the following 6 redundant copies under `Design/`:
     - `Design/audio/bgm-placeholder-original-not-persona3.wav` (`1,058,444 B` == `public/assets/persona3/audio/bgm/bgm-ambient-test.wav`)
     - `Design/audio/ui-back-original.wav` (`8,422 B` == `public/assets/persona3/audio/ui/ui-back.wav`)
     - `Design/audio/ui-confirm-original.wav` (`13,274 B` == `public/assets/persona3/audio/ui/ui-confirm.wav`)
     - `Design/audio/ui-select-original.wav` (`5,114 B` == `public/assets/persona3/audio/ui/ui-hover.wav`)
     - `Design/audio/ui-transition-original.wav` (`21,212 B` == `public/assets/persona3/audio/ui/ui-transition.wav`)
     - `Design/reference/curved-menu-reference.png` (`703,619 B` == `public/assets/persona3/references/curved-menu-reference.png`)
9. **Unreferenced Profile & Project Images in `public/assets/` (Untouched — `6,163,943 B` / `~5.88 MB`)**
   - *Context*: Verified zero references in `src/` and `index.html`:
     - `public/assets/profile/pritesh-cool.jpg` (`2,488,179 B`)
     - `public/assets/profile/pritesh-profile.png` (`1,634,715 B`)
     - `public/assets/profile/pritesh-profile.webp` (`239,706 B` — superseded by `11,330 B` `pritesh-profile-inset.webp`)
     - `public/assets/profile/pritesh-hero-composite.webp` (`109,862 B` — source graphic composited into `public/og-image.png`)
     - `public/assets/projects/chronicle.png` (`1,358,290 B`)
     - `public/assets/projects/devlore.png` (`333,191 B`)
   - *Decision*: Archive outside the repository and remove from `public/assets/` if not needed for upcoming Quest capture galleries (`chronicle`/`devlore`). *(Also note 5 internal exact SHA-256 duplicates within `public/assets/persona3/`, kept intact per asset rules: `bgm/bgm-ambient-test.wav` == `bgm/bgm-placeholder-original-not-persona3.wav`, `ui/ui-hover.wav` == `ui/ui-select.wav`, `backgrounds/main-visuals/p3r-main-visual.png` == `backgrounds/official-wallpapers/p3r-main-key-art.png`, `backgrounds/menu-references/title-menu-hierarchy.jpeg` == `references/interface-references/title-menu-reference.jpeg`, and `backgrounds/title/title-screen-composition.jpg` == `references/interface-references/title-screen-reference.jpg`.)*

---

## 4. Purging `colour-your-night.mp3` from Git History

Phase 2 (`e187477`) removed `public/assets/persona3/audio/bgm/colour-your-night.mp3` from `HEAD` and `.gitignore`d it, while commit `e11b06d` in Git history still holds the MP3 blob.

> **WARNING BEFORE RUNNING**: Rewriting Git history changes every commit hash from `e11b06d` onward and requires a **force-push** to `origin`.
> 1. **Back up first**: Create a full mirror backup outside the working tree (`git clone --mirror ...`) AND back up your local `public/assets/persona3/audio/bgm/colour-your-night.mp3` to another folder before running `git filter-repo`, because rewriting commits and resetting can remove local files.
> 2. **Coordinate collaborators / PRs**: Any existing forks or local clones must re-clone or hard-reset after the force-push.
> 3. **Re-add `origin` remote**: `git filter-repo` intentionally removes the `origin` remote as a safety guard against accidental pushes.

```bash
# 0. Back up your local MP3 copy and create a mirror backup first!
cp public/assets/persona3/audio/bgm/colour-your-night.mp3 ../colour-your-night.mp3.bak
git clone --mirror https://github.com/pritesh-4/persona-3-reload-portfolio.git ../persona-3-reload-portfolio-backup.git

# 1. Install git-filter-repo if not already installed
pip install --user git-filter-repo

# 2. Merge chore/review-pass into main first (or purge across all refs before merging)
git checkout main
git merge --no-ff chore/review-pass

# 3. Strip the MP3 blob from all commits & refs in history
git filter-repo --invert-paths --path public/assets/persona3/audio/bgm/colour-your-night.mp3 --force

# 4. Verify the path is completely gone from history (should print nothing)
git log --all --stat -- public/assets/persona3/audio/bgm/colour-your-night.mp3

# 5. Re-add origin remote (stripped by git filter-repo) and force-push rewritten history
git remote add origin https://github.com/pritesh-4/persona-3-reload-portfolio.git
git push --force --all
git push --force --tags

# 6. Restore your local gitignored MP3 copy for local testing if desired
mkdir -p public/assets/persona3/audio/bgm
mv ../colour-your-night.mp3.bak public/assets/persona3/audio/bgm/colour-your-night.mp3
```
