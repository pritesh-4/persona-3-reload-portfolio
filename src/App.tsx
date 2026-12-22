import { useState, useCallback, useEffect, useRef, lazy, Suspense, type FC } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { BootSequence } from './components/boot/BootSequence';
import { TitleScreen } from './components/title/TitleScreen';
import { MainMenu } from './components/menu/MainMenu';
import { CommandTerminal } from './components/terminal/CommandTerminal';
import { DeveloperStatusPanel } from './components/hud/DeveloperStatusPanel';
import { ScreenTransition } from './components/shared/ScreenTransition';
import { P3RLoader } from './components/shared/P3RLoader';
import { PageErrorBoundary } from './components/shared/PageErrorBoundary';
import { AchievementToast, type AchievementToastData } from './components/hud/AchievementToast';
import { FullMoonFinale } from './components/hud/FullMoonFinale';
import { CustomCursor } from './components/shared/CustomCursor';
import { registerVisit, COMPENDIUM_TOTAL } from './hooks/useExploration';
import { ALL_MENU_DESTINATIONS } from './data/menuConfig';
import { useAudioContext } from './hooks/useAudioContext';
import { pageMetaFor } from './lib/pageMeta';
import './styles/theme.css';
import './App.css';

// Lazy-loaded route chunks for optimized initial bundle performance
const PersonaPage = lazy(() =>
  import('./pages/PersonaPage').then(m => ({ default: m.PersonaPage }))
);
const EquipPage = lazy(() =>
  import('./pages/EquipPage').then(m => ({ default: m.EquipPage }))
);
const QuestPage = lazy(() =>
  import('./pages/QuestPage').then(m => ({ default: m.QuestPage }))
);
const ExperiencePage = lazy(() =>
  import('./pages/ExperiencePage').then(m => ({ default: m.ExperiencePage }))
);
const StatsPage = lazy(() =>
  import('./pages/StatsPage').then(m => ({ default: m.StatsPage }))
);
const ItemPage = lazy(() =>
  import('./pages/ItemPage').then(m => ({ default: m.ItemPage }))
);
const SocialLinkPage = lazy(() =>
  import('./pages/SocialLinkPage').then(m => ({ default: m.SocialLinkPage }))
);
const SystemPage = lazy(() =>
  import('./pages/SystemPage').then(m => ({ default: m.SystemPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage }))
);

export const App: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const SESSION_BOOT_KEY = 'p3r_boot_completed';
  // If visitor arrives directly at a deep link (/about, /skills, etc.)
  // or already completed/skipped boot in this session, skip boot sequence
  const isDirectInternal = location.pathname !== '/' && location.pathname !== '/menu';
  const [bootCompleted, setBootCompleted] = useState<boolean>(() => {
    if (isDirectInternal) return true;
    try {
      return sessionStorage.getItem(SESSION_BOOT_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const { playBgm, playSfx } = useAudioContext();

  // Two chained timers drive the page-wipe transition; track them so a fast
  // re-click cannot queue a second navigation and an unmount clears them.
  const transitionTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  // Compendium: the first visit to each section registers it and shows a toast.
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [toast, setToast] = useState<AchievementToastData | null>(null);
  useEffect(() => {
    const count = registerVisit(location.pathname);
    const dest = ALL_MENU_DESTINATIONS.find((d) => d.route === location.pathname);
    if (!count || !dest) return;
    // The last section gets the finale instead of a toast.
    // Wait for the page wipe to clear. Not cleared on cleanup: the visit is
    // already recorded, so a StrictMode re-run must not swallow the toast.
    window.setTimeout(() => {
      if (count === COMPENDIUM_TOTAL) setFinaleOpen(true);
      else setToast({ id: Date.now(), label: dest.label, count, total: COMPENDIUM_TOTAL });
    }, 700);
  }, [location.pathname]);
  const closeFinale = useCallback(() => setFinaleOpen(false), []);
  const dismissToast = useCallback(() => setToast(null), []);

  // Keep the tab title and description in step with the active route.
  useEffect(() => {
    const { title, description } = pageMetaFor(location.pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [location.pathname]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const navigateWithTransition = useCallback(
    (targetPath: string) => {
      // A wipe is already running; ignore the extra click instead of stacking.
      if (transitionTimerRef.current !== null) return;
      setIsTransitioning(true);
      transitionTimerRef.current = window.setTimeout(() => {
        transitionTimerRef.current = null;
        navigate(targetPath);
        settleTimerRef.current = window.setTimeout(() => {
          settleTimerRef.current = null;
          setIsTransitioning(false);
        }, 260);
      }, 300);
    },
    [navigate]
  );

  const handleBootComplete = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_BOOT_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browser contexts
    }
    setBootCompleted(true);
  }, []);

  const handleTitleEnter = useCallback(() => {
    playSfx('confirm');
    playSfx('transition');
    playBgm();
    navigateWithTransition('/menu');
  }, [playBgm, playSfx, navigateWithTransition]);

  const handleBackToTitle = useCallback(() => {
    playSfx('back');
    playSfx('transition');
    navigateWithTransition('/');
  }, [playSfx, navigateWithTransition]);

  const handleBackToMenu = useCallback(() => {
    playSfx('back');
    playSfx('transition');
    navigateWithTransition('/menu');
  }, [playSfx, navigateWithTransition]);

  const handleNavigateTo = useCallback(
    (route: string) => {
      playSfx('confirm');
      playSfx('transition');
      navigateWithTransition(route);
    },
    [playSfx, navigateWithTransition]
  );

  return (
    <div className="p3r-root-viewport">
      {/* Keyed by path so leaving a broken page clears the error */}
      <PageErrorBoundary key={location.pathname}>
      <Suspense fallback={<P3RLoader />}>
        <Routes>
          <Route
            path="/"
            element={
              !bootCompleted ? (
                <BootSequence onComplete={handleBootComplete} />
              ) : (
                <TitleScreen
                  visible={!isTransitioning}
                  onEnter={handleTitleEnter}
                />
              )
            }
          />

          <Route
            path="/menu"
            element={
              <MainMenu
                onBackToTitle={handleBackToTitle}
                onNavigate={handleNavigateTo}
              />
            }
          />

          <Route
            path="/about"
            element={
              <PersonaPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/skills"
            element={<Navigate to="/tools" replace />}
          />
          <Route
            path="/tools"
            element={
              <ItemPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/resume"
            element={
              <EquipPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/experience"
            element={
              <ExperiencePage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/stats"
            element={
              <StatsPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/projects"
            element={
              <QuestPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/contact"
            element={
              <SocialLinkPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          <Route
            path="/system"
            element={
              <SystemPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />

          {/* Retired quick profile page: old shared links land on PERSONA */}
          <Route path="/recruiter" element={<Navigate to="/about" replace />} />
          <Route path="/quick-profile" element={<Navigate to="/about" replace />} />

          <Route
            path="*"
            element={
              <NotFoundPage
                onNavigate={handleNavigateTo}
                onBackToMenu={handleBackToMenu}
              />
            }
          />
        </Routes>
      </Suspense>
      </PageErrorBoundary>

      <ScreenTransition active={isTransitioning} />

      <AchievementToast toast={toast} onDone={dismissToast} />
      {finaleOpen && (
        <FullMoonFinale
          total={COMPENDIUM_TOTAL}
          onClose={closeFinale}
          onContact={() => {
            closeFinale();
            if (location.pathname !== '/contact') handleNavigateTo('/contact');
          }}
        />
      )}
      <CustomCursor />

      <CommandTerminal
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onNavigate={handleNavigateTo}
        onOpenStatusPanel={() => setIsStatusOpen(true)}
      />

      <DeveloperStatusPanel
        isOpen={isStatusOpen}
        onClose={() => setIsStatusOpen(false)}
        onNavigate={handleNavigateTo}
      />
    </div>
  );
};

export default App;
