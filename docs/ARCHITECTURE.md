# Persona 3 Reload Portfolio — System Architecture

This document provides an in-depth breakdown of the engineering design, mathematical algorithms, state transitions, and component hierarchy powering the Persona 3 Reload portfolio experience.

---

## 1. Master Application State Machine

The top-level application ([`src/App.tsx`](../src/App.tsx)) is modeled as a deterministic state machine managing the user journey from initial boot (or direct deep link) to interactive menu navigation and lazy-loaded internal routes:

```mermaid
stateDiagram-v2
    [*] --> BootSequence: App Mount at /
    [*] --> InternalPage: Deep link or repeat session
    BootSequence --> TitleScreen: Assets Preloaded / Skipped
    TitleScreen --> DiagonalSlashTransition: Enter / Space / Click / Quick Profile
    DiagonalSlashTransition --> MainMenu: BGM Starts & /menu Mounts
    DiagonalSlashTransition --> InternalPage: Quick Profile (/recruiter)
    MainMenu --> DiagonalSlashTransition: Section Confirmed or ESC to Title
    DiagonalSlashTransition --> InternalPage: Section / CommandTerminal Route
```

### State Definitions
1. **`boot` (`BootSequence.tsx`)**:
   - Executes asset preloading (`p3r-main-key-art.png`, `makoto-yuki.webp`, thumbnails).
   - Animates system initialization text logs.
   - Respects user skip triggers (<kbd>Space</kbd>, <kbd>Enter</kbd>, <kbd>Esc</kbd>).
2. **`title` (`TitleScreen.tsx`)**:
   - Renders 1080p full-screen presentation artwork with atmospheric vignette overlays.
   - Listens for the user's initial interaction gesture to satisfy browser autoplay restrictions.
3. **`menu` (`MainMenu.tsx`)**:
   - Full interactive game UI hosting the curved arc navigation, dynamic character backdrop, profile HUD, context panels, and audio controls.

---

## 2. Curved Arc Navigation Mathematics

The menu items do not follow a flat CSS grid or generic circular wheel. Instead, they are placed along a deliberate shallow **Quadratic Bézier Curve** derived from the original design blueprint.

### A. Mathematical Formulation
Given three control points in a vertical normalized $420 \times 700$ coordinate space:
- **Start Point**: $P_0 = (110, 40)$ — Upper-left anchor (`PERSONA`)
- **Apex Control Point**: $P_1 = (330, 350)$ — Rightward apex bow
- **End Point**: $P_2 = (110, 660)$ — Lower-left anchor (`SOCIAL LINK`)

For $N = 7$ arc items, the parametric variable $t \in [0, 1]$ is calculated for item index $i \in \{0, \dots, N-1\}$:
$$t = \frac{i}{N - 1}$$

The $(x, y)$ position on the curve is:
$$x(t) = (1-t)^2 x_0 + 2(1-t)t x_1 + t^2 x_2$$
$$y(t) = (1-t)^2 y_0 + 2(1-t)t y_1 + t^2 y_2$$

### B. Plate Orientation
Menu plates remain strictly horizontal ($\theta = 0^\circ$) with diagonal interior plate skew (`skewX(-14deg)`) to preserve sharp legibility across desktop and mobile viewports.

### C. Responsive Scaling & Normalized Partial-Arc Architecture
A `ResizeObserver` monitors the stage container dimensions ($W_{\text{container}}, H_{\text{container}}$), scaling the normalized points:
$$X_{\text{screen}} = x(t) \times \frac{W_{\text{container}}}{420}, \quad Y_{\text{screen}} = y(t) \times \frac{H_{\text{container}}}{700}$$

#### Dual-Mode Responsive Geometry
1. **Desktop Full Vertical Arc ($\ge 900\text{px}$)**:
   - Seven primary arc destinations (`PERSONA`, `SKILL`, `EQUIP`, `EXPERIENCE`, `QUEST`, `STATS`, `SOCIAL LINK`) are positioned across the vertical quadratic Bézier span ($t_i = i / 6$).
   - The eighth canonical section (`SYSTEM`, ID `008`) is mounted in a persistent compact HUD gear button on the main menu and internal page header so all 8 destinations remain accessible without altering the 7-plate arc spacing.
   - Compact desktop typography and plate padding for $900\text{px} - 1279\text{px}$ ensure $\ge 20\text{px}$ vertical gap between neighboring plates with zero boundary clipping.
   - The travelling red SVG selection marker follows the active destination smoothly along the curve.

2. **Mobile & Tablet Partial-Arc Carousel ($< 900\text{px}$)**:
   - For viewports $< 900\text{px}$ (including tablet portrait $768\times 1024$ and mobile screens down to $360\times 800$), the navigation switches to a focused partial-arc carousel.
   - The active item is anchored at the curve apex ($t = 0.5$).
   - Below $600\text{px}$, 3 plates are rendered (active apex + immediate neighbors at $t = 0.22$ and $0.78$); between $600\text{px}$ and $899\text{px}$, up to 5 plates are rendered.
   - Vertical swipe gestures, keyboard arrow keys, and direct plate taps cycle items cleanly across all 7 arc entries.

3. **Top HUD Controls (`MainMenu` & `TitleScreen`)**:
   - Top-left holds `MusicControl` and the persistent `SYSTEM` (`008`) HUD gear button.
   - Top-right displays the S.E.E.S. archive status telemetry (`08 SECTIONS`), live clock/Dark Hour moon toggle, and the keyboard/touch-accessible `QUICK PROFILE` shortcut (`/recruiter`), leaving the central canvas open for minimal typography (`MenuSectionIndicator`) and character artwork.

---

## 3. Audio Engine & Singleton Pool Pattern

The audio subsystem ([`src/context/AudioProvider.tsx`](../src/context/AudioProvider.tsx), consumed via [`src/hooks/useAudioContext.ts`](../src/hooks/useAudioContext.ts)) is architected for zero latency and browser autoplay compliance:

### A. Singleton SFX Pool
Rapid user interaction (holding Arrow Down or hovering across items) can trigger dozens of audio events per second. Creating new `Audio` instances causes memory leaks and playback stutter. 

The engine maintains a module-scoped singleton cache with hover/select throttling (`70ms` / `45ms`):
```typescript
const sfxPool: Record<string, HTMLAudioElement> = {};

function getSfxAudio(key: string, path: string): HTMLAudioElement {
  if (!sfxPool[key]) {
    sfxPool[key] = new Audio(path);
  }
  return sfxPool[key];
}
```
When a cue is triggered, `currentTime = 0` resets the track instantaneously before calling `play()`.

### B. Background Music Autoplay Management
- Browsers block unprompted audible audio playback on page load.
- `AudioProvider` mounts the audio element in a paused state and loads the optional primary track (`colour-your-night.mp3`), switching seamlessly to the bundled synthesized fallback (`bgm-ambient-test.wav`) if the file is absent at runtime.
- Playback is triggered on the user's first intentional entry action (`handleTitleEnter`).
- Mute state, independent BGM/SFX gain levels, and reduced motion preferences persist via `localStorage` and synchronize with `<MotionConfig>` via [`src/context/MotionConfigBridge.tsx`](../src/context/MotionConfigBridge.tsx).

---

## 4. Visual Layering & Depth Composition

The interface uses strict CSS stacking context separation to achieve atmospheric depth without visual artifacts:

| Z-Index Layer | Components | Purpose |
|---|---|---|
| Base backdrop | `CharacterBackdrop` (Wallpaper + Gradient + Grid) | Full-screen presentation artwork and per-section scene switching |
| Character stage | `CharacterBackdrop` (Character Cutout Stage) | Section character cutout anchored cleanly clear of text plates |
| Arc navigation | `ArcNavigation` & `MenuItem` | Vertical SVG quadratic Bézier curve, red marker, and slanted command plates |
| Minimal HUD | `MenuSectionIndicator`, `MenuStatusHud`, `SystemGearButton`, `MusicControl`, `ControlHints` | Top-left audio/system controls, top-right telemetry/clock/Quick Profile trigger, active index & keycap bar |
| Overlays | `DeveloperStatusPanel`, `CommandTerminal`, `BootSequence` | Personnel status drawer, `Ctrl+K` / `Cmd+K` palette, and initial asset preloader |
| Topmost transition | `ScreenTransition` | High-velocity diagonal slash wipe between routes |

### Skew Geometry
To maintain the Persona diagonal aesthetic without distorting text:
- Containers apply negative skew: `transform: skewX(-14deg)`.
- Internal text/icon wrappers apply equal positive un-skew: `transform: skewX(14deg)`.
- This creates sharp, dynamic angular plates while keeping typefaces completely crisp and legible.

