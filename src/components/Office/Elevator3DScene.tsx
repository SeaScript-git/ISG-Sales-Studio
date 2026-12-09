import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  DollarSign,
  Flame,
  Lightbulb,
  Pause,
  Play,
  PlayCircle,
  Rocket,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { PILLARS, getDivisionInfo, getPillarById, getProductById } from '../../data/portfolioData';
import { ELEVATOR_INTRO_BEATS } from '../../data/elevatorFloors';
import { alignSelectionsToRequiredSlots } from '../../logic/elevatorEngine';
import { buildPillarHref } from '../../logic/router';
import { playEasterEggChime, playRubberDuckSqueak } from '../../logic/soundFx';
import type {
  ElevatorFloor,
  ElevatorPhase,
  ElevatorPitchResult,
  PillarId,
} from '../../types/isg';

export interface ElevatorFxTrigger {
  id: number;
  kind: 'signed' | 'conflict' | 'ascend';
  label?: string;
}

export interface EasterEggDef {
  id: string;
  title: string;
  message: string;
}

export const ELEVATOR_EASTER_EGGS: Record<string, EasterEggDef> = {
  'egg-fl99': {
    id: 'egg-fl99',
    title: 'Secret Floor 99 · Silicon XPU Lab',
    message:
      'SE Alex: “Whoa, you pushed the secret FL 99 button — straight to Broadcom’s Silicon R&D Lab!”',
  },
  'egg-drone': {
    id: 'egg-drone',
    title: 'Rogue Delivery Drone Spotted',
    message:
      'SE Alex: “Look outside! Caught that rogue AI-ordered stapler drone flying past the building — AgentMinder is on it!”',
  },
  'egg-espresso': {
    id: 'egg-espresso',
    title: 'SE Alex’s Double Espresso',
    message:
      'SE Alex: “Hey, hands off my morning flat white! Need that caffeine for 5-pillar enterprise pitches!”',
  },
  'egg-duck': {
    id: 'egg-duck',
    title: 'z/OS Mainframe Debugging Duck',
    message:
      'SE Alex: “Quack! Our lucky COBOL & Db2 Rubber Duck watches over every mission-critical pitch!”',
  },
  'egg-1964': {
    id: 'egg-1964',
    title: '1964 System/360 Green-Screen Display',
    message:
      'SE Alex: “Classic 3270 green-phosphor floor display activated! A nod to 60+ years of Mainframe heritage.”',
  },
};

interface Elevator3DSceneProps {
  phase: ElevatorPhase;
  introBeatIndex: number;
  floors: ElevatorFloor[];
  currentFloor: ElevatorFloor;
  nextFloorLabel?: string;
  secondsLeft: number;
  arrMillions: number;
  score: number;
  streak: number;
  selectedCardIds: string[];
  lastResult: ElevatorPitchResult | null;
  sfxEnabled: boolean;
  fxTrigger: ElevatorFxTrigger | null;
  discoveredEasterEggs: string[];
  onDiscoverEasterEgg: (eggId: string) => void;
  onToggleSfx: () => void;
  onAdvanceIntro: () => void;
  onSkipIntro: () => void;
  onTogglePause: () => void;
  onRetryConflict: () => void;
  onAdvanceAfterCelebrate: () => void;
  onToggleCard: (cardId: string) => void;
  onClearPitch: () => void;
  onPitchDeal: () => void;
}

const ORDERED_PILLARS: PillarId[] = [
  'infrastructure',
  'networking',
  'platform',
  'data-layer',
  'security',
];

function drawLedPanel(
  canvas: HTMLCanvasElement,
  floor: ElevatorFloor,
  phase: ElevatorPhase,
  introBeatIndex: number,
  greenScreenMode: boolean,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = greenScreenMode ? '#041f11' : '#111827';
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 18);
  ctx.fill();

  const accent = greenScreenMode
    ? '#22c55e'
    : floor.floorNumber === 50 && phase !== 'intro'
      ? '#f59e0b'
      : phase === 'conflict'
        ? '#ef4444'
        : phase === 'celebrating'
          ? '#10b981'
          : '#ff7a1a';

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 16);
  ctx.stroke();

  const beat = ELEVATOR_INTRO_BEATS[introBeatIndex] ?? ELEVATOR_INTRO_BEATS[0];

  ctx.fillStyle = greenScreenMode ? '#4ade80' : '#ffab6b';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const subTitle =
    phase === 'intro'
      ? greenScreenMode
        ? 'SYS/360 · EXPRESS ELEVATOR'
        : 'EXPRESS LIFT · GOING UP'
      : phase === 'boarding'
        ? '▲ DOORS OPENING · BOARDING ▲'
        : phase === 'ascending'
          ? '▲ EXPRESS ASCENT ▲'
          : `${floor.requiredPillars.length}-PILLAR DEAL ON DECK`;
  ctx.fillText(subTitle, w / 2, 46);

  ctx.fillStyle = greenScreenMode ? '#86efac' : '#ffffff';
  ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
  const mainTitle = phase === 'intro' ? beat.floorDisplay : floor.label.toUpperCase();
  ctx.fillText(mainTitle, w / 2, 102);
}

function createWoodSlatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c3d28';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = (x / 16) % 2 === 0 ? '#7c5338' : '#6c4730';
    ctx.fillRect(x + 2, 0, 12, 256);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(x, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createTerrazzoFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);

  const specks = ['#94a3b8', '#cbd5e1', '#64748b', '#475569'];
  let s = 1337;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = specks[i % specks.length];
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 1.2 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle architectural stone tile seams
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function createModernFacadeTexture(seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const bases = ['#4b6584', '#5c7594', '#63768d', '#495b73'];
  ctx.fillStyle = bases[seed % bases.length];
  ctx.fillRect(0, 0, 128, 256);

  let s = seed * 7919 + 104729;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  for (let row = 0; row < 24; row++) {
    for (let col = 0; col < 7; col++) {
      const r = rand();
      ctx.fillStyle =
        r > 0.72 ? '#dbeafe' : r > 0.35 ? '#93c5fd' : '#334155';
      ctx.fillRect(8 + col * 16, 8 + row * 10, 11, 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPopupSprite(text: string, bgHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(14, 14, 532, 84, 42);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 280, 67);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }),
  );
  sprite.scale.set(3.5, 0.72, 1);
  return sprite;
}

type HairStyle = 'parted' | 'short' | 'bob' | 'silver';

interface RealisticHumanOptions {
  suitHex: number;
  shirtHex: number;
  tieHex: number;
  skinHex: number;
  hairHex: number;
  hairStyle: HairStyle;
  hasGlasses?: boolean;
  heldItem: 'tablet' | 'briefcase' | 'phone';
}

interface RealisticHumanRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  upperBody: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  suitMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  tieMat: THREE.MeshStandardMaterial;
  glassesGroup: THREE.Group;
  propAnchor: THREE.Group;
  hairMeshes: Record<HairStyle, THREE.Group>;
}

function buildRealisticHuman(opts: RealisticHumanOptions): RealisticHumanRig {
  const root = new THREE.Group();

  const suitMat = new THREE.MeshStandardMaterial({ color: opts.suitHex, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinHex, roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairHex, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtHex, roughness: 0.55 });
  const tieMat = new THREE.MeshStandardMaterial({ color: opts.tieHex, roughness: 0.42 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 });

  // Articulated Left & Right Legs (smooth Capsules + rounded leather dress shoes)
  const buildLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.88, 0);

    const legGeo = new THREE.CapsuleGeometry(0.085, 0.66, 8, 16);
    const legMesh = new THREE.Mesh(legGeo, pantsMat);
    legMesh.position.y = -0.39;
    legMesh.castShadow = true;
    legPivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), shoeMat);
    shoe.scale.set(0.95, 0.6, 1.55);
    shoe.position.set(0, -0.82, 0.045);
    legPivot.add(shoe);

    return legPivot;
  };

  const leftLegPivot = buildLeg(-0.125);
  const rightLegPivot = buildLeg(0.125);
  root.add(leftLegPivot);
  root.add(rightLegPivot);

  // Upper Body (rotates subtly for breathing, nodding, and impatient head shakes)
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.88;
  root.add(upperBody);

  // Tapered Jacket Torso (rounded shoulder-to-waist silhouette)
  const jacket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.68, 22),
    suitMat,
  );
  jacket.scale.set(1.08, 1, 0.72);
  jacket.position.y = 0.36;
  jacket.castShadow = true;
  upperBody.add(jacket);

  // Rounded shoulder caps so jacket flows seamlessly into arms
  for (const sx of [-0.23, 0.23]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), suitMat);
    shoulder.position.set(sx, 0.64, 0);
    upperBody.add(shoulder);
  }

  // Crisp Dress Shirt Collar & Tie
  const shirtPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.06, 0.36, 14),
    shirtMat,
  );
  shirtPanel.scale.set(1, 1, 0.65);
  shirtPanel.position.set(0, 0.52, 0.11);
  upperBody.add(shirtPanel);

  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.34, 10), tieMat);
  tie.rotation.z = Math.PI;
  tie.scale.set(1, 1, 0.35);
  tie.position.set(0, 0.46, 0.165);
  upperBody.add(tie);

  // Articulated Arms (Capsule sleeves + skin-toned rounded hands)
  const buildArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.64, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.44, 8, 14), suitMat);
    sleeve.position.y = -0.27;
    armPivot.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 14), shirtMat);
    cuff.position.y = -0.52;
    armPivot.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), skinMat);
    hand.scale.set(0.85, 1.15, 0.75);
    hand.position.y = -0.58;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArmPivot = buildArm(-0.265);
  const rightArmPivot = buildArm(0.265);
  upperBody.add(leftArmPivot);
  upperBody.add(rightArmPivot);

  // Prop anchor on right hand
  const propAnchor = new THREE.Group();
  propAnchor.position.set(0, -0.58, 0.1);
  rightArmPivot.add(propAnchor);

  if (opts.heldItem === 'tablet') {
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.36, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 }),
    );
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.31),
      new THREE.MeshBasicMaterial({ color: 0x1e3a8a }),
    );
    screen.position.z = 0.012;
    tablet.add(screen);
    tablet.rotation.x = -0.65;
    propAnchor.add(tablet);
  } else if (opts.heldItem === 'briefcase') {
    const leather = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.45 });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.42), leather);
    bag.position.set(0.02, -0.14, 0);
    propAnchor.add(bag);
  } else {
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.17, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.2 }),
    );
    phone.rotation.x = -0.4;
    propAnchor.add(phone);
  }

  // Sculpted Neck & Natural Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0);
  upperBody.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.14, 16), skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 20), skinMat);
  skull.scale.set(0.9, 1.06, 0.96);
  skull.position.y = 0.23;
  skull.castShadow = true;
  headGroup.add(skull);

  // Subtle nose & ears
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.065, 10), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.22, 0.175);
  headGroup.add(nose);

  for (const ex of [-0.165, 0.165]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), skinMat);
    ear.scale.set(0.5, 1.1, 0.7);
    ear.position.set(ex, 0.225, 0);
    headGroup.add(ear);
  }

  // Realistic Eyes (white sclera + dark iris + eyebrows)
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  for (const eyeX of [-0.062, 0.062]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), scleraMat);
    sclera.scale.set(1.15, 0.85, 0.6);
    sclera.position.set(eyeX, 0.255, 0.156);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), irisMat);
    iris.position.set(eyeX, 0.255, 0.169);
    headGroup.add(iris);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.038, 4, 8), hairMat);
    brow.rotation.z = Math.PI / 2;
    brow.position.set(eyeX, 0.292, 0.155);
    headGroup.add(brow);
  }

  // Subtle modern eyeglasses (togglable per executive)
  const glassesGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 });
  for (const gx of [-0.062, 0.062]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0045, 8, 20), frameMat);
    rim.position.set(gx, 0.255, 0.18);
    glassesGroup.add(rim);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.045, 6), frameMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.258, 0.18);
  glassesGroup.add(bridge);
  glassesGroup.visible = Boolean(opts.hasGlasses);
  headGroup.add(glassesGroup);

  // 4 Natural Layered Hair Styles
  const partedGroup = new THREE.Group();
  const partedCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.194, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  partedCrown.scale.set(0.92, 1.06, 0.98);
  partedCrown.position.y = 0.245;
  partedGroup.add(partedCrown);
  const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.15, 8, 12), hairMat);
  wave.rotation.z = 1.25;
  wave.position.set(0.03, 0.4, 0.08);
  partedGroup.add(wave);

  const shortGroup = new THREE.Group();
  const shortCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.192, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hairMat,
  );
  shortCrown.scale.set(0.92, 1.05, 0.98);
  shortCrown.position.y = 0.242;
  shortGroup.add(shortCrown);

  const bobGroup = new THREE.Group();
  const bobCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat,
  );
  bobCrown.scale.set(0.96, 1.08, 1.02);
  bobCrown.position.set(0, 0.245, -0.015);
  bobGroup.add(bobCrown);
  for (const bx of [-0.155, 0.155]) {
    const sideDrop = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 8, 12), hairMat);
    sideDrop.position.set(bx, 0.18, -0.02);
    bobGroup.add(sideDrop);
  }

  const silverGroup = new THREE.Group();
  const silverCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.193, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.53),
    hairMat,
  );
  silverCrown.scale.set(0.92, 1.05, 0.98);
  silverCrown.position.y = 0.244;
  silverGroup.add(silverCrown);

  const hairMeshes: Record<HairStyle, THREE.Group> = {
    parted: partedGroup,
    short: shortGroup,
    bob: bobGroup,
    silver: silverGroup,
  };

  Object.entries(hairMeshes).forEach(([style, grp]) => {
    grp.visible = style === opts.hairStyle;
    headGroup.add(grp);
  });

  return {
    root,
    headGroup,
    upperBody,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    suitMat,
    skinMat,
    hairMat,
    tieMat,
    glassesGroup,
    propAnchor,
    hairMeshes,
  };
}

interface ExecVisualProfile {
  suitHex: number;
  skinHex: number;
  hairHex: number;
  hairStyle: HairStyle;
  glasses: boolean;
}

function getExecutiveProfile(floor: ElevatorFloor): ExecVisualProfile {
  if (floor.floorNumber === 50) {
    return {
      suitHex: 0x1e293b,
      skinHex: 0xf1c29b,
      hairHex: 0xcbd5e1,
      hairStyle: 'silver',
      glasses: true,
    };
  }
  if (floor.floorNumber === 40) {
    return {
      suitHex: 0x3b1d36,
      skinHex: 0xd99b72,
      hairHex: 0x271911,
      hairStyle: 'bob',
      glasses: false,
    };
  }
  if (floor.floorNumber === 30) {
    return {
      suitHex: 0x2b3a55,
      skinHex: 0xf4c7a1,
      hairHex: 0x4a2e1b,
      hairStyle: 'bob',
      glasses: true,
    };
  }
  if (floor.floorNumber === 20) {
    return {
      suitHex: 0x1e3a5f,
      skinHex: 0x9c6644,
      hairHex: 0x171717,
      hairStyle: 'short',
      glasses: false,
    };
  }
  return {
    suitHex: floor.executiveShirtColor || 0x1d4ed8,
    skinHex: 0xf3c6a0,
    hairHex: 0x2b1d12,
    hairStyle: 'parted',
    glasses: true,
  };
}

function tagEasterEgg(root: THREE.Object3D, eggId: string): void {
  root.traverse((obj) => {
    obj.userData.easterEggId = eggId;
  });
}

export function Elevator3DScene({
  phase,
  introBeatIndex,
  floors,
  currentFloor,
  nextFloorLabel,
  secondsLeft,
  arrMillions,
  score,
  streak,
  selectedCardIds,
  lastResult,
  sfxEnabled,
  fxTrigger,
  discoveredEasterEggs,
  onDiscoverEasterEgg,
  onToggleSfx,
  onAdvanceIntro,
  onSkipIntro,
  onTogglePause,
  onRetryConflict,
  onAdvanceAfterCelebrate,
  onToggleCard,
  onClearPitch,
  onPitchDeal,
}: Elevator3DSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [greenScreenMode, setGreenScreenMode] = useState(false);
  const [eggBanner, setEggBanner] = useState<EasterEggDef | null>(null);
  const [hoveringEgg, setHoveringEgg] = useState(false);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const introBeatRef = useRef(introBeatIndex);
  introBeatRef.current = introBeatIndex;

  const floorRef = useRef(currentFloor);
  floorRef.current = currentFloor;

  const onDiscoverRef = useRef(onDiscoverEasterEgg);
  onDiscoverRef.current = onDiscoverEasterEgg;

  const ledCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ledTexRef = useRef<THREE.CanvasTexture | null>(null);
  const amRigRef = useRef<RealisticHumanRig | null>(null);
  const seRigRef = useRef<RealisticHumanRig | null>(null);
  const execRigRef = useRef<RealisticHumanRig | null>(null);
  const tabletDeckGroupRef = useRef<THREE.Group | null>(null);
  const floorButtonsRef = useRef<Map<number, THREE.MeshStandardMaterial>>(new Map());
  const sceneRef = useRef<THREE.Scene | null>(null);
  const targetSkyColorRef = useRef(new THREE.Color(0xc8e2fc));
  const joltTimerRef = useRef(0);
  const spinBoostRef = useRef(0);
  const ledClickCountRef = useRef(0);
  const eggToastTimeoutRef = useRef<number | null>(null);

  const particleSpawnerRef = useRef<((kind: 'confetti' | 'smoke' | 'sparkle') => void) | null>(
    null,
  );
  const popupSpawnerRef = useRef<((text: string, hex: string) => void) | null>(null);

  const alignedSlots = useMemo(
    () => alignSelectionsToRequiredSlots(currentFloor.requiredPillars, selectedCardIds),
    [currentFloor.requiredPillars, selectedCardIds],
  );

  const isResonanceReady =
    alignedSlots.slotCards.every((cid) => cid !== undefined) &&
    alignedSlots.extraWarningCardIds.length === 0;

  const triggerEasterEgg = (eggId: string) => {
    const def = ELEVATOR_EASTER_EGGS[eggId];
    if (!def) return;

    if (eggId === 'egg-duck') {
      playRubberDuckSqueak();
    } else {
      playEasterEggChime();
    }

    if (eggId === 'egg-fl99' || eggId === 'egg-espresso') {
      spinBoostRef.current = 4.0;
    } else if (eggId === 'egg-1964') {
      setGreenScreenMode((prev) => !prev);
    }

    particleSpawnerRef.current?.('sparkle');
    popupSpawnerRef.current?.(`🥚 ${def.title.toUpperCase()}`, '#7c3aed');
    onDiscoverRef.current(eggId);

    setEggBanner(def);
    if (eggToastTimeoutRef.current !== null) {
      window.clearTimeout(eggToastTimeoutRef.current);
    }
    eggToastTimeoutRef.current = window.setTimeout(() => {
      setEggBanner(null);
    }, 4600);
  };

  useEffect(
    () => () => {
      if (eggToastTimeoutRef.current !== null) {
        window.clearTimeout(eggToastTimeoutRef.current);
      }
    },
    [],
  );

  // Keyboard shortcuts: 1-0 toggle cards, H toggles SE Hint, 1964/zos toggles 3270 mode
  useEffect(() => {
    let keyBuffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key.length === 1) {
        keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-8);
        if (keyBuffer.endsWith('1964') || keyBuffer.endsWith('zos')) {
          keyBuffer = '';
          triggerEasterEgg('egg-1964');
          return;
        }
      }

      if (phase === 'playing') {
        if (e.key.toLowerCase() === 'h') {
          e.preventDefault();
          setShowHint((prev) => !prev);
          return;
        }
        if (/^[0-9]$/.test(e.key)) {
          const idx = e.key === '0' ? 9 : Number(e.key) - 1;
          const cardId = currentFloor.deckProductIds[idx];
          if (cardId) {
            e.preventDefault();
            onToggleCard(cardId);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentFloor.deckProductIds, onToggleCard]);

  // Reset hint on floor transitions
  useEffect(() => {
    setShowHint(false);
  }, [currentFloor.id, currentFloor.floorNumber, phase]);

  // Reset characters walking positions at start of lobby intro or floor boarding
  useEffect(() => {
    if (phase === 'intro' && introBeatIndex === 0) {
      if (amRigRef.current) {
        amRigRef.current.root.position.set(-1.35, 0, 3.15);
        amRigRef.current.root.rotation.y = Math.PI;
      }
      if (seRigRef.current) {
        seRigRef.current.root.position.set(1.35, 0, 3.15);
        seRigRef.current.root.rotation.y = Math.PI;
      }
    }
    if (phase === 'boarding' && execRigRef.current) {
      execRigRef.current.root.position.set(0, 0, 3.25);
      execRigRef.current.root.rotation.y = Math.PI;
    }
  }, [phase, introBeatIndex, currentFloor.id]);

  // Update LED sign, executive appearance, button panel lights & sky atmosphere
  useEffect(() => {
    if (ledCanvasRef.current && ledTexRef.current) {
      drawLedPanel(ledCanvasRef.current, currentFloor, phase, introBeatIndex, greenScreenMode);
      ledTexRef.current.needsUpdate = true;
    }

    if (execRigRef.current) {
      const profile = getExecutiveProfile(currentFloor);
      execRigRef.current.suitMat.color.setHex(profile.suitHex);
      execRigRef.current.skinMat.color.setHex(profile.skinHex);
      execRigRef.current.hairMat.color.setHex(profile.hairHex);
      execRigRef.current.glassesGroup.visible = profile.glasses;
      (Object.keys(execRigRef.current.hairMeshes) as HairStyle[]).forEach((style) => {
        execRigRef.current!.hairMeshes[style].visible = style === profile.hairStyle;
      });
    }

    floorButtonsRef.current.forEach((mat, flNum) => {
      const isCurrent = phase !== 'intro' && flNum === currentFloor.floorNumber;
      const isDone =
        phase !== 'intro' && (flNum < currentFloor.floorNumber || phase === 'finished');
      const hex = isCurrent ? 0xff7a1a : isDone ? 0x16a34a : 0x475569;
      mat.color.setHex(hex);
      mat.emissive.setHex(hex);
      mat.emissiveIntensity = isCurrent ? 0.95 : isDone ? 0.55 : 0.18;
    });

    // Natural daylight-to-golden-hour sky progression as the lift climbs higher
    const skyHex =
      phase === 'intro'
        ? 0xc8e2fc
        : currentFloor.floorNumber === 50
          ? 0xf7c588
          : currentFloor.floorNumber >= 40
            ? 0xfde2c4
            : currentFloor.floorNumber >= 30
              ? 0xdbeafe
              : currentFloor.floorNumber >= 20
                ? 0xbad9fa
                : 0xc8e2fc;
    targetSkyColorRef.current.setHex(skyHex);
  }, [currentFloor, phase, introBeatIndex, greenScreenMode]);

  // Sync realistic pitch cards fanned neatly above Account Manager's tablet
  useEffect(() => {
    const group = tabletDeckGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    selectedCardIds.forEach((cid, idx) => {
      const card = getProductById(cid);
      if (!card) return;
      const pillar = PILLARS.find((p) => p.id === card.pillarId);
      const isRequired = currentFloor.requiredPillars.includes(card.pillarId);
      const colorHex = isRequired ? pillar?.accentColor ?? '#2563eb' : '#dc2626';

      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.24, 0.018),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.3,
          roughness: 0.25,
        }),
      );
      const offset = idx - (selectedCardIds.length - 1) / 2;
      tile.position.set(offset * 0.21, Math.abs(offset) * -0.015, 0);
      tile.rotation.z = -offset * 0.1;
      group.add(tile);
    });
  }, [selectedCardIds, currentFloor.requiredPillars]);

  // Trigger 3D FX
  useEffect(() => {
    if (!fxTrigger) return;
    if (fxTrigger.kind === 'signed') {
      particleSpawnerRef.current?.('confetti');
      if (fxTrigger.label) popupSpawnerRef.current?.(fxTrigger.label, '#16a34a');
    } else if (fxTrigger.kind === 'conflict') {
      joltTimerRef.current = 0.42;
      particleSpawnerRef.current?.('smoke');
      if (fxTrigger.label) popupSpawnerRef.current?.(fxTrigger.label, '#dc2626');
    }
  }, [fxTrigger]);

  // Initialize Contemporary Modern Glass Elevator & Realistic Humans
  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth || 960, mount.clientHeight || 640);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc8e2fc);
    scene.fog = new THREE.FogExp2(0xc8e2fc, 0.014);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      46,
      (mount.clientWidth || 960) / (mount.clientHeight || 640),
      0.1,
      120,
    );
    camera.position.set(0, 2.32, 6.75);
    camera.lookAt(0, 1.45, -0.6);

    // Bright Daylight + Warm Interior Elevator Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.35);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffaf0, 1.45);
    sun.position.set(6, 11, 8);
    sun.castShadow = true;
    scene.add(sun);

    const cabinWarmLight = new THREE.PointLight(0xfff1d6, 1.15, 11);
    cabinWarmLight.position.set(0, 3.7, 0.3);
    scene.add(cabinWarmLight);

    const alertLight = new THREE.PointLight(0xef4444, 0, 12);
    alertLight.position.set(0, 3.3, 0.2);
    scene.add(alertLight);

    // === CONTEMPORARY HIGH-RISE GLASS ELEVATOR CABIN ===
    const cabin = new THREE.Group();

    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.78,
      roughness: 0.28,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.55,
      roughness: 0.35,
    });
    const walnutTex = createWoodSlatTexture();
    const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.65 });
    const terrazzoTex = createTerrazzoFloorTexture();
    const terrazzoMat = new THREE.MeshStandardMaterial({ map: terrazzoTex, roughness: 0.3 });

    // Polished Stone / Terrazzo Elevator Floor
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 4.9), darkAnodizedMat);
    cabinFloor.position.y = -0.11;
    cabin.add(cabinFloor);

    const stoneTop = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.03, 4.65), terrazzoMat);
    stoneTop.position.y = 0.015;
    stoneTop.receiveShadow = true;
    cabin.add(stoneTop);

    // Ceiling Canopy + Recessed Architectural Downlights
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.18, 4.9),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 }),
    );
    ceiling.position.y = 4.08;
    cabin.add(ceiling);

    const lightDiscMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    for (const lx of [-1.8, 0, 1.8]) {
      for (const lz of [-1.1, 1.0]) {
        const downlight = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20), lightDiscMat);
        downlight.position.set(lx, 3.98, lz);
        cabin.add(downlight);
      }
    }

    // Walnut Architectural Wood-Slat Side Panels (lower half wood, upper half panoramic glass)
    for (const side of [-1, 1]) {
      const woodLower = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 4.6), walnutMat);
      woodLower.position.set(side * 3.24, 0.68, 0);
      cabin.add(woodLower);

      const trimRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 4.66), brushedSteelMat);
      trimRail.position.set(side * 3.22, 1.38, 0);
      cabin.add(trimRail);

      const upperSideGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 2.58, 4.55),
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.18,
          roughness: 0.08,
        }),
      );
      upperSideGlass.position.set(side * 3.24, 2.7, 0);
      cabin.add(upperSideGlass);
    }

    // Brushed Steel Vertical Corner Columns & Panoramic Back Glass
    const colGeo = new THREE.CylinderGeometry(0.11, 0.11, 4.15, 20);
    for (const [px, pz] of [
      [-3.22, -2.36],
      [3.22, -2.36],
      [-3.22, 2.36],
      [3.22, 2.36],
    ]) {
      const post = new THREE.Mesh(colGeo, brushedSteelMat);
      post.position.set(px, 2.02, pz);
      cabin.add(post);
    }

    const backGlass = new THREE.Mesh(
      new THREE.BoxGeometry(6.25, 3.92, 0.05),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.16,
        roughness: 0.06,
      }),
    );
    backGlass.position.set(0, 2.0, -2.38);
    cabin.add(backGlass);

    // Subtle Center Architectural Mullion + Brushed-Steel Handrail
    const handrail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 5.9, 16),
      brushedSteelMat,
    );
    handrail.rotation.z = Math.PI / 2;
    handrail.position.set(0, 1.06, -2.18);
    cabin.add(handrail);

    // Twin Brushed-Steel Framed Glass Front Doors
    const doorGlassMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.25,
      roughness: 0.08,
    });
    const buildFrontDoor = (side: -1 | 1) => {
      const door = new THREE.Group();
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.64, 3.72, 0.05), doorGlassMat);
      door.add(glass);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.74, 0.07), brushedSteelMat);
      frame.position.x = side === -1 ? 0.8 : -0.8;
      door.add(frame);

      door.position.set(side * 2.45, 1.92, 2.38);
      return door;
    };

    const doorLeft = buildFrontDoor(-1);
    const doorRight = buildFrontDoor(1);
    cabin.add(doorLeft);
    cabin.add(doorRight);

    // Overhead Brushed-Steel Elevator Floor Display (Triple-Click Easter Egg #5!)
    const ledCanvas = document.createElement('canvas');
    ledCanvas.width = 640;
    ledCanvas.height = 140;
    ledCanvasRef.current = ledCanvas;
    drawLedPanel(ledCanvas, floorRef.current, phaseRef.current, introBeatRef.current, false);
    const ledTex = new THREE.CanvasTexture(ledCanvas);
    ledTex.colorSpace = THREE.SRGBColorSpace;
    ledTexRef.current = ledTex;

    const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.72, 0.08), darkAnodizedMat);
    ledFrame.position.set(0, 3.3, -2.31);
    cabin.add(ledFrame);

    const ledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.88, 0.62),
      new THREE.MeshBasicMaterial({ map: ledTex }),
    );
    ledScreen.position.set(0, 3.3, -2.26);
    ledScreen.userData.isLedDisplay = true;
    cabin.add(ledScreen);

    // === EASTER EGG #4: z/OS Mainframe Rubber Duck perched cleanly on the overhead sign ===
    const duckGroup = new THREE.Group();
    const duckYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const duckBody = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), duckYellowMat);
    duckBody.scale.set(1.15, 0.85, 1.25);
    duckGroup.add(duckBody);

    const duckHead = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 14), duckYellowMat);
    duckHead.position.set(0, 0.095, 0.07);
    duckGroup.add(duckHead);

    const duckBill = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }),
    );
    duckBill.rotation.x = Math.PI / 2;
    duckBill.position.set(0, 0.088, 0.145);
    duckGroup.add(duckBill);

    duckGroup.position.set(-1.18, 3.74, -2.26);
    duckGroup.rotation.y = 0.3;
    tagEasterEgg(duckGroup, 'egg-duck');
    cabin.add(duckGroup);

    // === LEFT WALL CORNER SHELF + BARISTA TAKEAWAY COFFEE CUP (Easter Egg #3) ===
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.42), walnutMat);
    shelf.position.set(-2.98, 1.42, -0.78);
    cabin.add(shelf);

    const coffeeGroup = new THREE.Group();
    const paperCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.055, 0.18, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }),
    );
    paperCup.position.y = 0.09;
    coffeeGroup.add(paperCup);

    const kraftSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.071, 0.064, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 }),
    );
    kraftSleeve.position.y = 0.095;
    coffeeGroup.add(kraftSleeve);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.025, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }),
    );
    lid.position.y = 0.19;
    coffeeGroup.add(lid);

    const steamRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.008, 8, 18),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }),
    );
    steamRing.rotation.x = Math.PI / 2;
    steamRing.position.y = 0.24;
    coffeeGroup.add(steamRing);

    coffeeGroup.position.set(-2.96, 1.45, -0.78);
    tagEasterEgg(coffeeGroup, 'egg-espresso');
    cabin.add(coffeeGroup);

    // === RIGHT WALL STAINLESS-STEEL ELEVATOR BUTTON PANEL + SECRET FL 99 BUTTON (#1) ===
    const panelGroup = new THREE.Group();
    panelGroup.position.set(3.12, 1.42, -0.55);
    panelGroup.rotation.y = -Math.PI / 2;

    const panelPlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.48, 0.04), brushedSteelMat);
    panelGroup.add(panelPlate);

    floorButtonsRef.current.clear();
    [10, 20, 30, 40, 50].forEach((flNum, idx) => {
      const btnMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        emissive: 0x475569,
        emissiveIntensity: 0.2,
        roughness: 0.25,
      });
      floorButtonsRef.current.set(flNum, btnMat);
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 20), btnMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, -0.45 + idx * 0.21, 0.025);
      panelGroup.add(btn);
    });

    // Secret "FL 99" button right at the top of the panel
    const secretBtnGroup = new THREE.Group();
    const secretBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.035, 22),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    secretBtn.rotation.x = Math.PI / 2;
    secretBtnGroup.add(secretBtn);

    const secretHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.01, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xe9d5ff }),
    );
    secretHalo.position.z = 0.01;
    secretBtnGroup.add(secretHalo);

    secretBtnGroup.position.set(0, 0.58, 0.028);
    tagEasterEgg(secretBtnGroup, 'egg-fl99');
    panelGroup.add(secretBtnGroup);

    cabin.add(panelGroup);
    scene.add(cabin);

    // === CONTEMPORARY DAYTIME CITY SKYLINE + CLOUDS + QUADCOPTER DRONE (#2) ===
    const skylineGroup = new THREE.Group();
    const buildings: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const bw = 2.6 + (i % 3) * 1.1;
      const bh = 12 + (i % 5) * 4.5;
      const facadeTex = createModernFacadeTexture(i + 1);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 2.6),
        new THREE.MeshStandardMaterial({
          map: facadeTex,
          roughness: 0.35,
          metalness: 0.3,
        }),
      );
      mesh.position.set(-24 + i * 2.85, (i % 4) * 12 - 14, -9.5 - (i % 3) * 4.2);
      skylineGroup.add(mesh);
      buildings.push(mesh);
    }

    const clouds: THREE.Group[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 9; i++) {
      const puffGroup = new THREE.Group();
      for (const [cx, cy, r] of [
        [-0.9, -0.1, 1.05],
        [0, 0.25, 1.35],
        [0.95, -0.05, 1.0],
      ]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
        puff.scale.set(1.3, 0.75, 0.85);
        puff.position.set(cx, cy, 0);
        puffGroup.add(puff);
      }
      puffGroup.position.set(-18 + i * 4.6, (i % 5) * 9 - 8, -15 - (i % 3) * 3.5);
      skylineGroup.add(puffGroup);
      clouds.push(puffGroup);
    }

    // EASTER EGG #2: Realistic White Quadcopter Drone carrying a tiny red stapler box outside!
    const droneGroup = new THREE.Group();
    const droneBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14, 0.26, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.3 }),
    );
    droneBody.rotation.x = Math.PI / 2;
    droneGroup.add(droneBody);

    const armMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.65 });
    const rotors: THREE.Mesh[] = [];
    for (const [ax, az] of [
      [-0.32, -0.28],
      [0.32, -0.28],
      [-0.32, 0.28],
      [0.32, 0.28],
    ]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), armMat);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = Math.atan2(az, ax);
      arm.position.set(ax * 0.5, 0.04, az * 0.5);
      droneGroup.add(arm);

      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.01, 16), rotorMat);
      rotor.position.set(ax, 0.08, az);
      droneGroup.add(rotor);
      rotors.push(rotor);
    }

    const cargoBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }),
    );
    cargoBox.position.y = -0.2;
    droneGroup.add(cargoBox);

    droneGroup.position.set(-5, 2.6, -5.8);
    tagEasterEgg(droneGroup, 'egg-drone');
    skylineGroup.add(droneGroup);

    scene.add(skylineGroup);

    // === 3 REALISTIC WALKING HUMANS IN CONTEMPORARY BUSINESS ATTIRE ===
    // 1) You (Sales Account Manager, left side)
    const amRig = buildRealisticHuman({
      suitHex: 0x2a3a8f,
      shirtHex: 0xffffff,
      tieHex: 0xff7a1a,
      skinHex: 0xf4c7a1,
      hairHex: 0x3b2416,
      hairStyle: 'parted',
      hasGlasses: false,
      heldItem: 'tablet',
    });
    amRig.root.position.set(-1.35, 0, 3.15);
    amRig.root.rotation.y = Math.PI;
    scene.add(amRig.root);
    amRigRef.current = amRig;

    // Clean physical Pitch Cards fanned neatly above your tablet (zero sci-fi beams!)
    const tabletDeckGroup = new THREE.Group();
    tabletDeckGroup.position.set(0.32, 1.32, 0.42);
    amRig.root.add(tabletDeckGroup);
    tabletDeckGroupRef.current = tabletDeckGroup;

    // 2) SE Alex (Solutions Engineer, right side)
    const seRig = buildRealisticHuman({
      suitHex: 0x1e293b,
      shirtHex: 0xdbeafe,
      tieHex: 0x0ea5e9,
      skinHex: 0xebb790,
      hairHex: 0x1f1916,
      hairStyle: 'short',
      hasGlasses: true,
      heldItem: 'tablet',
    });
    seRig.root.position.set(1.35, 0, 3.15);
    seRig.root.rotation.y = Math.PI;
    scene.add(seRig.root);
    seRigRef.current = seRig;

    // 3) C-Suite Executive (Center — walks IN on boarding, walks OUT on ascending!)
    const execProfile = getExecutiveProfile(floorRef.current);
    const execRig = buildRealisticHuman({
      suitHex: execProfile.suitHex,
      shirtHex: 0xffffff,
      tieHex: 0xf59e0b,
      skinHex: execProfile.skinHex,
      hairHex: execProfile.hairHex,
      hairStyle: execProfile.hairStyle,
      hasGlasses: execProfile.glasses,
      heldItem: 'briefcase',
    });
    execRig.root.position.set(0, 0, 3.25);
    execRig.root.visible = false;
    scene.add(execRig.root);
    execRigRef.current = execRig;

    // === PARTICLES & FLOATING POPUPS ===
    interface ActiveParticle {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
      gravity: number;
    }
    const particles: ActiveParticle[] = [];
    const confettiColors = [0xff7a1a, 0x16a34a, 0x2563eb, 0xf59e0b, 0xec4899];

    particleSpawnerRef.current = (kind) => {
      const count = kind === 'confetti' ? 42 : kind === 'sparkle' ? 28 : 20;
      for (let i = 0; i < count; i++) {
        const col =
          kind === 'confetti' || kind === 'sparkle'
            ? confettiColors[i % confettiColors.length]
            : i % 2 === 0
              ? 0xdc2626
              : 0x64748b;
        const mesh = new THREE.Mesh(
          kind === 'confetti'
            ? new THREE.BoxGeometry(0.14, 0.04, 0.11)
            : new THREE.SphereGeometry(kind === 'sparkle' ? 0.065 : 0.15, 10, 10),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }),
        );
        mesh.position.set((Math.random() - 0.5) * 1.6, 2.0, -0.35);
        scene.add(mesh);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.2;
        particles.push({
          mesh,
          vx: Math.cos(angle) * speed,
          vy: 2.4 + Math.random() * 3.1,
          vz: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.3,
          gravity: kind === 'confetti' ? 7.2 : kind === 'sparkle' ? 2.4 : -0.8,
        });
      }
    };

    interface ActivePopup {
      sprite: THREE.Sprite;
      life: number;
    }
    const popups: ActivePopup[] = [];
    popupSpawnerRef.current = (text, hex) => {
      const sp = createPopupSprite(text, hex);
      sp.position.set(0, 2.65, 0.25);
      scene.add(sp);
      popups.push({ sprite: sp, life: 0 });
    };

    // === MOUSE PARALLAX & RAYCASTER FOR 5 EASTER EGGS ===
    const pointerNdc = new THREE.Vector2(0, 0);
    const parallaxTarget = { x: 0, y: 0 };
    const parallaxCurrent = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const clickableRoots: THREE.Object3D[] = [
      secretBtnGroup,
      droneGroup,
      coffeeGroup,
      duckGroup,
      ledScreen,
    ];

    const updatePointerFromEvent = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      pointerNdc.set(nx, ny);
      parallaxTarget.x = nx * 0.36;
      parallaxTarget.y = ny * 0.18;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableRoots, true);
      setHoveringEgg(hits.length > 0);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      pointerNdc.set(nx, ny);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableRoots, true);
      if (hits.length === 0) return;

      const hitObj = hits[0].object;
      if (hitObj.userData.isLedDisplay) {
        ledClickCountRef.current += 1;
        if (ledClickCountRef.current >= 3) {
          ledClickCountRef.current = 0;
          triggerEasterEgg('egg-1964');
        }
        return;
      }
      const eggId = hitObj.userData.easterEggId as string | undefined;
      if (eggId) {
        triggerEasterEgg(eggId);
      }
    };

    const handlePointerLeave = () => {
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      setHoveringEgg(false);
    };

    renderer.domElement.addEventListener('pointermove', updatePointerFromEvent);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const resizeObserver = new ResizeObserver(() => {
      const w = mount.clientWidth || 960;
      const h = mount.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;
      const curPhase = phaseRef.current;

      if (joltTimerRef.current > 0) joltTimerRef.current = Math.max(0, joltTimerRef.current - dt);
      if (spinBoostRef.current > 0) spinBoostRef.current = Math.max(0, spinBoostRef.current - dt);

      // Smoothly transition sunlit daytime sky
      const bgCol = scene.background as THREE.Color;
      bgCol.lerp(targetSkyColorRef.current, Math.min(1, dt * 2.5));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(bgCol);
      }

      // Vertical city skyline & clouds motion
      const isIntroLobby = curPhase === 'intro' && introBeatRef.current === 0;
      const scrollSpeed =
        curPhase === 'ascending'
          ? 28
          : isIntroLobby
            ? 0
            : curPhase === 'intro' || curPhase === 'playing'
              ? 4.2
              : 1.2;

      for (const b of buildings) {
        b.position.y -= scrollSpeed * dt;
        if (b.position.y < -22) b.position.y += 48;
      }
      for (const c of clouds) {
        c.position.y -= scrollSpeed * 0.78 * dt;
        if (c.position.y < -16) c.position.y += 42;
      }

      // Quadcopter drone flight outside the glass window
      const droneT = elapsed * 0.4;
      droneGroup.position.x = Math.sin(droneT) * 4.2;
      droneGroup.position.y = 2.55 + Math.cos(droneT * 2.1) * 0.35;
      droneGroup.position.z = -5.4 + Math.cos(droneT) * 0.8;
      droneGroup.rotation.y = Math.cos(droneT) * 0.5;
      droneGroup.rotation.z = -Math.cos(droneT) * 0.12;
      for (const rotor of rotors) {
        rotor.rotation.y += dt * 28;
      }

      // Duck subtle bob & Coffee steam float
      duckGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.06;
      steamRing.position.y = 0.22 + ((elapsed * 0.11) % 0.14);
      (steamRing.material as THREE.MeshBasicMaterial).opacity =
        0.55 * (1 - ((elapsed * 0.11) % 0.14) / 0.14);

      // Sliding Front Glass Doors
      const doorsOpen =
        (curPhase === 'intro' && introBeatRef.current === 0 && amRig.root.position.z > 0.3) ||
        curPhase === 'boarding' ||
        (curPhase === 'ascending' && execRig.root.position.z < 2.2);

      const doorTargetX = doorsOpen ? 2.45 : 0.84;
      doorLeft.position.x = THREE.MathUtils.lerp(
        doorLeft.position.x,
        -doorTargetX,
        Math.min(1, dt * 6),
      );
      doorRight.position.x = THREE.MathUtils.lerp(
        doorRight.position.x,
        doorTargetX,
        Math.min(1, dt * 6),
      );

      // === HUMAN WALKING & CONVERSATION ANIMATIONS ===
      // 1) You (AM) & SE Alex walk in smoothly on Lobby Intro beat 0
      const targetStandZ = -0.35;
      const walkingIn = Math.abs(amRig.root.position.z - targetStandZ) > 0.06;
      if (walkingIn) {
        amRig.root.position.z = THREE.MathUtils.lerp(
          amRig.root.position.z,
          targetStandZ,
          Math.min(1, dt * 2.6),
        );
        seRig.root.position.z = THREE.MathUtils.lerp(
          seRig.root.position.z,
          targetStandZ,
          Math.min(1, dt * 2.6),
        );
        const stride = Math.sin(elapsed * 9.5) * 0.45;
        amRig.leftLegPivot.rotation.x = stride;
        amRig.rightLegPivot.rotation.x = -stride;
        amRig.leftArmPivot.rotation.x = -stride * 0.6;
        seRig.leftLegPivot.rotation.x = -stride;
        seRig.rightLegPivot.rotation.x = stride;
        seRig.leftArmPivot.rotation.x = stride * 0.6;
      } else {
        amRig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(amRig.leftLegPivot.rotation.x, 0, dt * 8);
        amRig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(amRig.rightLegPivot.rotation.x, 0, dt * 8);
        seRig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(seRig.leftLegPivot.rotation.x, 0, dt * 8);
        seRig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(seRig.rightLegPivot.rotation.x, 0, dt * 8);

        // Turn naturally toward each other in Intro, or toward center Executive when active
        const amTargetRot = curPhase === 'intro' ? 0.68 : 0.45;
        const seTargetRot = curPhase === 'intro' ? -0.68 : -0.45;
        amRig.root.rotation.y = THREE.MathUtils.lerp(amRig.root.rotation.y, amTargetRot, Math.min(1, dt * 5));
        seRig.root.rotation.y = THREE.MathUtils.lerp(seRig.root.rotation.y, seTargetRot, Math.min(1, dt * 5));

        // Natural breathing, head attention & holding tablet
        amRig.rightArmPivot.rotation.x = -0.55 + Math.sin(elapsed * 2.1) * 0.04;
        amRig.leftArmPivot.rotation.x = -0.15 + Math.sin(elapsed * 2.5) * 0.08;
        seRig.rightArmPivot.rotation.x = -0.42 + Math.cos(elapsed * 2.2) * 0.05;
        seRig.leftArmPivot.rotation.x =
          curPhase === 'intro'
            ? -0.45 + Math.sin(elapsed * 4.2) * 0.2
            : -0.15 + Math.cos(elapsed * 2.8) * 0.09;
        seRig.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.1;
      }

      // Subtle motion for pitch cards above tablet
      const cardSpinSpeed = spinBoostRef.current > 0 ? 5.5 : 0.15;
      tabletDeckGroup.position.y = 1.32 + Math.sin(elapsed * 2.4) * 0.025;
      if (spinBoostRef.current > 0) {
        tabletDeckGroup.rotation.y += dt * cardSpinSpeed;
      } else {
        tabletDeckGroup.rotation.y = THREE.MathUtils.lerp(tabletDeckGroup.rotation.y, 0.25, dt * 4);
      }

      // 2) C-Suite Executive boards & exits realistically through the sliding glass doors!
      if (curPhase === 'intro') {
        execRig.root.visible = false;
      } else {
        execRig.root.visible = true;
        if (curPhase === 'boarding') {
          execRig.root.position.z = THREE.MathUtils.lerp(
            execRig.root.position.z,
            -1.2,
            Math.min(1, dt * 2.8),
          );
          execRig.root.rotation.y = Math.PI;
          const ew = Math.sin(elapsed * 9.8) * 0.48;
          execRig.leftLegPivot.rotation.x = ew;
          execRig.rightLegPivot.rotation.x = -ew;
          execRig.leftArmPivot.rotation.x = -ew * 0.65;
          execRig.rightArmPivot.rotation.x = ew * 0.4;
          execRig.headGroup.rotation.y = 0;
        } else if (curPhase === 'ascending') {
          execRig.root.position.z = THREE.MathUtils.lerp(
            execRig.root.position.z,
            3.45,
            Math.min(1, dt * 3.2),
          );
          execRig.root.rotation.y = THREE.MathUtils.lerp(execRig.root.rotation.y, 0, Math.min(1, dt * 7));
          const ew = Math.sin(elapsed * 10.5) * 0.48;
          execRig.leftLegPivot.rotation.x = ew;
          execRig.rightLegPivot.rotation.x = -ew;
          execRig.leftArmPivot.rotation.x = -ew * 0.65;
        } else {
          execRig.root.position.z = THREE.MathUtils.lerp(execRig.root.position.z, -1.2, Math.min(1, dt * 6));
          execRig.root.rotation.y = THREE.MathUtils.lerp(execRig.root.rotation.y, 0, Math.min(1, dt * 6));
          execRig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(execRig.leftLegPivot.rotation.x, 0, dt * 8);
          execRig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(execRig.rightLegPivot.rotation.x, 0, dt * 8);

          if (curPhase === 'celebrating') {
            execRig.headGroup.rotation.x = Math.sin(elapsed * 7.5) * 0.14;
            execRig.headGroup.rotation.y = 0;
            execRig.leftArmPivot.rotation.x = -0.65 + Math.sin(elapsed * 8) * 0.18;
            execRig.rightArmPivot.rotation.x = -0.35 + Math.cos(elapsed * 8) * 0.14;
            execRig.root.position.y = Math.abs(Math.sin(elapsed * 6.5)) * 0.06;
          } else if (curPhase === 'conflict') {
            execRig.headGroup.rotation.y = Math.sin(elapsed * 9) * 0.24;
            execRig.leftArmPivot.rotation.x = -0.95; // Checking wristwatch!
            execRig.root.position.y = 0;
          } else {
            execRig.root.position.y = 0;
            execRig.headGroup.rotation.x = Math.sin(elapsed * 1.8) * 0.04;
            execRig.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.16;
            execRig.leftArmPivot.rotation.x = -0.22 + Math.sin(elapsed * 2.7) * 0.15;
            execRig.rightArmPivot.rotation.x = 0.05;
          }
        }
      }

      alertLight.intensity = curPhase === 'conflict' ? 0.9 + Math.sin(elapsed * 10) * 0.6 : 0;

      // Smooth Mouse-Parallax Camera + Lift Jolt
      parallaxCurrent.x = THREE.MathUtils.lerp(parallaxCurrent.x, parallaxTarget.x, Math.min(1, dt * 5));
      parallaxCurrent.y = THREE.MathUtils.lerp(parallaxCurrent.y, parallaxTarget.y, Math.min(1, dt * 5));

      const joltY =
        joltTimerRef.current > 0
          ? Math.sin(elapsed * 56) * 0.13 * (joltTimerRef.current / 0.42)
          : curPhase === 'ascending'
            ? Math.sin(elapsed * 24) * 0.02
            : 0;

      camera.position.set(parallaxCurrent.x, 2.32 + parallaxCurrent.y + joltY, 6.75);
      camera.lookAt(parallaxCurrent.x * 0.22, 1.44 + parallaxCurrent.y * 0.18, -0.65);

      // Update Particles & Floating Popups
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          particles.splice(i, 1);
          continue;
        }
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.1, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 7;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - p.life / p.maxLife;
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life += dt;
        if (pop.life >= 1.45) {
          scene.remove(pop.sprite);
          pop.sprite.material.map?.dispose();
          pop.sprite.material.dispose();
          popups.splice(i, 1);
          continue;
        }
        pop.sprite.position.y += dt * 0.9;
        pop.sprite.material.opacity = 1 - pop.life / 1.45;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', updatePointerFromEvent);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const timerRatio =
    currentFloor.durationSec > 0
      ? Math.max(0, Math.min(1, secondsLeft / currentFloor.durationSec))
      : 0;
  const timerColor = timerRatio > 0.45 ? '#2f9e44' : timerRatio > 0.22 ? '#f59f00' : '#c5372c';
  const currentBeat = ELEVATOR_INTRO_BEATS[introBeatIndex] ?? ELEVATOR_INTRO_BEATS[0];
  const totalEggs = Object.keys(ELEVATOR_EASTER_EGGS).length;

  return (
    <div className="paper-card office-3d-shell">
      {webglError ? (
        <div className="paper-card" style={{ background: 'var(--paper-soft)' }}>
          <p style={{ margin: 0 }}>
            3D WebGL view is unavailable in this browser. Use the Pitch Console below to play!
          </p>
        </div>
      ) : (
        <div className="elevator-3d-wrap">
          <div
            ref={containerRef}
            className="office-3d-mount"
            style={{ cursor: hoveringEgg ? 'pointer' : 'default' }}
          />

          {/* Top HUD: Floor Ladder + Timer (left) & ARR/Streak/Secrets/Score (right) */}
          <div className="hud-top-bar">
            <div className="order-ticket" aria-live="polite">
              <div className="order-ticket-head">
                <span className="wave-badge">
                  {phase === 'intro'
                    ? currentBeat.floorDisplay
                    : `${currentFloor.label.toUpperCase()} · ${currentFloor.requiredPillars.length} PILLARS`}
                </span>
                {phase !== 'intro' && (
                  <span className="timer-digits" style={{ color: timerColor }}>
                    {Math.ceil(secondsLeft)}s
                  </span>
                )}
              </div>

              <div className="floor-ladder" aria-label="Floor ascent progress">
                {floors.map((f) => {
                  const isCurrent = phase !== 'intro' && f.floorNumber === currentFloor.floorNumber;
                  const isPassed =
                    phase !== 'intro' &&
                    (f.floorNumber < currentFloor.floorNumber || phase === 'finished');
                  return (
                    <span
                      key={f.floorNumber}
                      className={`floor-step ${isCurrent ? 'active' : ''} ${isPassed ? 'done' : ''}`}
                    >
                      {f.floorNumber === 50 ? 'PH50' : `F${f.floorNumber}`} ({f.requiredPillars.length}P)
                    </span>
                  );
                })}
              </div>

              {phase !== 'intro' ? (
                <div className="timer-track" aria-hidden="true">
                  <span
                    className="timer-fill"
                    style={{ width: `${timerRatio * 100}%`, background: timerColor }}
                  />
                </div>
              ) : (
                <div style={{ fontSize: '0.75rem', color: 'var(--mu)', fontWeight: 600 }}>
                  Goal: Close all 5 C-Suite executives up to Floor 50 Penthouse!
                </div>
              )}
            </div>

            <div className="hud-right-group">
              <span className="hud-pill arr">
                <DollarSign size={14} aria-hidden="true" />
                ARR: ${arrMillions}M / $120M
              </span>
              <span className="hud-pill streak">
                <Flame size={14} aria-hidden="true" />
                {streak}x Streak
              </span>
              <span
                className="hud-pill secrets"
                title="5 hidden Easter eggs are clickable inside the elevator & skyline (or try typing 1964)!"
              >
                🥚 {discoveredEasterEggs.length}/{totalEggs}
              </span>
              <span className="hud-pill">{score} pts</span>

              <button
                type="button"
                className="hud-btn"
                onClick={onToggleSfx}
                aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              >
                {sfxEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                {sfxEnabled ? 'SFX' : 'Muted'}
              </button>

              {(phase === 'playing' || phase === 'paused') && (
                <button type="button" className="hud-btn" onClick={onTogglePause}>
                  {phase === 'paused' ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                  {phase === 'paused' ? 'Resume' : 'Pause'}
                </button>
              )}
            </div>
          </div>

          {/* Floating Easter Egg Discovery Toast */}
          {eggBanner && (
            <div className="egg-toast-banner" role="status" aria-live="polite">
              <span className="egg-toast-badge">🥚 EASTER EGG UNLOCKED</span>
              <div>
                <strong>{eggBanner.title}</strong>
                <p>{eggBanner.message}</p>
              </div>
              <button
                type="button"
                className="egg-toast-close"
                onClick={() => setEggBanner(null)}
                aria-label="Dismiss Easter egg notification"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Center Pause / Conflict Overlays */}
          {phase === 'paused' && (
            <div className="rush-center-overlay">
              <div className="rush-modal-card">
                <h2>Hold the Elevator!</h2>
                <p>The executive is checking messages. Resume whenever you’re ready to pitch.</p>
                <button type="button" className="btn primary" onClick={onTogglePause}>
                  <Play size={16} aria-hidden="true" />
                  Resume Pitch
                </button>
              </div>
            </div>
          )}

          {phase === 'conflict' && lastResult && (
            <div className="rush-center-overlay">
              <div className="rush-modal-card conflict">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--no)', fontWeight: 800 }}>
                  <AlertTriangle size={18} aria-hidden="true" />
                  {lastResult.headline}
                </div>
                <p style={{ fontWeight: 700, margin: '8px 0 4px' }}>{lastResult.executiveQuip}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--mu)', marginBottom: 14 }}>
                  {lastResult.seMessage}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
                  <button type="button" className="btn primary" onClick={onRetryConflict}>
                    Hold Door &amp; Fix Pitch
                  </button>
                  {lastResult.recommendedPillarId && (
                    <a
                      className="btn danger"
                      href={buildPillarHref(lastResult.recommendedPillarId, true)}
                    >
                      <PlayCircle size={15} aria-hidden="true" />
                      Watch {getPillarById(lastResult.recommendedPillarId).shortName} SE Briefing
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Integrated Bottom Story & Zero-Scroll Pitch Console */}
          <div className="elev-dock">
            {phase === 'intro' && (
              <div className="elev-story-card">
                <div className="elev-dialogue-head">
                  <div className="elev-speaker-badge se">SE</div>
                  <div style={{ flex: 1 }}>
                    <strong>{currentBeat.speaker} (Alone with you in the glass elevator)</strong>
                    <span
                      className="intro-dots"
                      aria-label={`Intro step ${introBeatIndex + 1} of ${ELEVATOR_INTRO_BEATS.length}`}
                    >
                      {ELEVATOR_INTRO_BEATS.map((b, i) => (
                        <span
                          key={b.id}
                          className={`intro-dot ${
                            i === introBeatIndex ? 'active' : i < introBeatIndex ? 'done' : ''
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                </div>
                <p className="elev-dialogue-text">{currentBeat.text}</p>
                {currentBeat.tip && <div className="elev-tip-line">{currentBeat.tip}</div>}
                <div className="elev-story-actions">
                  <button type="button" className="btn sm" onClick={onSkipIntro}>
                    Skip Intro
                  </button>
                  <button type="button" className="btn primary sm" onClick={onAdvanceIntro}>
                    {introBeatIndex < ELEVATOR_INTRO_BEATS.length - 1
                      ? 'Next →'
                      : 'Open Doors at Floor 10 →'}
                  </button>
                </div>
              </div>
            )}

            {phase === 'boarding' && (
              <div className="elev-story-card">
                <div className="elev-dialogue-head">
                  <div className="elev-speaker-badge exec">🔔</div>
                  <strong>
                    DING! {currentFloor.label} — {currentFloor.executiveRole} is stepping into the elevator...
                  </strong>
                </div>
                <p className="elev-dialogue-text" style={{ margin: 0 }}>
                  Get ready to combine <strong>{currentFloor.requiredPillars.length} Pillars</strong>:{' '}
                  {currentFloor.requiredPillars.map((pid) => getPillarById(pid).shortName).join(' + ')}
                </p>
              </div>
            )}

            {phase === 'ascending' && (
              <div className="elev-story-card">
                <div className="elev-dialogue-head">
                  <div className="elev-speaker-badge se">▲</div>
                  <strong>
                    Express Ascent — {currentFloor.executiveRole} stepped out! Next stop:{' '}
                    {nextFloorLabel ?? 'Penthouse'}...
                  </strong>
                </div>
              </div>
            )}

            {phase === 'celebrating' && lastResult && (
              <div className="elev-story-card success">
                <div className="elev-dialogue-head">
                  <div className="elev-speaker-badge ok">
                    <Sparkles size={15} aria-hidden="true" />
                  </div>
                  <strong>{lastResult.headline}</strong>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      color: 'var(--ok)',
                      marginInlineStart: 'auto',
                    }}
                  >
                    +{lastResult.totalPoints} pts
                  </span>
                </div>
                <p className="elev-dialogue-text" style={{ marginBottom: 4 }}>
                  <strong>{currentFloor.executiveRole}:</strong> {lastResult.executiveQuip}
                </p>
                <p
                  className="elev-dialogue-text"
                  style={{ fontSize: '0.81rem', color: 'var(--mu)', marginBottom: 10 }}
                >
                  <strong>SE Alex:</strong> “{currentFloor.seTransitionTease}”
                </p>
                <div className="elev-story-actions">
                  <button type="button" className="btn primary sm" onClick={onAdvanceAfterCelebrate}>
                    Ride Up to {nextFloorLabel ?? 'Penthouse Finale'} (Enter)
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {(phase === 'playing' || phase === 'finished') && (
              <div className="elev-pitch-console">
                {/* Executive Quote + Ask SE Hint */}
                <div className="elev-dialogue-row">
                  <div style={{ flex: 1, minInlineSize: 0 }}>
                    <span className="elev-exec-tag">{currentFloor.executiveRole}:</span>{' '}
                    <span className="elev-exec-quote">{currentFloor.funnyQuote}</span>
                  </div>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => setShowHint((prev) => !prev)}
                    title="Shortcut: Press H"
                  >
                    <Lightbulb size={13} aria-hidden="true" />
                    {showHint ? 'Hide Hint (H)' : 'Ask SE Hint (H)'}
                  </button>
                </div>

                {showHint && <div className="elev-hint-banner">{currentFloor.seHint}</div>}

                {/* Smart Pillar-Aligned Pitch Slots + PITCH DEAL CTA */}
                <div className="elev-slots-bar">
                  <div className="elev-slot-pills">
                    <span className="elev-slots-label">
                      Pitch ({alignedSlots.slotCards.filter(Boolean).length}/
                      {currentFloor.requiredPillars.length}):
                    </span>
                    {currentFloor.requiredPillars.map((pid, idx) => {
                      const p = getPillarById(pid);
                      const cardId = alignedSlots.slotCards[idx];
                      const card = cardId ? getProductById(cardId) : undefined;
                      return (
                        <span
                          key={`${pid}-${idx}`}
                          className={`elev-slot-pill ${card ? 'filled' : ''}`}
                        >
                          {card ? (
                            <>
                              <Check size={12} aria-hidden="true" />
                              {card.shortName}
                              <button
                                type="button"
                                className="elev-slot-remove"
                                onClick={() => onToggleCard(card.id)}
                                aria-label={`Remove ${card.shortName}`}
                              >
                                <X size={11} aria-hidden="true" />
                              </button>
                            </>
                          ) : (
                            <span>
                              P{ORDERED_PILLARS.indexOf(pid) + 1} · {p.shortName}
                            </span>
                          )}
                        </span>
                      );
                    })}

                    {alignedSlots.extraWarningCardIds.map((warnId) => {
                      const warnCard = getProductById(warnId);
                      if (!warnCard) return null;
                      return (
                        <span key={warnId} className="elev-slot-pill warn">
                          <AlertTriangle size={11} aria-hidden="true" />
                          {warnCard.shortName}
                          <button
                            type="button"
                            className="elev-slot-remove"
                            onClick={() => onToggleCard(warnCard.id)}
                            aria-label={`Remove ${warnCard.shortName}`}
                          >
                            <X size={11} aria-hidden="true" />
                          </button>
                        </span>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {selectedCardIds.length > 0 && (
                      <button
                        type="button"
                        className="btn sm"
                        onClick={onClearPitch}
                        aria-label="Clear selected products"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn primary sm ${isResonanceReady ? 'resonance-ready' : ''}`}
                      disabled={selectedCardIds.length === 0 || phase !== 'playing'}
                      onClick={onPitchDeal}
                    >
                      {isResonanceReady ? (
                        <Zap size={14} aria-hidden="true" />
                      ) : (
                        <Rocket size={14} aria-hidden="true" />
                      )}
                      PITCH DEAL! (${currentFloor.dealValueMillions}M)
                    </button>
                  </div>
                </div>

                {lastResult && lastResult.outcome === 'incomplete' && (
                  <div className="elev-hint-banner" style={{ borderColor: 'var(--acc)' }}>
                    {lastResult.seMessage}
                  </div>
                )}

                {/* Zero-Scroll 10-Product Broadcom ISG Deck (Shuffled + Keycaps 1–0) */}
                <div
                  className="elev-deck-grid"
                  role="group"
                  aria-label="In-elevator ISG component selector"
                >
                  {currentFloor.deckProductIds.map((pid, cardIndex) => {
                    const product = getProductById(pid);
                    if (!product) return null;
                    const pillar = getPillarById(product.pillarId);
                    const div = getDivisionInfo(product.division);
                    const isSelected = selectedCardIds.includes(product.id);
                    const keyLabel = cardIndex === 9 ? '0' : String(cardIndex + 1);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        className={`elev-card-btn ${isSelected ? 'selected' : ''}`}
                        style={{ '--pillar-color': pillar.accentColor } as React.CSSProperties}
                        title={`[${keyLabel}] ${pillar.shortName} (${div.code}): ${product.name} — ${product.tagline}`}
                        onClick={() => onToggleCard(product.id)}
                        disabled={phase !== 'playing'}
                      >
                        <span className="elev-card-meta">
                          <span className="elev-card-key">{keyLabel}</span>
                          <span className="elev-card-dot" />
                          <span>P{pillar.number} · {div.code}</span>
                          {isSelected && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                        </span>
                        <strong className="elev-card-title">{product.shortName}</strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
