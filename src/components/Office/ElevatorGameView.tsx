import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Building2,
  Layers,
  Rocket,
  Shuffle,
} from 'lucide-react';
import { ALL_PRODUCTS, PILLARS, getDivisionInfo, getProductById } from '../../data/portfolioData';
import { ELEVATOR_INTRO_BEATS, ELEVATOR_SCENARIO_SETS } from '../../data/elevatorFloors';
import { drawDynamicElevatorRun, evaluateElevatorPitch } from '../../logic/elevatorEngine';
import { buildPillarHref, buildPortfolioHref } from '../../logic/router';
import {
  isSfxEnabled,
  playConflict,
  playDealClosed,
  playDrop,
  playElevatorAscend,
  playElevatorDing,
  playPickup,
  playTick,
  playVictoryFanfare,
  setSfxEnabled as setAudioSfxEnabled,
} from '../../logic/soundFx';
import type {
  ElevatorFloor,
  ElevatorPhase,
  ElevatorPitchResult,
  ElevatorTrackId,
  PillarId,
} from '../../types/isg';
import {
  ELEVATOR_EASTER_EGGS,
  Elevator3DScene,
  type ElevatorFxTrigger,
} from './Elevator3DScene';

export interface ElevatorSummaryData {
  score: number;
  arrMillions: number;
  maxStreak: number;
  bullseyesHit: number;
  floorsCleared: number;
  reachedPenthouse: boolean;
  scenarioLabel: string;
}

interface ElevatorGameViewProps {
  bestElevatorScore: number;
  discoveredEasterEggs: string[];
  onDiscoverEasterEgg: (eggId: string) => boolean;
  onElevatorProgress: (score: number, arrMillions: number) => void;
  onOpenCertificate: () => void;
  onElevatorCompleted: (summary: ElevatorSummaryData) => void;
  onPillarMastered: (pillarId: PillarId) => void;
}

const RECENT_FLOORS_SESSION_KEY = 'isg-elevator-recent-floors-v1';

function readRecentFloorIds(): string[] {
  try {
    const raw = sessionStorage.getItem(RECENT_FLOORS_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function recordRunFloorIds(newIds: string[]): string[] {
  const prev = readRecentFloorIds();
  const combined = [...prev, ...newIds].slice(-15);
  try {
    sessionStorage.setItem(RECENT_FLOORS_SESSION_KEY, JSON.stringify(combined));
  } catch {
    /* ignore */
  }
  return combined;
}

function getTrackLabel(trackId: ElevatorTrackId): string {
  if (trackId === 'dynamic') {
    return 'Dynamic Mix (20-Scenario Pool)';
  }
  return ELEVATOR_SCENARIO_SETS.find((s) => s.id === trackId)?.label ?? 'Dynamic Mix';
}

export function ElevatorGameView({
  bestElevatorScore,
  discoveredEasterEggs,
  onDiscoverEasterEgg,
  onElevatorProgress,
  onOpenCertificate,
  onElevatorCompleted,
  onPillarMastered,
}: ElevatorGameViewProps) {
  const [trackId, setTrackId] = useState<ElevatorTrackId>('dynamic');
  const [floors, setFloors] = useState<ElevatorFloor[]>(() => {
    const recent = readRecentFloorIds();
    const drawn = drawDynamicElevatorRun('dynamic', recent);
    recordRunFloorIds(drawn.map((f) => f.id));
    return drawn;
  });
  const [runNumber, setRunNumber] = useState(1);
  const [phase, setPhase] = useState<ElevatorPhase>('intro');
  const [introBeatIndex, setIntroBeatIndex] = useState(0);
  const [floorIdx, setFloorIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() => floors[0]?.durationSec ?? 28);
  const [score, setScore] = useState(0);
  const [arrMillions, setArrMillions] = useState(0);
  const [streak, setStreak] = useState(1);
  const [maxStreak, setMaxStreak] = useState(1);
  const [bullseyesHit, setBullseyesHit] = useState(0);
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<ElevatorPitchResult | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState(() => isSfxEnabled());
  const [fxTrigger, setFxTrigger] = useState<ElevatorFxTrigger | null>(null);

  const fxCounterRef = useRef(0);
  const phaseTimeoutRef = useRef<number | null>(null);

  const currentFloor = floors[floorIdx] ?? floors[0];
  const nextFloor = floors[floorIdx + 1];
  const activeTrackLabel = getTrackLabel(trackId);

  const clearScheduledPhase = useCallback(() => {
    if (phaseTimeoutRef.current !== null) {
      window.clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => () => clearScheduledPhase(), [clearScheduledPhase]);

  const emitFx = useCallback((kind: ElevatorFxTrigger['kind'], label?: string) => {
    fxCounterRef.current += 1;
    setFxTrigger({ id: fxCounterRef.current, kind, label });
  }, []);

  const startFloorBoarding = useCallback(
    (targetIdx: number, targetFloors = floors) => {
      clearScheduledPhase();
      const targetFloor = targetFloors[targetIdx] ?? targetFloors[0];
      setFloorIdx(targetIdx);
      setSecondsLeft(targetFloor.durationSec);
      setSelectedCardIds([]);
      setLastResult(null);
      setPhase('boarding');
      playElevatorDing();

      phaseTimeoutRef.current = window.setTimeout(() => {
        setPhase('playing');
      }, 1150);
    },
    [clearScheduledPhase, floors],
  );

  const launchFreshRide = useCallback(
    (nextTrackId: ElevatorTrackId, skipLobbyIntro = false) => {
      clearScheduledPhase();
      const recent = readRecentFloorIds();
      const freshFloors = drawDynamicElevatorRun(nextTrackId, recent);
      if (nextTrackId === 'dynamic') {
        recordRunFloorIds(freshFloors.map((f) => f.id));
      }
      setTrackId(nextTrackId);
      setFloors(freshFloors);
      setRunNumber((prev) => prev + 1);
      setScore(0);
      setArrMillions(0);
      setStreak(1);
      setMaxStreak(1);
      setBullseyesHit(0);
      setIntroBeatIndex(0);
      setFloorIdx(0);
      setSecondsLeft(freshFloors[0].durationSec);
      setSelectedCardIds([]);
      setLastResult(null);

      if (skipLobbyIntro) {
        startFloorBoarding(0, freshFloors);
      } else {
        setPhase('intro');
        playElevatorDing();
      }
    },
    [clearScheduledPhase, startFloorBoarding],
  );

  const handleDiscoverEggWithBonus = useCallback(
    (eggId: string) => {
      const isNew = onDiscoverEasterEgg(eggId);
      if (isNew) {
        const nextScore = score + 50;
        setScore(nextScore);
        onElevatorProgress(nextScore, arrMillions);
      }
    },
    [onDiscoverEasterEgg, onElevatorProgress, score, arrMillions],
  );

  const handleAdvanceIntro = useCallback(() => {
    if (introBeatIndex < ELEVATOR_INTRO_BEATS.length - 1) {
      setIntroBeatIndex((prev) => prev + 1);
      playPickup();
    } else {
      startFloorBoarding(0);
    }
  }, [introBeatIndex, startFloorBoarding]);

  const handleSkipIntro = useCallback(() => {
    startFloorBoarding(0);
  }, [startFloorBoarding]);

  // Pure countdown timer active only during 'playing'
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 0.25));
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Separate effect for countdown ticks & timeout conflict transition
  useEffect(() => {
    if (phase !== 'playing') return;
    if (secondsLeft > 0 && secondsLeft <= 5 && Math.abs(secondsLeft - Math.round(secondsLeft)) < 0.01) {
      playTick();
      return;
    }
    if (secondsLeft <= 0) {
      playConflict();
      setStreak(1);
      setLastResult({
        outcome: 'conflict',
        headline: 'Elevator Doors Closed!',
        seMessage: `Time ran out before ${currentFloor.label}’s ${currentFloor.requiredPillars.length}-pillar pitch was closed.`,
        executiveQuip: currentFloor.failQuip,
        isBullseye: false,
        basePoints: 0,
        bullseyeBonus: 0,
        speedBonus: 0,
        totalPoints: 0,
        dealValueAwarded: 0,
        recommendedPillarId: currentFloor.requiredPillars[0],
        missingPillars: currentFloor.requiredPillars,
        wrongCardIds: [],
      });
      setPhase('conflict');
    }
  }, [phase, secondsLeft, currentFloor]);

  const toggleCard = useCallback(
    (cardId: string) => {
      if (phase !== 'playing') return;
      setSelectedCardIds((prev) => {
        if (prev.includes(cardId)) {
          playDrop();
          return prev.filter((id) => id !== cardId);
        }
        playPickup();
        const incoming = getProductById(cardId);
        // If briefcase is already at capacity, replace same-pillar card first if present, otherwise replace last slot
        if (prev.length >= currentFloor.requiredPillars.length && incoming) {
          const samePillarIdx = prev.findIndex(
            (existingId) => getProductById(existingId)?.pillarId === incoming.pillarId,
          );
          if (samePillarIdx >= 0) {
            const copy = [...prev];
            copy[samePillarIdx] = cardId;
            return copy;
          }
          return [...prev.slice(0, currentFloor.requiredPillars.length - 1), cardId];
        }
        return [...prev, cardId];
      });
    },
    [phase, currentFloor.requiredPillars.length],
  );

  const advanceFromCelebrateToNextFloor = useCallback(() => {
    clearScheduledPhase();
    if (floorIdx >= floors.length - 1) return;
    playElevatorAscend();
    setPhase('ascending');
    phaseTimeoutRef.current = window.setTimeout(() => {
      startFloorBoarding(floorIdx + 1);
    }, 1050);
  }, [clearScheduledPhase, floorIdx, floors.length, startFloorBoarding]);

  const handlePitchDeal = useCallback(() => {
    if (phase !== 'playing') return;
    const res = evaluateElevatorPitch(currentFloor, selectedCardIds, secondsLeft, streak);
    setLastResult(res);

    if (res.outcome === 'incomplete') {
      playTick();
      emitFx('conflict', res.headline);
      return;
    }

    if (res.outcome === 'conflict') {
      playConflict();
      setStreak(1);
      emitFx('conflict', 'STACK CONFLICT!');
      setPhase('conflict');
      return;
    }

    const fastCloseBonus =
      currentFloor.durationSec > 0 && secondsLeft / currentFloor.durationSec >= 0.62 ? 50 : 0;
    const earnedPoints = res.totalPoints + fastCloseBonus;
    const nextScore = score + earnedPoints;
    const nextArr = arrMillions + res.dealValueAwarded;
    const nextStreak = Math.min(5, streak + 1);
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    const nextBullseyes = bullseyesHit + (res.isBullseye ? 1 : 0);

    setScore(nextScore);
    setArrMillions(nextArr);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);
    setBullseyesHit(nextBullseyes);

    currentFloor.requiredPillars.forEach((pid) => onPillarMastered(pid));
    onElevatorProgress(nextScore, nextArr);

    const callout = res.isBullseye
      ? fastCloseBonus > 0
        ? `⚡ FAST BULLSEYE +$${res.dealValueAwarded}M!`
        : `BULLSEYE +$${res.dealValueAwarded}M!`
      : fastCloseBonus > 0
        ? `⚡ FAST CLOSE +$${res.dealValueAwarded}M!`
        : `SIGNED +$${res.dealValueAwarded}M!`;

    emitFx('signed', callout);

    if (fastCloseBonus > 0) {
      setLastResult({
        ...res,
        totalPoints: earnedPoints,
        seMessage: `${res.seMessage} Lightning Close Bonus (+50 pts)!`,
      });
    }

    if (floorIdx >= floors.length - 1) {
      playVictoryFanfare();
      setPhase('finished');
      onElevatorCompleted({
        score: nextScore,
        arrMillions: nextArr,
        maxStreak: nextMaxStreak,
        bullseyesHit: nextBullseyes,
        floorsCleared: floors.length,
        reachedPenthouse: true,
        scenarioLabel: activeTrackLabel,
      });
    } else {
      playDealClosed(streak);
      setPhase('celebrating');
    }
  }, [
    phase,
    currentFloor,
    selectedCardIds,
    secondsLeft,
    streak,
    score,
    arrMillions,
    maxStreak,
    bullseyesHit,
    floorIdx,
    floors.length,
    activeTrackLabel,
    emitFx,
    onPillarMastered,
    onElevatorProgress,
    onElevatorCompleted,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'BUTTON' || target.tagName === 'A' || target.isContentEditable)
      ) {
        return;
      }

      if (phase === 'intro') {
        e.preventDefault();
        handleAdvanceIntro();
      } else if (phase === 'celebrating') {
        e.preventDefault();
        advanceFromCelebrateToNextFloor();
      } else if (phase === 'playing' && selectedCardIds.length > 0) {
        e.preventDefault();
        handlePitchDeal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    selectedCardIds.length,
    handleAdvanceIntro,
    advanceFromCelebrateToNextFloor,
    handlePitchDeal,
  ]);

  const handleRetryConflict = () => {
    if (lastResult && lastResult.wrongCardIds.length > 0) {
      const bad = new Set(lastResult.wrongCardIds);
      setSelectedCardIds((prev) => prev.filter((id) => !bad.has(id)));
    } else {
      setSelectedCardIds([]);
    }
    setSecondsLeft(currentFloor.durationSec);
    setLastResult(null);
    setPhase('playing');
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    setAudioSfxEnabled(next);
  };

  const totalEggs = Object.keys(ELEVATOR_EASTER_EGGS).length;

  return (
    <>
      <section
        className="uhero"
        style={{
          background:
            'linear-gradient(125deg, #101826 5%, #233876 70%, #2a3a8f 115%)',
        }}
      >
        <div className="uhero-inner">
          <span className="eyebrow">
            Broadcom ISG · Panoramic Glass Elevator Challenge · 20 Scenarios
          </span>
          <h1>Elevator Pitch Panic! (2 → 5 Pillars)</h1>
          <p>
            Step into the modern high-rise glass elevator with SE Alex, pitch real C-Suite
            executives as they board from Floor 10 to Floor 50 Penthouse, spot{' '}
            <strong>{totalEggs} hidden Easter eggs</strong>, and get fresh questions every ride!
          </p>
          <div className="mode-switch-row">
            <a className="mode-pill" style={{ textDecoration: 'none' }} href={buildPortfolioHref()}>
              <Layers size={15} aria-hidden="true" />
              Portfolio Map
            </a>

            <button
              type="button"
              className={`mode-pill ${trackId === 'dynamic' ? 'active' : ''}`}
              onClick={() => launchFreshRide('dynamic', phase !== 'intro')}
              title="Draws 5 non-repeating questions across all 20 scenarios every playthrough"
            >
              <Shuffle size={15} aria-hidden="true" />
              Dynamic Mix (Fresh Run)
            </button>

            {ELEVATOR_SCENARIO_SETS.map((set) => (
              <button
                key={set.id}
                type="button"
                className={`mode-pill ${trackId === set.id ? 'active' : ''}`}
                onClick={() => launchFreshRide(set.id, phase !== 'intro')}
              >
                <Building2 size={15} aria-hidden="true" />
                {set.label.split(' · ')[0]} · {set.label.split(' · ')[1]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="content-wrap">
        <section className="section-block" aria-labelledby="elevator-stage-heading">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 10,
            }}
          >
            <div>
              <span className="kind">
                {activeTrackLabel} · Ride #{runNumber} ·{' '}
                {phase === 'intro'
                  ? 'Lobby Briefing'
                  : `${currentFloor.label} (${currentFloor.requiredPillars.length} Pillars)`}
              </span>
              <h2 id="elevator-stage-heading" className="section-title" style={{ marginBottom: 0 }}>
                {phase === 'intro'
                  ? 'Inside the High-Rise Glass Elevator (Keys 1–0 & Enter Supported)'
                  : currentFloor.title}
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {bestElevatorScore > 0 && (
                <span className="pillar-tag">Best: {bestElevatorScore} pts</span>
              )}
              <button
                type="button"
                className="btn sm"
                onClick={() => launchFreshRide('dynamic', true)}
                title="Draw 5 brand-new non-repeating questions immediately"
              >
                <Shuffle size={14} aria-hidden="true" />
                New Questions
              </button>
              <button type="button" className="btn sm" onClick={onOpenCertificate}>
                <Award size={14} aria-hidden="true" />
                Wall Certificate
              </button>
              {phase === 'finished' && (
                <button
                  type="button"
                  className="btn primary sm"
                  onClick={() => launchFreshRide(trackId, true)}
                >
                  <Rocket size={15} aria-hidden="true" />
                  Ride Again (Fresh Questions)!
                </button>
              )}
            </div>
          </div>

          <Elevator3DScene
            phase={phase}
            introBeatIndex={introBeatIndex}
            floors={floors}
            currentFloor={currentFloor}
            nextFloorLabel={nextFloor?.label}
            secondsLeft={secondsLeft}
            arrMillions={arrMillions}
            score={score}
            streak={streak}
            selectedCardIds={selectedCardIds}
            lastResult={lastResult}
            sfxEnabled={sfxEnabled}
            fxTrigger={fxTrigger}
            discoveredEasterEggs={discoveredEasterEggs}
            onDiscoverEasterEgg={handleDiscoverEggWithBonus}
            onToggleSfx={handleToggleSfx}
            onAdvanceIntro={handleAdvanceIntro}
            onSkipIntro={handleSkipIntro}
            onTogglePause={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            onRetryConflict={handleRetryConflict}
            onAdvanceAfterCelebrate={advanceFromCelebrateToNextFloor}
            onToggleCard={toggleCard}
            onClearPitch={() => setSelectedCardIds([])}
            onPitchDeal={handlePitchDeal}
          />
        </section>

        {/* Collapsible 30-Product Reference Sheet with Direct Pillar Deep-Links */}
        <section className="section-block">
          <details className="paper-card">
            <summary style={{ fontWeight: 800, cursor: 'pointer', fontSize: '0.96rem' }}>
              Full 30-Product Broadcom ISG Quick Reference (Click Any Product for Details)
            </summary>
            <div className="cards-grid" style={{ marginTop: 14 }}>
              {ALL_PRODUCTS.map((product) => {
                const pillar = PILLARS.find((p) => p.id === product.pillarId)!;
                const div = getDivisionInfo(product.division);
                return (
                  <a
                    key={product.id}
                    href={buildPillarHref(pillar.id, { productId: product.id })}
                    className="block-card"
                    style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
                  >
                    <div className="block-card-top">
                      <span className="pillar-tag">
                        P{pillar.number} · {pillar.shortName} · {div.code}
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </div>
                    <h3>{product.name}</h3>
                    <p>{product.tagline}</p>
                  </a>
                );
              })}
            </div>
          </details>

          <div style={{ marginTop: 14 }}>
            <a className="btn sm" href={buildPortfolioHref()}>
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Interactive Portfolio Map
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
