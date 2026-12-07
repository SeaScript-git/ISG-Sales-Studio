import { PILLAR_ORDER } from '../data/portfolioData';
import type { PillarId } from '../types/isg';

export type AppRoute =
  | { view: 'portfolio' }
  | { view: 'elevator' }
  | { view: 'pillar'; pillarId: PillarId; focusVideo: boolean; productId?: string };

const VALID_PILLARS = new Set<string>(PILLAR_ORDER);

export function isValidPillarId(value: string | null | undefined): value is PillarId {
  return typeof value === 'string' && VALID_PILLARS.has(value);
}

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/' || cleaned === '/portfolio') {
    return { view: 'portfolio' };
  }

  const [pathAndQuery, subFragment] = cleaned.split('#');
  const [rawPath, rawQuery] = pathAndQuery.split('?');
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const params = new URLSearchParams(rawQuery ?? '');

  if (normalizedPath === '/elevator') {
    return { view: 'elevator' };
  }

  if (normalizedPath.startsWith('/pillar/')) {
    const candidate = normalizedPath.slice('/pillar/'.length).split('/')[0];
    if (isValidPillarId(candidate)) {
      const focusVideo =
        subFragment === 'video' || params.get('focus') === 'video';
      const productId = params.get('product') ?? undefined;
      return { view: 'pillar', pillarId: candidate, focusVideo, productId };
    }
  }

  return { view: 'portfolio' };
}

export function buildPortfolioHref(): string {
  return '#/portfolio';
}

export function buildElevatorHref(): string {
  return '#/elevator';
}

export function buildPillarHref(
  pillarId: PillarId,
  options?: boolean | { focusVideo?: boolean; productId?: string },
): string {
  const focusVideo = typeof options === 'boolean' ? options : Boolean(options?.focusVideo);
  const productId = typeof options === 'object' ? options.productId : undefined;

  const params = new URLSearchParams();
  if (focusVideo) params.set('focus', 'video');
  if (productId) params.set('product', productId);

  const qs = params.toString();
  return qs ? `#/pillar/${pillarId}?${qs}` : `#/pillar/${pillarId}`;
}
