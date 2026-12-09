import { describe, expect, it } from 'vitest';
import { getProductById } from '../data/portfolioData';
import { ELEVATOR_INTRO_BEATS, ELEVATOR_SCENARIO_SETS } from '../data/elevatorFloors';
import {
  alignSelectionsToRequiredSlots,
  drawDynamicElevatorRun,
  evaluateElevatorPitch,
  getElevatorRank,
} from './elevatorEngine';

describe('elevatorEngine (20-Scenario Pool & Non-Repeating Dynamic Mixer)', () => {
  it('provides 3 lobby intro beats and 4 complete 5-floor scenario sets (20 unique scenarios)', () => {
    expect(ELEVATOR_INTRO_BEATS).toHaveLength(3);
    expect(ELEVATOR_SCENARIO_SETS).toHaveLength(4);

    const allFloorIds = new Set<string>();

    for (const set of ELEVATOR_SCENARIO_SETS) {
      expect(set.floors).toHaveLength(5);
      expect(set.floors.map((f) => f.requiredPillars.length)).toEqual([2, 3, 3, 4, 5]);
      const totalSec = set.floors.reduce((acc, f) => acc + f.durationSec, 0);
      const totalArr = set.floors.reduce((acc, f) => acc + f.dealValueMillions, 0);
      expect(totalSec).toBeLessThanOrEqual(180);
      expect(totalArr).toBe(120);

      for (const floor of set.floors) {
        allFloorIds.add(floor.id);
        expect(floor.deckProductIds).toHaveLength(10);
        expect(new Set(floor.deckProductIds).size).toBe(10);
        for (const pid of floor.deckProductIds) {
          expect(getProductById(pid), `Missing product ${pid} in ${floor.id}`).toBeDefined();
        }
        for (const bid of floor.bullseyeProductIds) {
          expect(floor.deckProductIds).toContain(bid);
        }
      }
    }

    expect(allFloorIds.size).toBe(20);
  });

  it('guarantees completely different questions on consecutive Dynamic Mix runs', () => {
    const run1 = drawDynamicElevatorRun('dynamic', []);
    const run1Ids = run1.map((f) => f.id);
    expect(run1).toHaveLength(5);

    const run2 = drawDynamicElevatorRun('dynamic', run1Ids);
    const run2Ids = run2.map((f) => f.id);
    expect(run2).toHaveLength(5);

    for (const id of run2Ids) {
      expect(run1Ids).not.toContain(id);
    }

    const run3 = drawDynamicElevatorRun('dynamic', [...run1Ids, ...run2Ids]);
    const run3Ids = run3.map((f) => f.id);
    for (const id of run3Ids) {
      expect(run1Ids).not.toContain(id);
      expect(run2Ids).not.toContain(id);
    }
  });

  it('aligns selected products to their matching required Pillar slots', () => {
    const aligned = alignSelectionsToRequiredSlots(
      ['infrastructure', 'networking', 'platform'],
      ['tanzu-platform', 'vcf-pais', 'cbx'],
    );
    expect(aligned.slotCards).toEqual(['vcf-pais', undefined, 'tanzu-platform']);
    expect(aligned.extraWarningCardIds).toEqual(['cbx']);
  });

  it('awards Bullseye bonus for Set A Floor 10 signature pitch (hyperarmor + vdefend)', () => {
    const floor10 = ELEVATOR_SCENARIO_SETS[0].floors[0];
    const res = evaluateElevatorPitch(floor10, ['hyperarmor', 'vdefend'], 18, 2);
    expect(res.outcome).toBe('success');
    expect(res.isBullseye).toBe(true);
    expect(res.bullseyeBonus).toBe(75);
    expect(res.dealValueAwarded).toBe(10);
  });

  it('validates Set B Floor 40 Mainframe & Zero Trust 4-pillar pitch', () => {
    const floor40 = ELEVATOR_SCENARIO_SETS[1].floors[3];
    const res = evaluateElevatorPitch(
      floor40,
      ['sysview', 'atp', 'dlp', 'pam'],
      14,
      3,
    );
    expect(res.outcome).toBe('success');
    expect(res.dealValueAwarded).toBe(25);
  });

  it('validates Floor 50 Penthouse (all 5 pillars) and requires 5/5 matches for Bullseye bonus', () => {
    for (const set of ELEVATOR_SCENARIO_SETS) {
      const floor50 = set.floors[4];
      const res = evaluateElevatorPitch(floor50, floor50.bullseyeProductIds, 20, 5);
      expect(res.outcome).toBe('success');
      expect(res.isBullseye).toBe(true);
      expect(res.bullseyeBonus).toBe(75);
      expect(res.dealValueAwarded).toBe(50);
    }

    // Partial match (3/5 bullseye + 2 valid alternates on Set A Floor 50) succeeds without Bullseye bonus
    const floor50A = ELEVATOR_SCENARIO_SETS[0].floors[4];
    const partialRes = evaluateElevatorPitch(
      floor50A,
      ['hyperarmor', 'avi', 'tanzu-platform', 'truesource-data-services', 'agentminder'],
      20,
      5,
    );
    expect(partialRes.outcome).toBe('success');
    expect(partialRes.isBullseye).toBe(false);
    expect(partialRes.bullseyeBonus).toBe(0);
    expect(partialRes.dealValueAwarded).toBe(50);
  });

  it('includes every product referenced in floor requirements/hints inside that floor deck', () => {
    const byId = new Map(
      ELEVATOR_SCENARIO_SETS.flatMap((s) => s.floors).map((f) => [f.id, f]),
    );
    expect(byId.get('a-f10-hypervisor-lateral')?.deckProductIds).toContain('atp');
    expect(byId.get('a-f20-private-ai-k8s')?.deckProductIds).toContain('vdefend');
    expect(byId.get('b-f20-drift-dem')?.deckProductIds).toEqual(
      expect.arrayContaining(['edge-swg', 'clarity']),
    );
    expect(byId.get('b-f40-zos-zero-trust')?.deckProductIds).toContain('mgmt-db2');
    expect(byId.get('d-f20-batch-db2-spring')?.deckProductIds).toContain('mgmt-db2');
  });

  it('flags wrong-pillar and duplicate-pillar conflicts using the 30-product catalog', () => {
    const floor10 = ELEVATOR_SCENARIO_SETS[0].floors[0];
    const wrongRes = evaluateElevatorPitch(floor10, ['hyperarmor', 'cbx'], 15, 2);
    expect(wrongRes.outcome).toBe('conflict');
    expect(wrongRes.headline).toContain('Wrong Pillar');
    expect(wrongRes.recommendedPillarId).toBe('networking');

    const dupRes = evaluateElevatorPitch(floor10, ['hyperarmor', 'vcf-pais'], 15, 2);
    expect(dupRes.outcome).toBe('conflict');
    expect(dupRes.headline).toContain('Duplicate Pillar');
    expect(dupRes.recommendedPillarId).toBe('networking');
  });

  it('computes accurate Elevator Sales Ranks', () => {
    expect(getElevatorRank(120, true).title).toBe('Penthouse Deal Legend');
    expect(getElevatorRank(70, false).title).toBe('C-Suite Whisperer');
    expect(getElevatorRank(25, false).title).toBe('Fast-Track Pitcher');
    expect(getElevatorRank(10, false).title).toBe('Lobby Rookie');
  });
});
