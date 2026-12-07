import { describe, expect, it } from 'vitest';
import { getProductById } from '../data/portfolioData';
import { ELEVATOR_INTRO_BEATS, ELEVATOR_SCENARIO_SETS } from '../data/elevatorFloors';
import { evaluateElevatorPitch, getElevatorRank } from './elevatorEngine';

describe('elevatorEngine (New 30-Product Cross-Pillar Scenarios)', () => {
  it('provides 3 lobby intro beats and 2 complete 5-floor scenario sets escalating 2->5 pillars', () => {
    expect(ELEVATOR_INTRO_BEATS).toHaveLength(3);
    expect(ELEVATOR_SCENARIO_SETS).toHaveLength(2);

    for (const set of ELEVATOR_SCENARIO_SETS) {
      expect(set.floors).toHaveLength(5);
      expect(set.floors.map((f) => f.requiredPillars.length)).toEqual([2, 3, 3, 4, 5]);
      const totalSec = set.floors.reduce((acc, f) => acc + f.durationSec, 0);
      const totalArr = set.floors.reduce((acc, f) => acc + f.dealValueMillions, 0);
      expect(totalSec).toBeLessThanOrEqual(180);
      expect(totalArr).toBe(120);

      for (const floor of set.floors) {
        expect(floor.deckProductIds).toHaveLength(10);
        for (const pid of floor.deckProductIds) {
          expect(getProductById(pid)).toBeDefined();
        }
        for (const bid of floor.bullseyeProductIds) {
          expect(floor.deckProductIds).toContain(bid);
        }
      }
    }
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

  it('validates Floor 50 Penthouse (all 5 pillars) in both scenario sets', () => {
    for (const set of ELEVATOR_SCENARIO_SETS) {
      const floor50 = set.floors[4];
      const res = evaluateElevatorPitch(floor50, floor50.bullseyeProductIds, 20, 5);
      expect(res.outcome).toBe('success');
      expect(res.isBullseye).toBe(true);
      expect(res.dealValueAwarded).toBe(50);
    }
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
