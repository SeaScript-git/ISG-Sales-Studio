import { useEffect, useRef } from 'react';
import { Award, Building2, CheckCircle2, RotateCcw, X } from 'lucide-react';
import { PILLARS } from '../../data/portfolioData';
import { getElevatorRank } from '../../logic/elevatorEngine';
import { buildPillarHref } from '../../logic/router';
import type { ElevatorSummaryData } from '../Office/ElevatorGameView';

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog"
      onClose={onClose}
      aria-labelledby="help-dialog-title"
    >
      <div className="dialog-head">
        <h2 id="help-dialog-title">How the Broadcom ISG Sales Studio Works</h2>
        <button type="button" className="btn sm" onClick={onClose} aria-label="Close guide">
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </div>

      <ol style={{ margin: '0 0 16px', paddingInlineStart: 20, display: 'grid', gap: 8, fontSize: '0.92rem' }}>
        <li>
          <strong>Explore the Portfolio Map:</strong> View all 30 official Broadcom ISG products
          across 5 Pillars and 7 Divisions. Filter by division or click any product tile to jump
          directly to its full explanation and SE Explainer Video.
        </li>
        <li>
          <strong>Step Into the 3D Glass Elevator:</strong> In <em>Elevator Pitch Panic!</em>, you
          and SE Alex start alone in the lobby for a quick briefing, then 5 C-Suite executives
          board at Floors 10, 20, 30, 40, and 50 Penthouse.
        </li>
        <li>
          <strong>Combine 2 → 5 Pillars Directly in the HUD:</strong> Pick the matching Broadcom ISG
          products from the 10-card deck right inside the 3D elevator HUD and hit{' '}
          <strong>PITCH DEAL!</strong> before the doors open.
        </li>
        <li>
          <strong>Learn &amp; Replay:</strong> Use <strong>Ask SE Hint</strong> anytime or switch
          between <strong>Set A</strong> (Cloud, Private AI &amp; Zero Trust) and{' '}
          <strong>Set B</strong> (Mainframe, Telco, Supply Chain &amp; NetOps) to master all 30
          products!
        </li>
      </ol>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn primary" onClick={onClose}>
          Got It — Let’s Explore!
        </button>
      </div>
    </dialog>
  );
}

interface ElevatorScorecardDialogProps {
  open: boolean;
  summary: ElevatorSummaryData | null;
  bestScore: number;
  onClose: () => void;
  onPlayAgain: () => void;
}

export function ElevatorScorecardDialog({
  open,
  summary,
  bestScore,
  onClose,
  onPlayAgain,
}: ElevatorScorecardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!summary) return null;
  const rank = getElevatorRank(summary.arrMillions, summary.reachedPenthouse);

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog"
      onClose={onClose}
      aria-labelledby="elev-scorecard-title"
    >
      <div className="dialog-head">
        <h2 id="elev-scorecard-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building2 size={22} style={{ color: 'var(--acc)' }} aria-hidden="true" />
          Penthouse Pitch Scorecard
        </h2>
        <button type="button" className="btn sm" onClick={onClose} aria-label="Close scorecard">
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </div>

      <div
        style={{
          padding: 16,
          borderRadius: 12,
          background: summary.reachedPenthouse ? 'var(--ok-soft)' : 'var(--accs)',
          border: `1px solid ${summary.reachedPenthouse ? 'var(--ok)' : 'var(--acc)'}`,
          marginBottom: 14,
        }}
      >
        <div className="kind" style={{ marginBottom: 4 }}>
          {rank.badge} · {summary.scenarioLabel}
        </div>
        <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: 800 }}>{rank.title}</h3>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>{rank.summary}</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div className="paper-card" style={{ padding: 12 }}>
          <span className="kind">ARR Signed</span>
          <strong style={{ fontSize: '1.35rem', display: 'block' }}>${summary.arrMillions}M</strong>
        </div>
        <div className="paper-card" style={{ padding: 12 }}>
          <span className="kind">Elevator Score</span>
          <strong style={{ fontSize: '1.35rem', display: 'block' }}>
            {summary.score} pts {summary.score >= bestScore ? '🏆' : ''}
          </strong>
        </div>
        <div className="paper-card" style={{ padding: 12 }}>
          <span className="kind">Bullseye Pitches</span>
          <strong style={{ fontSize: '1.15rem', display: 'block' }}>{summary.bullseyesHit} / 5</strong>
        </div>
        <div className="paper-card" style={{ padding: 12 }}>
          <span className="kind">Peak Streak</span>
          <strong style={{ fontSize: '1.15rem', display: 'block' }}>{summary.maxStreak}x</strong>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: 6 }}>
          Review Any Pillar’s Products &amp; SE Video:
        </strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {PILLARS.map((p) => (
            <a
              key={p.id}
              className="btn sm"
              href={buildPillarHref(p.id)}
              onClick={onClose}
            >
              P{p.number} · {p.shortName}
            </a>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn primary" onClick={onPlayAgain}>
          <Building2 size={15} aria-hidden="true" />
          Ride Again!
        </button>
      </div>
    </dialog>
  );
}

interface CertificateDialogProps {
  open: boolean;
  score: number;
  masteredCount: number;
  onClose: () => void;
  onReset: () => void;
}

export function CertificateDialog({
  open,
  score,
  masteredCount,
  onClose,
  onReset,
}: CertificateDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog"
      onClose={onClose}
      aria-labelledby="cert-dialog-title"
    >
      <div className="dialog-head">
        <h2 id="cert-dialog-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Award size={22} style={{ color: 'var(--acc)' }} aria-hidden="true" />
          Broadcom ISG Portfolio Champion
        </h2>
        <button type="button" className="btn sm" onClick={onClose} aria-label="Close certificate">
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </div>

      <div
        style={{
          padding: 16,
          borderRadius: 12,
          background: 'var(--ok-soft)',
          border: '1px solid var(--ok)',
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 4 }}>
          <CheckCircle2 size={18} style={{ color: 'var(--ok)' }} aria-hidden="true" />
          All {masteredCount} of 5 Broadcom ISG Pillars Mastered!
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>
          High Score: <strong>{score} points</strong>. You successfully pitched cross-pillar
          solutions spanning Infrastructure (Open &amp; Mainframe), Networking, Platform, Data
          Layer, and Security.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
        <button type="button" className="btn sm" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset Progress
        </button>
        <button type="button" className="btn primary" onClick={onClose}>
          Continue Exploring
        </button>
      </div>
    </dialog>
  );
}
