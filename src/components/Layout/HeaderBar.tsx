import { Award, Building2, Check, HelpCircle, Layers, Moon, Sun } from 'lucide-react';
import { PILLARS } from '../../data/portfolioData';
import {
  buildElevatorHref,
  buildPillarHref,
  buildPortfolioHref,
  type AppRoute,
} from '../../logic/router';
import type { PillarId } from '../../types/isg';

interface HeaderBarProps {
  route: AppRoute;
  masteredPillars: PillarId[];
  score: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenCertificate: () => void;
}

export function HeaderBar({
  route,
  masteredPillars,
  score,
  theme,
  onToggleTheme,
  onOpenHelp,
  onOpenCertificate,
}: HeaderBarProps) {
  const masteredSet = new Set(masteredPillars);
  const allMastered = masteredPillars.length === PILLARS.length;

  return (
    <header>
      <div className="brandrow">
        <a className="brand" href={buildPortfolioHref()}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="14" rx="3" stroke="#ffffff" strokeWidth="2" />
              <circle cx="8" cy="11" r="2.2" fill="#ff7a1a" />
              <circle cx="16" cy="11" r="2.2" fill="#74c0fc" />
              <path d="M10.2 11h3.6" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span>
            ISG <b>Sales Studio</b>
            <span className="brand-sub">Broadcom Infrastructure Software Group</span>
          </span>
        </a>

        <div className="header-actions">
          <div className="score-pill" aria-label={`Progress: ${masteredPillars.length} of 5 pillars, ${score} points`}>
            <Award size={16} aria-hidden="true" />
            <span>
              {masteredPillars.length}/5 Pillars · {score} pts
            </span>
          </div>

          <button
            type="button"
            className={`header-btn ${allMastered ? 'accent' : ''}`}
            onClick={onOpenCertificate}
            title="Open & Print Your Broadcom ISG Wall Certificate"
          >
            <Award size={16} aria-hidden="true" />
            <span>Certificate</span>
          </button>

          <button
            type="button"
            className="header-btn"
            onClick={onOpenHelp}
            aria-label="Open guide"
          >
            <HelpCircle size={16} aria-hidden="true" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            className="header-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      <nav className="topics-bar" aria-label="Main navigation">
        <a
          className="topic-pill"
          href={buildPortfolioHref()}
          aria-current={route.view === 'portfolio' ? 'page' : undefined}
        >
          <Layers size={14} aria-hidden="true" />
          Portfolio Map
        </a>

        <a
          className="topic-pill"
          href={buildElevatorHref()}
          aria-current={route.view === 'elevator' ? 'page' : undefined}
        >
          <Building2 size={14} aria-hidden="true" />
          3D Elevator Pitch (2–5 Pillars)
        </a>

        {PILLARS.map((pillar) => {
          const isCurrent = route.view === 'pillar' && route.pillarId === pillar.id;
          const isDone = masteredSet.has(pillar.id);
          return (
            <a
              key={pillar.id}
              className="topic-pill"
              href={buildPillarHref(pillar.id)}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <span>
                {pillar.number}. {pillar.shortName}
              </span>
              {isDone && (
                <span className="topic-check" title="Pillar pitched in Elevator" aria-label="mastered">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
              )}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
