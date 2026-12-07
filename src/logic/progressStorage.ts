import type { PillarId } from '../types/isg';

const STORAGE_KEY = 'isg-portfolio-progress-v2';
const THEME_KEY = 'isg-theme';

export interface StudioProgress {
  masteredPillars: PillarId[];
  bestElevatorScore: number;
  bestElevatorArr: number;
}

const DEFAULT_PROGRESS: StudioProgress = {
  masteredPillars: [],
  bestElevatorScore: 0,
  bestElevatorArr: 0,
};

export function loadProgress(): StudioProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudioProgress>;
    return {
      masteredPillars: Array.isArray(parsed.masteredPillars) ? parsed.masteredPillars : [],
      bestElevatorScore: typeof parsed.bestElevatorScore === 'number' ? parsed.bestElevatorScore : 0,
      bestElevatorArr: typeof parsed.bestElevatorArr === 'number' ? parsed.bestElevatorArr : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StudioProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore storage quota errors */
  }
}

export function clearProgress(): StudioProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  return DEFAULT_PROGRESS;
}

export function getSavedTheme(): 'light' | 'dark' | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
    return null;
  } catch {
    return null;
  }
}

export function applyTheme(theme: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}
