import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { HeaderBar } from './components/Layout/HeaderBar';
import { Sidebar } from './components/Layout/Sidebar';
import {
  CertificateDialog,
  type CertificateStyleVariant,
  ElevatorScorecardDialog,
  HelpDialog,
  WallCertificateSheet,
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
  const mainPaneRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState<StudioProgress>(() => loadProgress());
  const discoveredEggsRef = useRef<string[]>(progress.discoveredEasterEggs);
  discoveredEggsRef.current = progress.discoveredEasterEggs;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [certVariant, setCertVariant] = useState<CertificateStyleVariant>('parchment');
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

  // Reset main-pane scroll on navigation unless deep-linking to a video or product card
  useEffect(() => {
    const keepTargetScroll =
      route.view === 'pillar' && (route.focusVideo || Boolean(route.productId));
    if (!keepTargetScroll) {
      mainPaneRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route]);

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

  const handleDiscoverEasterEgg = useCallback((eggId: string): boolean => {
    if (discoveredEggsRef.current.includes(eggId)) return false;
    const nextEggs = [...discoveredEggsRef.current, eggId];
    discoveredEggsRef.current = nextEggs;
    setProgress((prev) => {
      const updated: StudioProgress = {
        ...prev,
        discoveredEasterEggs: nextEggs,
        bestElevatorScore: prev.bestElevatorScore + 50,
      };
      saveProgress(updated);
      return updated;
    });
    return true;
  }, []);

  const handleElevatorProgress = useCallback((runScore: number, runArr: number) => {
    setProgress((prev) => {
      const nextScore = Math.max(prev.bestElevatorScore, runScore);
      const nextArr = Math.max(prev.bestElevatorArr, runArr);
      if (nextScore === prev.bestElevatorScore && nextArr === prev.bestElevatorArr) {
        return prev;
      }
      const updated: StudioProgress = {
        ...prev,
        bestElevatorScore: nextScore,
        bestElevatorArr: nextArr,
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleChangeCertName = useCallback((name: string) => {
    setProgress((prev) => {
      const updated: StudioProgress = { ...prev, certificateName: name };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleChangeCertRole = useCallback((role: string) => {
    setProgress((prev) => {
      const updated: StudioProgress = { ...prev, certificateRole: role };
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
        ? 'Elevator Pitch Panic · Modern Glass Elevator (20 Scenarios)'
        : `Pillar ${getPillarById(route.pillarId).number} · ${getPillarById(route.pillarId).name}`;

  return (
    <>
      <div className="app-shell">
        <a
          className="skip-link"
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            mainPaneRef.current?.focus();
            mainPaneRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
          }}
        >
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

          <main ref={mainPaneRef} id="main-content" className="main-pane" tabIndex={-1}>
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
                discoveredEasterEggs={progress.discoveredEasterEggs}
                onDiscoverEasterEgg={handleDiscoverEasterEgg}
                onElevatorProgress={handleElevatorProgress}
                onOpenCertificate={() => setCertOpen(true)}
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
              <span>5 Pillars · 7 Divisions · Printable Wall Certificate</span>
            </footer>
          </main>
        </div>

        <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
        <ElevatorScorecardDialog
          open={Boolean(elevatorSummary)}
          summary={elevatorSummary}
          bestScore={progress.bestElevatorScore}
          onClose={() => setElevatorSummary(null)}
          onOpenCertificate={() => setCertOpen(true)}
          onPlayAgain={() => {
            setElevatorSummary(null);
            setResetNonce((prev) => prev + 1);
          }}
        />
        <CertificateDialog
          open={certOpen}
          score={progress.bestElevatorScore}
          arrMillions={progress.bestElevatorArr}
          masteredPillars={progress.masteredPillars}
          easterEggsCount={progress.discoveredEasterEggs.length}
          recipientName={progress.certificateName}
          recipientRole={progress.certificateRole}
          variant={certVariant}
          onChangeName={handleChangeCertName}
          onChangeRole={handleChangeCertRole}
          onChangeVariant={setCertVariant}
          onClose={() => setCertOpen(false)}
          onReset={handleResetProgress}
        />
      </div>

      {/* Dedicated A4 Landscape Print Portal (hidden on screen, sole output on window.print) */}
      <div className="print-certificate-portal" aria-hidden="true">
        <WallCertificateSheet
          recipientName={progress.certificateName}
          recipientRole={progress.certificateRole}
          score={progress.bestElevatorScore}
          arrMillions={progress.bestElevatorArr}
          masteredPillars={progress.masteredPillars}
          easterEggsCount={progress.discoveredEasterEggs.length}
          variant={certVariant}
        />
      </div>
    </>
  );
}
