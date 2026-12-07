import { Building2, Check, Layers, PlayCircle, RotateCcw, X } from 'lucide-react';
import { ALL_PRODUCTS, PILLARS } from '../../data/portfolioData';
import {
  buildElevatorHref,
  buildPillarHref,
  buildPortfolioHref,
  type AppRoute,
} from '../../logic/router';
import type { PillarId } from '../../types/isg';

interface SidebarProps {
  route: AppRoute;
  masteredPillars: PillarId[];
  score: number;
  isOpen: boolean;
  onClose: () => void;
  onResetProgress: () => void;
}

export function Sidebar({
  route,
  masteredPillars,
  score,
  isOpen,
  onClose,
  onResetProgress,
}: SidebarProps) {
  const masteredSet = new Set(masteredPillars);
  const pct = Math.round((masteredPillars.length / PILLARS.length) * 100);

  return (
    <>
      <div
        className={`drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Coaching navigation">
        <div className="sidebar-head">
          <div>
            <h2>ISG Portfolio Studio</h2>
            <p className="sidebar-sub">
              {ALL_PRODUCTS.length} Products · 5 Pillars · 3D Elevator
            </p>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="prog-row">
          <span>{masteredPillars.length}/5 Pillars</span>
          <span className="prog-track" aria-hidden="true">
            <span className="prog-fill" style={{ width: `${pct}%` }} />
          </span>
          <span>{score} pts</span>
        </div>

        <div className="side-group-title">Studio &amp; 3D Game</div>
        <ul className="side-list">
          <li>
            <a
              className={`side-item-btn ${route.view === 'portfolio' ? 'active' : ''}`}
              href={buildPortfolioHref()}
              onClick={onClose}
            >
              <Layers size={17} style={{ color: 'var(--acc)', flexShrink: 0 }} aria-hidden="true" />
              <span className="side-label">
                Portfolio Map
                <small>All 30 Broadcom ISG products</small>
              </span>
            </a>
          </li>
          <li>
            <a
              className={`side-item-btn ${route.view === 'elevator' ? 'active' : ''}`}
              href={buildElevatorHref()}
              onClick={onClose}
            >
              <Building2 size={17} style={{ color: '#3b5bdb', flexShrink: 0 }} aria-hidden="true" />
              <span className="side-label">
                Elevator Pitch Panic!
                <small>Floors 10→50 · 2 to 5 Pillars</small>
              </span>
            </a>
          </li>
        </ul>

        <div className="side-group-title">5 Pillar Deep Dives &amp; SE Videos</div>
        <ul className="side-list">
          {PILLARS.map((pillar) => {
            const isActive = route.view === 'pillar' && route.pillarId === pillar.id;
            const isDone = masteredSet.has(pillar.id);
            return (
              <li key={pillar.id}>
                <a
                  className={`side-item-btn ${isActive ? 'active' : ''}`}
                  href={buildPillarHref(pillar.id)}
                  onClick={onClose}
                >
                  <span className="side-num">P{pillar.number}</span>
                  <span className={`side-status ${isDone ? 'done' : ''}`} aria-hidden="true">
                    {isDone ? (
                      <Check size={12} strokeWidth={3} />
                    ) : (
                      <PlayCircle size={13} style={{ color: pillar.accentColor }} />
                    )}
                  </span>
                  <span className="side-label">
                    {pillar.shortName}
                    <small>{pillar.products.length} products · SE video</small>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        {(masteredPillars.length > 0 || score > 0) && (
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn sm"
              style={{ width: '100%' }}
              onClick={onResetProgress}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset Progress
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
