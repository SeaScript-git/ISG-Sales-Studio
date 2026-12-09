import { describe, expect, it } from 'vitest';
import {
  ALL_PRODUCTS,
  DIVISIONS,
  PILLARS,
  PILLAR_LAYER_META,
  SLIDE_PILLAR_ORDER,
  SOLUTION_LENSES,
  getProductById,
  getProductRole,
} from './portfolioData';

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

  it('defines 4 valid cross-pillar Solution Lenses, layer metadata, and clean product roles', () => {
    expect(Object.keys(PILLAR_LAYER_META)).toHaveLength(5);
    expect(SOLUTION_LENSES).toHaveLength(4);

    for (const lens of SOLUTION_LENSES) {
      const uniqueIds = new Set(lens.productIds);
      expect(uniqueIds.size).toBe(lens.productIds.length);
      const spannedPillars = new Set<string>();
      for (const productId of lens.productIds) {
        const product = getProductById(productId);
        expect(product, `Unknown productId ${productId} in lens ${lens.id}`).toBeDefined();
        if (product) spannedPillars.add(product.pillarId);
      }
      expect(spannedPillars.size).toBeGreaterThanOrEqual(3);
    }

    for (const product of ALL_PRODUCTS) {
      const role = getProductRole(product);
      expect(role.length).toBeGreaterThan(3);
      expect(role).not.toContain('·');
    }

    const vcfPais = getProductById('vcf-pais');
    expect(vcfPais?.licensingNote).toContain('EEA');
    expect(vcfPais?.licensingNote).toContain('add-on');

    expect(getProductById('hyperarmor')?.division).toBe('VCF');
    expect(getProductById('cbx')?.name).toContain('Carbon Black XDR');
    expect(DIVISIONS.find((d) => d.code === 'IMS')?.name).toBe('Identity Management Security');
  });
});
