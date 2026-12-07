import { describe, expect, it } from 'vitest';
import { ALL_PRODUCTS, DIVISIONS, PILLARS, SLIDE_PILLAR_ORDER } from './portfolioData';

describe('ISG Broadcom Portfolio Data (30 official slide products)', () => {
  it('contains all 5 pillars and exactly 30 official slide products', () => {
    expect(PILLARS).toHaveLength(5);
    expect(SLIDE_PILLAR_ORDER).toEqual([
      'security',
      'data-layer',
      'platform',
      'networking',
      'infrastructure',
    ]);
    expect(ALL_PRODUCTS).toHaveLength(30);

    const byPillar = new Map(PILLARS.map((p) => [p.id, p.products.length]));
    expect(byPillar.get('security')).toBe(5);
    expect(byPillar.get('data-layer')).toBe(5);
    expect(byPillar.get('platform')).toBe(5);
    expect(byPillar.get('networking')).toBe(5);
    expect(byPillar.get('infrastructure')).toBe(10);
  });

  it('includes all 7 business divisions and unique product IDs', () => {
    expect(DIVISIONS.map((d) => d.code)).toEqual([
      'VCF',
      'AOD',
      'ANS',
      'TNZ',
      'IMS',
      'MSD',
      'ESG',
    ]);
    const ids = new Set(ALL_PRODUCTS.map((p) => p.id));
    expect(ids.size).toBe(30);
  });

  it('includes 4 complete SE explainer video chapters on every pillar', () => {
    for (const pillar of PILLARS) {
      expect(pillar.videoChapters).toHaveLength(4);
      expect(pillar.videoChapters[3].endSec).toBe(pillar.videoDurationSec);
    }
  });
});
