import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Building2, Layers, Rocket } from 'lucide-react';
import { ALL_PRODUCTS, PILLARS, getDivisionInfo } from '../../data/portfolioData';
import { ELEVATOR_INTRO_BEATS, ELEVATOR_SCENARIO_SETS } from '../../data/elevatorFloors';
import { evaluateElevatorPitch } from '../../logic/elevatorEngine';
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
  ElevatorPhase,
  ElevatorPitchResult,
  ElevatorScenarioSet,
  PillarId,
} from '../../types/isg';
import { Elevator3DScene, type ElevatorFxTrigger } from './Elevator3DScene';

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
  onElevatorCompleted: (summary: ElevatorSummaryData) => void;
  onPillarMastered: (pillarId: PillarId) => void;
}

export function ElevatorGameView({
  bestElevatorScore,
  onElevatorCompleted,
  onPillarMastered,
}: ElevatorGameViewProps) {
  const [scenarioSetId, setScenarioSetId] = useState<ElevatorScenarioSet['id']>('cloud-ai');
  const [phase, setPhase] = useState<ElevatorPhase>('intro');
  const [introBeatIndex, setIntroBeatIndex] = useState(0);
  const [floorIdx, setFloorIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ELEVATOR_SCENARIO_SETS[0].floors[0].durationSec);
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

  const activeSet =
    ELEVATOR_SCENARIO_SETS.find((s) => s.id === scenarioSetId) ?? ELEVATOR_SCENARIO_SETS[0];
  const floors = activeSet.floors;
  const currentFloor = floors[floorIdx] ?? floors[0];
  const nextFloor = floors[floorIdx + 1];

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
      }, 1500);
    },
    [clearScheduledPhase, floors],
  );

  const switchScenarioSet = (newSetId: ElevatorScenarioSet['id']) => {
    clearScheduledPhase();
    const nextSet = ELEVATOR_SCENARIO_SETS.find((s) => s.id === newSetId) ?? ELEVATOR_SCENARIO_SETS[0];
    setScenarioSetId(newSetId);
    setScore(0);
    setArrMillions(0);
    setStreak(1);
    setMaxStreak(1);
    setBullseyesHit(0);
    setIntroBeatIndex(0);
    setFloorIdx(0);
    setSecondsLeft(nextSet.floors[0].durationSec);
    setSelectedCardIds([]);
    setLastResult(null);
    setPhase('intro');
    playElevatorDing();
  };

  const startNewRide = useCallback(() => {
    clearScheduledPhase();
    setScore(0);
    setArrMillions(0);
    setStreak(1);
    setMaxStreak(1);
    setBullseyesHit(0);
    setIntroBeatIndex(0);
    setFloorIdx(0);
    setSecondsLeft(floors[0].durationSec);
    setSelectedCardIds([]);
    setLastResult(null);
    setPhase('intro');
    playElevatorDing();
  }, [clearScheduledPhase, floors]);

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

  // Countdown timer active only during 'playing'
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 0.25);
        if (next > 0 && next <= 5 && Math.abs(next - Math.round(next)) < 0.01) {
          playTick();
        }
        if (next <= 0) {
          playConflict();
          setStreak(1);
          setLastResult({
            outcome: 'conflict',
            headline: 'Elevator Doors Closed!',
            seMessage: `Time ran out before ${currentFloor.label}’s ${currentFloor.requiredPillars.length}-pillar pitch was locked in.`,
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
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase, currentFloor]);

  const toggleCard = (cardId: string) => {
    if (phase !== 'playing') return;
    setSelectedCardIds((prev) => {
      if (prev.includes(cardId)) {
        playDrop();
        return prev.filter((id) => id !== cardId);
      }
      playPickup();
      if (prev.length >= currentFloor.requiredPillars.length) {
        return [...prev.slice(0, currentFloor.requiredPillars.length - 1), cardId];
      }
      return [...prev, cardId];
    });
  };

  const advanceFromCelebrateToNextFloor = useCallback(() => {
    clearScheduledPhase();
    if (floorIdx >= floors.length - 1) return;
    playElevatorAscend();
    setPhase('ascending');
    phaseTimeoutRef.current = window.setTimeout(() => {
      startFloorBoarding(floorIdx + 1);
    }, 1200);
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
      emitFx('conflict', 'PITCH REJECTED!');
      setPhase('conflict');
      return;
    }

    const nextScore = score + res.totalPoints;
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

    emitFx(
      'signed',
      res.isBullseye
        ? `BULLSEYE +$${res.dealValueAwarded}M!`
        : `SIGNED +$${res.dealValueAwarded}M!`,
    );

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
        scenarioLabel: activeSet.label,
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
    activeSet.label,
    emitFx,
    onPillarMastered,
    onElevatorCompleted,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;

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

  return (
    <>
      <section
        className="uhero"
        style={{ background: 'linear-gradient(125deg, #13162b 5%, #364fc7 115%)' }}
      >
        <div className="uhero-inner">
          <span className="eyebrow">Broadcom ISG · 30-Product Cross-Pillar Elevator Challenge</span>
          <h1>Elevator Pitch Panic! (2 → 5 Pillars)</h1>
          <p>
            Ride the panoramic 3D glass elevator alone with SE Alex, prep in the lobby, and pitch 5
            C-Suite executives up to Floor 50 Penthouse using all 30 official Broadcom ISG products!
          </p>
          <div className="mode-switch-row">
            <a className="mode-pill" style={{ textDecoration: 'none' }} href={buildPortfolioHref()}>
              <Layers size={15} aria-hidden="true" />
              Portfolio Map (All 30 Products)
            </a>
            {ELEVATOR_SCENARIO_SETS.map((set) => (
              <button
                key={set.id}
                type="button"
                className={`mode-pill ${scenarioSetId === set.id ? 'active' : ''}`}
                onClick={() => switchScenarioSet(set.id)}
              >
                <Building2 size={15} aria-hidden="true" />
                {set.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="content-wrap">
        <section className="section-block" aria-labelledby="elevator-stage-heading">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
            <div>
              <span className="kind">
                {activeSet.label} · {phase === 'intro' ? 'Lobby Intro' : `${currentFloor.label} (${currentFloor.requiredPillars.length} Pillars)`}
              </span>
              <h2 id="elevator-stage-heading" className="section-title" style={{ marginBottom: 0 }}>
                {phase === 'intro'
                  ? 'Inside the Express Glass Lift (Zero-Scroll HUD Selection)'
                  : currentFloor.title}
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {bestElevatorScore > 0 && (
                <span className="pillar-tag">Best: {bestElevatorScore} pts</span>
              )}
              {phase === 'finished' && (
                <button type="button" className="btn primary sm" onClick={startNewRide}>
                  <Rocket size={15} aria-hidden="true" />
                  Ride Again!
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
                    <h4>{product.name}</h4>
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
