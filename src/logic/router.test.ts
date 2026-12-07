import { describe, expect, it } from 'vitest';
import {
  buildElevatorHref,
  buildPillarHref,
  buildPortfolioHref,
  parseHashRoute,
} from './router';

describe('hash router', () => {
  it('defaults empty or root hash to portfolio map', () => {
    expect(parseHashRoute('')).toEqual({ view: 'portfolio' });
    expect(parseHashRoute('#/')).toEqual({ view: 'portfolio' });
    expect(parseHashRoute('#/portfolio')).toEqual({ view: 'portfolio' });
  });

  it('parses elevator route', () => {
    expect(parseHashRoute('#/elevator')).toEqual({ view: 'elevator' });
  });

  it('parses all 5 pillar pages with optional video focus or product deep-link', () => {
    expect(parseHashRoute('#/pillar/infrastructure')).toEqual({
      view: 'pillar',
      pillarId: 'infrastructure',
      focusVideo: false,
      productId: undefined,
    });
    expect(parseHashRoute('#/pillar/networking?focus=video')).toEqual({
      view: 'pillar',
      pillarId: 'networking',
      focusVideo: true,
      productId: undefined,
    });
    expect(parseHashRoute('#/pillar/data-layer?product=truesource-spring')).toEqual({
      view: 'pillar',
      pillarId: 'data-layer',
      focusVideo: false,
      productId: 'truesource-spring',
    });
    expect(parseHashRoute('#/pillar/security#video')).toEqual({
      view: 'pillar',
      pillarId: 'security',
      focusVideo: true,
      productId: undefined,
    });
  });

  it('falls back safely on unknown routes', () => {
    expect(parseHashRoute('#/pillar/unknown-pillar')).toEqual({ view: 'portfolio' });
    expect(parseHashRoute('#/office')).toEqual({ view: 'portfolio' });
  });

  it('builds consistent relative hash links', () => {
    expect(buildPortfolioHref()).toBe('#/portfolio');
    expect(buildElevatorHref()).toBe('#/elevator');
    expect(buildPillarHref('security', true)).toBe('#/pillar/security?focus=video');
    expect(buildPillarHref('infrastructure', { productId: 'hyperarmor' })).toBe(
      '#/pillar/infrastructure?product=hyperarmor',
    );
  });
});
