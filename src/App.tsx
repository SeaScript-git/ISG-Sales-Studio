import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { HeaderBar } from './components/Layout/HeaderBar';
import { Sidebar } from './components/Layout/Sidebar';
import {
  CertificateDialog,
  ElevatorScorecardDialog,
  HelpDialog,
} from './components/Modals/StudioDialogs';
import { ElevatorGameView, type ElevatorSummaryData } from './components/Office/ElevatorGameView';
import { PillarView } from './components/Pillar/PillarView';
import { PortfolioMapView } from './components/Portfolio/PortfolioMapView';
import { getPillarById, getProductById } from './data/portfolioData';
import {
  applyTheme,
  clearProgress,
  getSavedTheme,
  loadProgress,
  saveProgress,
  type StudioProgress,
} from './logic/progressStorage';
import { buildPortfolioHref, parseHashRoute, type AppRoute } from './logic/router';
import type { PillarId } from './types/isg';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(window.location.hash),
  );
  const [progress, setProgress] = useState<StudioProgress>(() => loadProgress());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [elevatorSummary, setElevatorSummary] = useState<ElevatorSummaryData | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = getSavedTheme();
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route.view === 'portfolio') {
      document.title = 'ISG Broadcom Portfolio Map | Broadcom ISG Sales Studio';
    } else if (route.view === 'elevator') {
      document.title = 'Elevator Pitch Panic (2–5 Pillars) | Broadcom ISG Sales Studio';
    } else {
      const p = getPillarById(route.pillarId);
      const prod = route.productId ? getProductById(route.productId) : undefined;
      document.title = prod
        ? `${prod.slideLabel} · ${p.shortName} | Broadcom ISG Sales Studio`
        : `${p.name} | Broadcom ISG Sales Studio`;
    }
  }, [route]);

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
  };

  const handlePillarMastered = useCallback((pillarId: PillarId) => {
    setProgress((prev) => {
      if (prev.masteredPillars.includes(pillarId)) return prev;
      const updated: StudioProgress = {
        ...prev,
        masteredPillars: [...prev.masteredPillars, pillarId],
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleElevatorCompleted = useCallback((summary: ElevatorSummaryData) => {
    setProgress((prev) => {
      const updated: StudioProgress = {
        ...prev,
        bestElevatorScore: Math.max(prev.bestElevatorScore, summary.score),
        bestElevatorArr: Math.max(prev.bestElevatorArr, summary.arrMillions),
      };
      saveProgress(updated);
      return updated;
    });
    setElevatorSummary(summary);
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = clearProgress();
    setProgress(fresh);
    setResetNonce((prev) => prev + 1);
    setCertOpen(false);
    setElevatorSummary(null);
    window.location.hash = buildPortfolioHref();
  }, []);

  const currentCrumb =
    route.view === 'portfolio'
      ? 'ISG Broadcom Portfolio · All 30 Official Products'
      : route.view === 'elevator'
        ? 'Elevator Pitch Panic · 3D Glass Lift (2–5 Pillars)'
        : `Pillar ${getPillarById(route.pillarId).number} · ${getPillarById(route.pillarId).name}`;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <HeaderBar
        route={route}
        masteredPillars={progress.masteredPillars}
        score={progress.bestElevatorScore}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenCertificate={() => setCertOpen(true)}
      />

      <div className="app-body">
        <Sidebar
          route={route}
          masteredPillars={progress.masteredPillars}
          score={progress.bestElevatorScore}
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onResetProgress={handleResetProgress}
        />

        <main id="main-content" className="main-pane" tabIndex={-1}>
          <div className="pane-bar">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <span className="pane-crumb">{currentCrumb}</span>
          </div>

          {route.view === 'portfolio' ? (
            <PortfolioMapView />
          ) : route.view === 'elevator' ? (
            <ElevatorGameView
              key={`elev-${resetNonce}`}
              bestElevatorScore={progress.bestElevatorScore}
              onElevatorCompleted={handleElevatorCompleted}
              onPillarMastered={handlePillarMastered}
            />
          ) : (
            <PillarView
              pillarId={route.pillarId}
              focusVideo={route.focusVideo}
              highlightedProductId={route.productId}
              masteredPillars={progress.masteredPillars}
            />
          )}

          <footer className="site-footer">
            <span>
              <strong>Broadcom ISG Sales Studio</strong> · Interactive 30-Product Portfolio &amp; 3D Elevator Pitch
            </span>
            <span>5 Pillars · 7 Divisions · All SE Explainer Videos</span>
          </footer>
        </main>
      </div>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ElevatorScorecardDialog
        open={Boolean(elevatorSummary)}
        summary={elevatorSummary}
        bestScore={progress.bestElevatorScore}
        onClose={() => setElevatorSummary(null)}
        onPlayAgain={() => {
          setElevatorSummary(null);
          setResetNonce((prev) => prev + 1);
        }}
      />
      <CertificateDialog
        open={certOpen}
        score={progress.bestElevatorScore}
        masteredCount={progress.masteredPillars.length}
        onClose={() => setCertOpen(false)}
        onReset={handleResetProgress}
      />
    </div>
  );
}
