import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Printer,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { PILLARS } from '../../data/portfolioData';
import { getElevatorRank } from '../../logic/elevatorEngine';
import { buildPillarHref } from '../../logic/router';
import type { PillarId } from '../../types/isg';
import type { ElevatorSummaryData } from '../Office/ElevatorGameView';

export type CertificateStyleVariant = 'parchment' | 'midnight';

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

      <ol
        style={{
          margin: '0 0 16px',
          paddingInlineStart: 20,
          display: 'grid',
          gap: 8,
          fontSize: '0.92rem',
        }}
      >
        <li>
          <strong>Explore the Architectural Blueprint:</strong> View all 30 official Broadcom ISG
          products across 5 Layers, 7 Divisions, and 4 Cross-Pillar Solution Lenses. Click any
          product card to open its full breakdown and SE Alex audio briefing.
        </li>
        <li>
          <strong>Board the 3D Glass Elevator:</strong> Walk in with SE Alex, pitch real
          C-Suite executives as they step inside (click cards or press keys{' '}
          <code>1</code>–<code>0</code>, then hit <code>Enter</code> to close!), and climb to
          Floor 50.
        </li>
        <li>
          <strong>Fresh Questions &amp; 5 Hidden Easter Eggs:</strong>{' '}
          <em>Dynamic Mix</em> draws non-repeating questions from a 20-scenario pool every ride —
          plus 4 clickable Easter eggs hidden inside the 3D elevator &amp; skyline, and a 5th
          secret 1964 Mainframe display mode (triple-click the overhead floor sign or type{' '}
          <code>1964</code>).
        </li>
        <li>
          <strong>Print Your Wall Certificate:</strong> Open <strong>Certificate</strong> anytime
          in the top bar, enter your name, and print a single-page A4 Landscape credential to hang
          above your monitor!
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
  onOpenCertificate: () => void;
}

export function ElevatorScorecardDialog({
  open,
  summary,
  bestScore,
  onClose,
  onPlayAgain,
  onOpenCertificate,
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
          <strong style={{ fontSize: '1.15rem', display: 'block' }}>
            {summary.bullseyesHit} / 5
          </strong>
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
            <a key={p.id} className="btn sm" href={buildPillarHref(p.id)} onClick={onClose}>
              P{p.number} · {p.shortName}
            </a>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 }}>
        <button
          type="button"
          className="btn"
          onClick={() => {
            onClose();
            onOpenCertificate();
          }}
        >
          <Printer size={15} aria-hidden="true" />
          Print Wall Certificate
        </button>
        <button type="button" className="btn primary" onClick={onPlayAgain}>
          <Building2 size={15} aria-hidden="true" />
          Ride Again (New Questions)!
        </button>
      </div>
    </dialog>
  );
}

export interface WallCertificateSheetProps {
  recipientName: string;
  recipientRole: string;
  score: number;
  arrMillions: number;
  masteredPillars: PillarId[];
  easterEggsCount: number;
  variant: CertificateStyleVariant;
}

export function WallCertificateSheet({
  recipientName,
  recipientRole,
  score,
  arrMillions,
  masteredPillars,
  easterEggsCount,
  variant,
}: WallCertificateSheetProps) {
  const masteredSet = new Set(masteredPillars);
  const allMastered = masteredPillars.length >= PILLARS.length;
  const rank = getElevatorRank(arrMillions, allMastered);

  const displayName = recipientName.trim() || 'Broadcom ISG Portfolio Champion';
  const displayRole = recipientRole.trim() || 'Enterprise Account Executive · Broadcom ISG';

  const issuedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return 'Dec 2026';
    }
  }, []);

  const credentialId = useMemo(() => {
    const seed = `${displayName}-${score}-${masteredPillars.length}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
    }
    return `ISG-${String(100000 + Math.abs(hash))}`;
  }, [displayName, score, masteredPillars.length]);

  return (
    <div className={`wall-cert ${variant}`}>
      <div className="wall-cert-frame">
        {/* Corner Ornamental Brackets */}
        <span className="cert-corner tl" aria-hidden="true" />
        <span className="cert-corner tr" aria-hidden="true" />
        <span className="cert-corner bl" aria-hidden="true" />
        <span className="cert-corner br" aria-hidden="true" />

        {/* Top Crest */}
        <header className="wall-cert-header">
          <div className="wall-cert-crest">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="2" />
              <path
                d="M8 18.5L14 7.5L20 18.5H8Z"
                stroke="#ff7a1a"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="15" r="2.2" fill="#ff7a1a" />
            </svg>
            <span>BROADCOM INFRASTRUCTURE SOFTWARE GROUP · SALES STUDIO ACADEMY</span>
          </div>
          <h3 className="wall-cert-title">CERTIFICATE OF PORTFOLIO MASTERY</h3>
          <p className="wall-cert-kicker">
            OFFICIAL WORKSTATION CREDENTIAL · 30-PRODUCT CROSS-PILLAR ARCHITECTURE
          </p>
        </header>

        {/* Recipient Section */}
        <div className="wall-cert-recipient">
          <span className="wall-cert-presented">PROUDLY PRESENTED TO</span>
          <div className="wall-cert-name">{displayName}</div>
          <div className="wall-cert-role">{displayRole}</div>
        </div>

        {/* Citation */}
        <p className="wall-cert-citation">
          For demonstrating architectural command across the{' '}
          <strong>Broadcom Infrastructure Software Group (ISG)</strong> stack — uniting{' '}
          <strong>Private Cloud &amp; z/OS Mainframe Infrastructure</strong>,{' '}
          <strong>Networking</strong>, <strong>Platform</strong>, <strong>Data Layer</strong>, and{' '}
          <strong>Zero-Trust AI Security</strong> atop Broadcom Silicon across all{' '}
          <strong>30 Official Products &amp; 7 Business Divisions</strong>.
        </p>

        {/* 5 Architectural Pillar Medallions */}
        <div className="wall-cert-pillars">
          {PILLARS.map((pillar) => {
            const done = masteredSet.has(pillar.id);
            return (
              <div
                key={pillar.id}
                className={`wall-cert-pillar-chip ${done ? 'mastered' : ''}`}
              >
                <span className="wall-cert-pillar-num">0{pillar.number}</span>
                <span className="wall-cert-pillar-label">{pillar.shortName}</span>
                <span className="wall-cert-pillar-check" aria-hidden="true">
                  {done ? '✓' : '•'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Metrics Strip */}
        <div className="wall-cert-metrics">
          <div className="wall-cert-stat">
            <span>CERTIFIED RANK</span>
            <strong>{rank.title}</strong>
          </div>
          <div className="wall-cert-stat">
            <span>PEAK ARR CLOSED</span>
            <strong>${arrMillions}M / $120M</strong>
          </div>
          <div className="wall-cert-stat">
            <span>ELEVATOR HIGH SCORE</span>
            <strong>{score.toLocaleString('en-US')} PTS</strong>
          </div>
          <div className="wall-cert-stat">
            <span>CABIN SECRETS FOUND</span>
            <strong>
              {easterEggsCount} / 5 {easterEggsCount >= 5 ? '★ MASTER HUNTER' : 'DISCOVERED'}
            </strong>
          </div>
        </div>

        {/* Signatures & Gold Foil Embossed Seal */}
        <footer className="wall-cert-footer">
          <div className="wall-cert-sig">
            <svg
              className="wall-cert-sig-svg"
              viewBox="0 0 180 42"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 30 C28 8, 44 10, 52 28 C58 18, 72 12, 86 27 C98 20, 118 14, 164 24"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <div className="wall-cert-sig-line" />
            <strong>SE Alex</strong>
            <span>Principal Solutions Engineer · ISG Express Lift</span>
          </div>

          {/* Embossed Gold Foil Seal SVG */}
          <div className="wall-cert-seal" aria-label="Floor 50 Penthouse Certified Seal">
            <svg width="92" height="92" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="46" fill="#f59e0b" fillOpacity="0.16" />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              <circle cx="50" cy="50" r="35" fill="#fbbf24" fillOpacity="0.22" stroke="#b45309" strokeWidth="2" />
              <path
                d="M50 22L55.5 36.5L71 37.5L59 47.5L63 62.5L50 54L37 62.5L41 47.5L29 37.5L44.5 36.5L50 22Z"
                fill="#d97706"
              />
              <text
                x="50"
                y="76"
                textAnchor="middle"
                fill="currentColor"
                fontSize="8.5"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
              >
                {allMastered ? 'FL 50 PENTHOUSE' : `${masteredPillars.length}/5 PILLARS`}
              </text>
              <text
                x="50"
                y="86"
                textAnchor="middle"
                fill="currentColor"
                fontSize="7.2"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                ISG CERTIFIED
              </text>
            </svg>
          </div>

          <div className="wall-cert-sig">
            <div className="wall-cert-serial">ID #{credentialId}</div>
            <div className="wall-cert-sig-line" />
            <strong>Issued {issuedDate}</strong>
            <span>Broadcom ISG Portfolio &amp; 3D Elevator Studio</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

interface CertificateDialogProps {
  open: boolean;
  score: number;
  arrMillions: number;
  masteredPillars: PillarId[];
  easterEggsCount: number;
  recipientName: string;
  recipientRole: string;
  variant: CertificateStyleVariant;
  onChangeName: (name: string) => void;
  onChangeRole: (role: string) => void;
  onChangeVariant: (variant: CertificateStyleVariant) => void;
  onClose: () => void;
  onReset: () => void;
}

export function CertificateDialog({
  open,
  score,
  arrMillions,
  masteredPillars,
  easterEggsCount,
  recipientName,
  recipientRole,
  variant,
  onChangeName,
  onChangeRole,
  onChangeVariant,
  onClose,
  onReset,
}: CertificateDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [printHintShown, setPrintHintShown] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handlePrint = () => {
    setPrintHintShown(true);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const allMastered = masteredPillars.length >= PILLARS.length;

  return (
    <dialog
      ref={dialogRef}
      className="studio-dialog cert-dialog-wide"
      onClose={onClose}
      aria-labelledby="cert-dialog-title"
    >
      <div className="dialog-head">
        <h2 id="cert-dialog-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Award size={22} style={{ color: 'var(--acc)' }} aria-hidden="true" />
          Printable Broadcom ISG Wall Certificate
        </h2>
        <button type="button" className="btn sm" onClick={onClose} aria-label="Close certificate">
          <X size={15} aria-hidden="true" />
          Close
        </button>
      </div>

      {/* Personalization & Print Toolbar */}
      <div className="cert-customizer-bar">
        <label className="cert-field">
          <span>Your Name (Printed on Certificate)</span>
          <input
            type="text"
            value={recipientName}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="e.g. Alex Mercer"
            maxLength={48}
          />
        </label>

        <label className="cert-field">
          <span>Title / Region</span>
          <input
            type="text"
            value={recipientRole}
            onChange={(e) => onChangeRole(e.target.value)}
            placeholder="Enterprise Account Executive · EMEA"
            maxLength={64}
          />
        </label>

        <div className="cert-field" style={{ flex: '0 0 auto' }}>
          <span>Paper Finish</span>
          <div className="view-switch" role="group" aria-label="Certificate color style">
            <button
              type="button"
              className={`view-switch-btn ${variant === 'parchment' ? 'active' : ''}`}
              onClick={() => onChangeVariant('parchment')}
            >
              Ivory &amp; Gold (Ink-Saver)
            </button>
            <button
              type="button"
              className={`view-switch-btn ${variant === 'midnight' ? 'active' : ''}`}
              onClick={() => onChangeVariant('midnight')}
            >
              Midnight &amp; Gold
            </button>
          </div>
        </div>
      </div>

      {!allMastered && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            background: 'var(--accs)',
            border: '1px solid var(--acc)',
            fontSize: '0.82rem',
            marginBottom: 12,
          }}
        >
          <Sparkles size={15} style={{ color: 'var(--acctx)', flexShrink: 0 }} aria-hidden="true" />
          <span>
            <strong>{masteredPillars.length} of 5 Pillars mastered so far.</strong> Reach Floor 50
            Penthouse in the 3D Elevator to unlock the full 5-Pillar Gold Penthouse Seal — or print
            your current progress right now!
          </span>
        </div>
      )}

      {allMastered && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            background: 'var(--ok-soft)',
            border: '1px solid var(--ok)',
            fontSize: '0.82rem',
            fontWeight: 700,
            marginBottom: 12,
          }}
        >
          <CheckCircle2 size={16} style={{ color: 'var(--ok)', flexShrink: 0 }} aria-hidden="true" />
          <span>
            All 5 Broadcom ISG Pillars Mastered — Official Floor 50 Penthouse Seal Unlocked! Ready
            to print and hang above your PC.
          </span>
        </div>
      )}

      {/* Live Preview of the Wall Certificate */}
      <div className="cert-preview-scroll">
        <WallCertificateSheet
          recipientName={recipientName}
          recipientRole={recipientRole}
          score={score}
          arrMillions={arrMillions}
          masteredPillars={masteredPillars}
          easterEggsCount={easterEggsCount}
          variant={variant}
        />
      </div>

      {printHintShown && (
        <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: 'var(--mu)' }}>
          Tip: In your browser print dialog, select <strong>Landscape</strong> orientation and enable{' '}
          <strong>Background graphics</strong> for crisp gold borders.
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginTop: 14,
        }}
      >
        <button type="button" className="btn sm" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset Progress
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn primary" onClick={handlePrint}>
            <Printer size={16} aria-hidden="true" />
            Print Certificate (A4 Landscape)
          </button>
        </div>
      </div>
    </dialog>
  );
}
