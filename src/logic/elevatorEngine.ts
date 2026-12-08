import { getPillarById, getProductById } from '../data/portfolioData';
import { ELEVATOR_SCENARIO_SETS } from '../data/elevatorFloors';
import type {
  ElevatorFloor,
  ElevatorPitchResult,
  ElevatorTrackId,
  PillarId,
  SalesRank,
} from '../types/isg';

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function drawDynamicElevatorRun(
  trackId: ElevatorTrackId,
  excludeFloorIds: string[] = [],
  shuffleDeck = true,
): ElevatorFloor[] {
  if (trackId !== 'dynamic') {
    const chosenSet =
      ELEVATOR_SCENARIO_SETS.find((s) => s.id === trackId) ?? ELEVATOR_SCENARIO_SETS[0];
    return chosenSet.floors.map((floor) => ({
      ...floor,
      deckProductIds: shuffleDeck ? shuffleArray(floor.deckProductIds) : [...floor.deckProductIds],
    }));
  }

  const fullExclude = new Set(excludeFloorIds);
  const lastRunExclude = new Set(excludeFloorIds.slice(-5));
  const floorCount = ELEVATOR_SCENARIO_SETS[0].floors.length;
  const drawn: ElevatorFloor[] = [];

  for (let tierIdx = 0; tierIdx < floorCount; tierIdx++) {
    const allTierCandidates = ELEVATOR_SCENARIO_SETS.map((set) => set.floors[tierIdx]).filter(
      Boolean,
    );
    let pool = allTierCandidates.filter((f) => !fullExclude.has(f.id));
    if (pool.length === 0) {
      pool = allTierCandidates.filter((f) => !lastRunExclude.has(f.id));
    }
    if (pool.length === 0) {
      pool = allTierCandidates;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    drawn.push({
      ...picked,
      deckProductIds: shuffleDeck
        ? shuffleArray(picked.deckProductIds)
        : [...picked.deckProductIds],
    });
  }

  return drawn;
}

export interface AlignedSlotState {
  slotCards: Array<string | undefined>;
  extraWarningCardIds: string[];
}

export function alignSelectionsToRequiredSlots(
  requiredPillars: PillarId[],
  selectedProductIds: string[],
): AlignedSlotState {
  const slotCards: Array<string | undefined> = requiredPillars.map(() => undefined);
  const extraWarningCardIds: string[] = [];

  for (const cardId of selectedProductIds) {
    const prod = getProductById(cardId);
    if (!prod) continue;
    const slotIdx = requiredPillars.findIndex(
      (pid, idx) => pid === prod.pillarId && slotCards[idx] === undefined,
    );
    if (slotIdx >= 0) {
      slotCards[slotIdx] = cardId;
    } else {
      extraWarningCardIds.push(cardId);
    }
  }

  return { slotCards, extraWarningCardIds };
}

export function evaluateElevatorPitch(
  floor: ElevatorFloor,
  selectedProductIds: string[],
  secondsRemaining: number,
  streak: number,
): ElevatorPitchResult {
  const uniqueIds = Array.from(new Set(selectedProductIds));
  const requiredSet = new Set<PillarId>(floor.requiredPillars);
  const clampedStreak = Math.max(1, Math.min(5, streak));

  const coveredPillars = new Map<PillarId, string[]>();
  const wrongPillarCardIds: string[] = [];
  const duplicateCardIds: string[] = [];

  for (const productId of uniqueIds) {
    const product = getProductById(productId);
    if (!product) continue;
    if (!requiredSet.has(product.pillarId)) {
      wrongPillarCardIds.push(productId);
      continue;
    }
    const existing = coveredPillars.get(product.pillarId) ?? [];
    existing.push(productId);
    coveredPillars.set(product.pillarId, existing);
    if (existing.length > 1) {
      duplicateCardIds.push(productId);
    }
  }

  const missingPillars = floor.requiredPillars.filter((pid) => !coveredPillars.has(pid));

  if (wrongPillarCardIds.length > 0 || duplicateCardIds.length > 0) {
    const badCardIds = [...wrongPillarCardIds, ...duplicateCardIds];
    const firstBad = getProductById(badCardIds[0]);
    const badPillarName = firstBad ? getPillarById(firstBad.pillarId).shortName : 'that pillar';
    const requiredNames = floor.requiredPillars.map((pid) => getPillarById(pid).shortName).join(' + ');
    const missingNames = missingPillars.map((pid) => getPillarById(pid).shortName).join(', ');

    const isDup = duplicateCardIds.length > 0 && wrongPillarCardIds.length === 0;
    const seMessage = isDup
      ? `You included multiple products from ${badPillarName}. ${floor.label} requires 1 distinct product from each of: ${requiredNames}.${
          missingNames ? ` Still missing: ${missingNames}.` : ''
        }`
      : `${firstBad?.shortName ?? 'That product'} belongs to ${badPillarName}, which is not part of ${floor.label}’s target mix (${requiredNames}).${
          missingNames ? ` Swap it for: ${missingNames}.` : ''
        }`;

    return {
      outcome: 'conflict',
      headline: isDup ? 'Duplicate Pillar in Briefcase!' : 'Wrong Pillar for This Executive!',
      seMessage,
      executiveQuip: floor.failQuip,
      isBullseye: false,
      basePoints: 0,
      bullseyeBonus: 0,
      speedBonus: 0,
      totalPoints: 0,
      dealValueAwarded: 0,
      recommendedPillarId: missingPillars[0] ?? floor.requiredPillars[0],
      missingPillars,
      wrongCardIds: badCardIds,
    };
  }

  if (missingPillars.length > 0) {
    const missingNames = missingPillars.map((pid) => getPillarById(pid).shortName).join(', ');
    return {
      outcome: 'incomplete',
      headline: `${coveredPillars.size}/${floor.requiredPillars.length} Pillars Ready`,
      seMessage: `Strong start! Before the doors open, add 1 product from: ${missingNames}.`,
      executiveQuip: 'Keep pitching — the elevator is still climbing!',
      isBullseye: false,
      basePoints: 0,
      bullseyeBonus: 0,
      speedBonus: 0,
      totalPoints: 0,
      dealValueAwarded: 0,
      missingPillars,
      wrongCardIds: [],
    };
  }

  // Success — all required Pillars uniquely covered!
  const bullseyeSet = new Set(floor.bullseyeProductIds);
  const bullseyeMatches = uniqueIds.filter((id) => bullseyeSet.has(id)).length;
  const isBullseye =
    floor.requiredPillars.length <= 2
      ? bullseyeMatches === floor.requiredPillars.length
      : bullseyeMatches >= Math.min(3, floor.requiredPillars.length);

  const basePoints = 150 * floor.requiredPillars.length * clampedStreak;
  const bullseyeBonus = isBullseye ? 75 : 0;
  const speedBonus = Math.max(0, Math.round(secondsRemaining)) * 15;

  const pillarListLabel = floor.requiredPillars
    .map((pid) => getPillarById(pid).shortName)
    .join(' + ');

  return {
    outcome: 'success',
    headline: isBullseye
      ? `BULLSEYE PITCH! +$${floor.dealValueMillions}M SIGNED!`
      : `+$${floor.dealValueMillions}M DEAL SIGNED!`,
    seMessage: `Clean cross-pillar architecture across ${pillarListLabel}!${
      isBullseye ? ' Signature Broadcom ISG Bullseye Bonus (+75 pts)!' : ''
    }`,
    executiveQuip: floor.successQuip,
    isBullseye,
    basePoints,
    bullseyeBonus,
    speedBonus,
    totalPoints: basePoints + bullseyeBonus + speedBonus,
    dealValueAwarded: floor.dealValueMillions,
    missingPillars: [],
    wrongCardIds: [],
  };
}

export function getElevatorRank(arrMillions: number, reachedPenthouse: boolean): SalesRank {
  if (reachedPenthouse && arrMillions >= 120) {
    return {
      title: 'Penthouse Deal Legend',
      badge: '$120M CROSS-PILLAR ELEVATOR CLUB',
      summary:
        'From Floor 10 all the way to the 5-Pillar Penthouse Boardroom — every executive signed before the doors closed!',
    };
  }
  if (arrMillions >= 70) {
    return {
      title: 'C-Suite Whisperer',
      badge: 'MULTI-PILLAR CLOSER',
      summary:
        'You effortlessly pitched 3- and 4-Pillar stacks under pressure. One more push locks down the $50M Penthouse!',
    };
  }
  if (arrMillions >= 25) {
    return {
      title: 'Fast-Track Pitcher',
      badge: 'RISING ENTERPRISE AE',
      summary:
        'Great start combining ISG Pillars. Explore the Portfolio Map to memorize every product across all 5 Pillars!',
    };
  }
  return {
    title: 'Lobby Rookie',
    badge: 'ELEVATOR WARM-UP',
    summary:
      'Tip: Click any product on the Portfolio Map to review its SE explanation and nail each floor in seconds.',
  };
}
