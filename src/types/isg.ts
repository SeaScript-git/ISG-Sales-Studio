export type PillarId =
  | 'infrastructure'
  | 'networking'
  | 'platform'
  | 'data-layer'
  | 'security';

export type DivisionCode = 'VCF' | 'AOD' | 'ANS' | 'TNZ' | 'IMS' | 'MSD' | 'ESG';

export interface DivisionInfo {
  code: DivisionCode;
  name: string;
  description: string;
  bgHex: string;
  borderHex: string;
  textHex: string;
}

export interface PortfolioProduct {
  id: string;
  pillarId: PillarId;
  division: DivisionCode;
  subGroup?: 'open' | 'mainframe';
  slideLabel: string;
  name: string;
  shortName: string;
  category: string;
  tagline: string;
  summary: string;
  highlights: string[];
  businessImpact: string;
  whenToPitch: string;
  licensingNote?: string;
}

export interface VideoChapter {
  id: string;
  title: string;
  startSec: number;
  endSec: number;
  visualType: 'intro' | 'product-a' | 'product-b' | 'case-solution';
  badge: string;
  visualBullets: string[];
  diagramNodes: string[];
  script: string;
}

export interface PillarData {
  id: PillarId;
  number: number;
  name: string;
  shortName: string;
  accentColor: string;
  heroGradient: string;
  eyebrow: string;
  subtitle: string;
  tags: string[];
  overviewIntro: string;
  products: PortfolioProduct[];
  videoTitle: string;
  videoDurationSec: number;
  videoChapters: VideoChapter[];
}

export type ExecutivePropType =
  | 'cloud-bill'
  | 'sticky-notes'
  | 'rogue-bot'
  | 'audit-shield'
  | 'golden-crown';

export type ElevatorPhase =
  | 'intro'
  | 'boarding'
  | 'playing'
  | 'celebrating'
  | 'ascending'
  | 'paused'
  | 'conflict'
  | 'finished';

export interface ElevatorIntroBeat {
  id: string;
  speaker: 'SE Alex' | 'Narrator';
  floorDisplay: string;
  text: string;
  tip?: string;
}

export interface ElevatorFloor {
  id: string;
  floorNumber: number;
  stepIndex: number;
  label: string;
  title: string;
  executiveRole: string;
  executiveProp: ExecutivePropType;
  executiveShirtColor: number;
  funnyQuote: string;
  requirement: string;
  seHint: string;
  seTransitionTease: string;
  requiredPillars: PillarId[];
  bullseyeProductIds: string[];
  deckProductIds: string[];
  durationSec: number;
  dealValueMillions: number;
  failQuip: string;
  successQuip: string;
}

export type ElevatorTrackId =
  | 'dynamic'
  | 'cloud-ai'
  | 'mainframe-ops'
  | 'cyber-hybrid'
  | 'devops-agentic';

export interface ElevatorScenarioSet {
  id: Exclude<ElevatorTrackId, 'dynamic'>;
  label: string;
  subtitle: string;
  floors: ElevatorFloor[];
}

export interface ElevatorPitchResult {
  outcome: 'success' | 'conflict' | 'incomplete';
  headline: string;
  seMessage: string;
  executiveQuip: string;
  isBullseye: boolean;
  basePoints: number;
  bullseyeBonus: number;
  speedBonus: number;
  totalPoints: number;
  dealValueAwarded: number;
  recommendedPillarId?: PillarId;
  missingPillars: PillarId[];
  wrongCardIds: string[];
}

export interface SalesRank {
  title: string;
  badge: string;
  summary: string;
}

export interface SolutionLens {
  id: string;
  title: string;
  shortLabel: string;
  buyer: string;
  accentHex: string;
  pitchSummary: string;
  productIds: string[];
}
