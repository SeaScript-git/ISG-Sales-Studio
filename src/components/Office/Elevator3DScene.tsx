import { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { PILLARS, getDivisionInfo, getPillarById, getProductById } from '../../data/portfolioData';
import { ELEVATOR_INTRO_BEATS } from '../../data/elevatorFloors';
import { buildPillarHref } from '../../logic/router';
import type {
  ElevatorFloor,
  ElevatorPhase,
  ElevatorPitchResult,
} from '../../types/isg';

export interface ElevatorFxTrigger {
  id: number;
  kind: 'signed' | 'conflict' | 'ascend';
  label?: string;
}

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

function drawLedPanel(
  canvas: HTMLCanvasElement,
  floor: ElevatorFloor,
  phase: ElevatorPhase,
  introBeatIndex: number,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = floor.floorNumber === 50 && phase !== 'intro' ? '#f59f00' : '#ff7a1a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const beat = ELEVATOR_INTRO_BEATS[introBeatIndex] ?? ELEVATOR_INTRO_BEATS[0];

  ctx.fillStyle = '#ffab6b';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const subTitle =
    phase === 'intro'
      ? 'EXPRESS LIFT · SOLO BRIEFING'
      : phase === 'boarding'
        ? '🔔 DOORS OPENING · EXEC BOARDING'
        : phase === 'ascending'
          ? '▲ ASCENDING EXPRESS ▲'
          : `${floor.requiredPillars.length}-PILLAR CROSS-STACK`;
  ctx.fillText(subTitle, w / 2, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px "Plus Jakarta Sans", system-ui, sans-serif';
  const mainTitle = phase === 'intro' ? beat.floorDisplay : floor.label.toUpperCase();
  ctx.fillText(mainTitle, w / 2, 104);
}

function createPopupSprite(text: string, bgHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 108;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(14, 14, 452, 80, 40);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 240, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }),
  );
  sprite.scale.set(3.3, 0.76, 1);
  return sprite;
}

interface CabinPerson {
  root: THREE.Group;
  torsoMat: THREE.MeshStandardMaterial;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

function buildCabinPerson(shirtHex: number, tieHex: number): CabinPerson {
  const root = new THREE.Group();

  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const legGeo = new THREE.BoxGeometry(0.2, 0.72, 0.2);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  root.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.36, 0);
  root.add(rightLeg);

  const torsoMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.5 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.32), torsoMat);
  torso.position.y = 1.11;
  torso.castShadow = true;
  root.add(torso);

  const tie = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.45, 0.34),
    new THREE.MeshStandardMaterial({ color: tieHex, roughness: 0.4 }),
  );
  tie.position.set(0, 1.12, 0.01);
  root.add(tie);

  const armGeo = new THREE.BoxGeometry(0.16, 0.62, 0.16);
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.39, 1.1, 0);
  root.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.39, 1.1, 0);
  root.add(rightArm);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.6 }),
  );
  head.position.y = 1.74;
  root.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.265, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x1e2030, roughness: 0.8 }),
  );
  hair.position.y = 1.77;
  root.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
  eyeL.position.set(-0.08, 1.75, 0.22);
  root.add(eyeL);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
  eyeR.position.set(0.08, 1.75, 0.22);
  root.add(eyeR);

  return { root, torsoMat, leftArm, rightArm, leftLeg, rightLeg };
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

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const introBeatRef = useRef(introBeatIndex);
  introBeatRef.current = introBeatIndex;

  const floorRef = useRef(currentFloor);
  floorRef.current = currentFloor;

  const ledCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ledTexRef = useRef<THREE.CanvasTexture | null>(null);
  const execRigRef = useRef<CabinPerson | null>(null);
  const amRigRef = useRef<CabinPerson | null>(null);
  const seRigRef = useRef<CabinPerson | null>(null);
  const propGroupRef = useRef<THREE.Group | null>(null);
  const briefcaseCubesRef = useRef<THREE.Group | null>(null);
  const doorLeftRef = useRef<THREE.Mesh | null>(null);
  const doorRightRef = useRef<THREE.Mesh | null>(null);
  const alertLightRef = useRef<THREE.PointLight | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const joltTimerRef = useRef(0);
  const particleSpawnerRef = useRef<((kind: 'confetti' | 'smoke') => void) | null>(null);
  const popupSpawnerRef = useRef<((text: string, hex: string) => void) | null>(null);

  // Reset hint when floor changes
  useEffect(() => {
    setShowHint(false);
  }, [currentFloor.floorNumber, phase]);

  // Reset AM & SE starting outside cabin when entering intro beat 0
  useEffect(() => {
    if (phase === 'intro' && introBeatIndex === 0) {
      if (amRigRef.current) amRigRef.current.root.position.set(-1.75, 0, 3.2);
      if (seRigRef.current) seRigRef.current.root.position.set(1.75, 0, 3.2);
    }
    if (phase === 'boarding' && execRigRef.current) {
      execRigRef.current.root.position.set(0, 0, 3.3);
    }
  }, [phase, introBeatIndex, currentFloor.floorNumber]);

  // Update LED sign, executive appearance & sky atmosphere
  useEffect(() => {
    if (ledCanvasRef.current && ledTexRef.current) {
      drawLedPanel(ledCanvasRef.current, currentFloor, phase, introBeatIndex);
      ledTexRef.current.needsUpdate = true;
    }

    if (execRigRef.current) {
      execRigRef.current.torsoMat.color.setHex(currentFloor.executiveShirtColor);
    }

    const pg = propGroupRef.current;
    if (pg) {
      while (pg.children.length > 0) {
        pg.remove(pg.children[0]);
      }

      if (currentFloor.executiveProp === 'cloud-bill') {
        pg.add(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.52, 0.68, 0.06),
            new THREE.MeshStandardMaterial({
              color: 0xff7a1a,
              emissive: 0xef4444,
              emissiveIntensity: 0.45,
            }),
          ),
        );
      } else if (currentFloor.executiveProp === 'sticky-notes') {
        [0xfacc15, 0x38bdf8, 0xf472b6, 0x4ade80].forEach((c, i) => {
          const note = new THREE.Mesh(
            new THREE.BoxGeometry(0.26, 0.26, 0.03),
            new THREE.MeshStandardMaterial({ color: c }),
          );
          const a = (i / 4) * Math.PI * 2;
          note.position.set(Math.cos(a) * 0.5, Math.sin(a * 2) * 0.14, Math.sin(a) * 0.36);
          pg.add(note);
        });
      } else if (currentFloor.executiveProp === 'rogue-bot') {
        const botBody = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.34, 0.34),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.2 }),
        );
        const botEye = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.08, 0.36),
          new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        );
        botEye.position.y = 0.05;
        pg.add(botBody);
        pg.add(botEye);
      } else if (currentFloor.executiveProp === 'audit-shield') {
        pg.add(
          new THREE.Mesh(
            new THREE.OctahedronGeometry(0.34, 0),
            new THREE.MeshStandardMaterial({
              color: 0x3b82f6,
              emissive: 0xef4444,
              emissiveIntensity: 0.35,
            }),
          ),
        );
      } else {
        pg.add(
          new THREE.Mesh(
            new THREE.ConeGeometry(0.32, 0.4, 6),
            new THREE.MeshStandardMaterial({
              color: 0xf59f00,
              emissive: 0xd97706,
              emissiveIntensity: 0.45,
              metalness: 0.7,
              roughness: 0.2,
            }),
          ),
        );
      }
    }

    if (sceneRef.current) {
      const skyHex =
        phase === 'intro'
          ? 0xe2eefc
          : currentFloor.floorNumber === 50
            ? 0xfde68a
            : currentFloor.floorNumber >= 40
              ? 0xfed7aa
              : currentFloor.floorNumber >= 20
                ? 0xc7e0fb
                : 0xdbeafe;
      (sceneRef.current.background as THREE.Color).setHex(skyHex);
      if (sceneRef.current.fog instanceof THREE.Fog) {
        sceneRef.current.fog.color.setHex(skyHex);
      }
    }
  }, [currentFloor, phase, introBeatIndex]);

  // Sync Holo-Briefcase colored cubes to selected cards
  useEffect(() => {
    const cg = briefcaseCubesRef.current;
    if (!cg) return;
    while (cg.children.length > 0) {
      cg.remove(cg.children[0]);
    }
    selectedCardIds.forEach((cid, idx) => {
      const card = getProductById(cid);
      const pillar = card ? PILLARS.find((p) => p.id === card.pillarId) : undefined;
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, 0.18),
        new THREE.MeshStandardMaterial({
          color: pillar?.accentColor ?? '#ff7a1a',
          emissive: pillar?.accentColor ?? '#ff7a1a',
          emissiveIntensity: 0.35,
        }),
      );
      cube.position.set((idx - (selectedCardIds.length - 1) / 2) * 0.25, 0, 0);
      cg.add(cube);
    });
  }, [selectedCardIds]);

  // Trigger 3D FX
  useEffect(() => {
    if (!fxTrigger) return;
    if (fxTrigger.kind === 'signed') {
      particleSpawnerRef.current?.('confetti');
      if (fxTrigger.label) popupSpawnerRef.current?.(fxTrigger.label, '#1f8a4c');
    } else if (fxTrigger.kind === 'conflict') {
      joltTimerRef.current = 0.4;
      particleSpawnerRef.current?.('smoke');
      if (fxTrigger.label) popupSpawnerRef.current?.(fxTrigger.label, '#c5372c');
    }
  }, [fxTrigger]);

  // Initialize Three.js Panoramic Glass Elevator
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
    renderer.setSize(mount.clientWidth || 960, mount.clientHeight || 620);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe2eefc);
    scene.fog = new THREE.Fog(0xe2eefc, 22, 65);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      46,
      (mount.clientWidth || 960) / (mount.clientHeight || 620),
      0.1,
      100,
    );
    camera.position.set(0, 2.35, 6.9);
    camera.lookAt(0, 1.3, -1.0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.25);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.3);
    sun.position.set(6, 10, 8);
    sun.castShadow = true;
    scene.add(sun);

    const alertLight = new THREE.PointLight(0xef4444, 0, 12);
    alertLight.position.set(0, 3.6, 0);
    scene.add(alertLight);
    alertLightRef.current = alertLight;

    // Cabin
    const cabin = new THREE.Group();
    const cabinFloor = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.2, 5.0),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }),
    );
    cabinFloor.position.y = -0.1;
    cabin.add(cabinFloor);

    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.03, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x1d1f33, roughness: 0.85 }),
    );
    carpet.position.y = 0.015;
    cabin.add(carpet);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.3 });
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.18, 5.0), frameMat);
    ceiling.position.y = 4.05;
    cabin.add(ceiling);

    const postGeo = new THREE.BoxGeometry(0.2, 4.15, 0.2);
    for (const [px, pz] of [
      [-3.3, -2.4],
      [3.3, -2.4],
      [-3.3, 2.4],
      [3.3, 2.4],
    ]) {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(px, 2.02, pz);
      cabin.add(post);
    }

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
    });
    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.85, 0.06), glassMat);
    backGlass.position.set(0, 2.02, -2.45);
    cabin.add(backGlass);

    const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.85, 4.6), glassMat);
    leftGlass.position.set(-3.32, 2.02, 0);
    cabin.add(leftGlass);

    const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.85, 4.6), glassMat);
    rightGlass.position.set(3.32, 2.02, 0);
    cabin.add(rightGlass);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xf59f00, metalness: 0.75, roughness: 0.25 });
    const backRail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 6.2, 12), railMat);
    backRail.rotation.z = Math.PI / 2;
    backRail.position.set(0, 1.05, -2.26);
    cabin.add(backRail);

    // Animated Sliding Front Glass Doors
    const doorMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
    });
    const doorLeft = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.65, 0.06), doorMat);
    doorLeft.position.set(-2.5, 1.88, 2.35);
    cabin.add(doorLeft);
    doorLeftRef.current = doorLeft;

    const doorRight = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.65, 0.06), doorMat);
    doorRight.position.set(2.5, 1.88, 2.35);
    cabin.add(doorRight);
    doorRightRef.current = doorRight;

    // LED Floor Indicator Sign
    const ledCanvas = document.createElement('canvas');
    ledCanvas.width = 640;
    ledCanvas.height = 140;
    ledCanvasRef.current = ledCanvas;
    drawLedPanel(ledCanvas, floorRef.current, phaseRef.current, introBeatRef.current);
    const ledTex = new THREE.CanvasTexture(ledCanvas);
    ledTex.colorSpace = THREE.SRGBColorSpace;
    ledTexRef.current = ledTex;

    const ledMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 0.64),
      new THREE.MeshBasicMaterial({ map: ledTex }),
    );
    ledMesh.position.set(0, 3.1, -2.34);
    cabin.add(ledMesh);

    scene.add(cabin);

    // Scrolling City Skyline + Clouds outside panoramic windows
    const skylineGroup = new THREE.Group();
    const buildingColors = [0x64748b, 0x475569, 0x94a3b8, 0x334155];
    const buildings: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const bw = 2.4 + (i % 3) * 1.1;
      const bh = 10 + (i % 5) * 4;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 2.4),
        new THREE.MeshStandardMaterial({ color: buildingColors[i % buildingColors.length], roughness: 0.7 }),
      );
      mesh.position.set(-22 + i * 2.6, (i % 4) * 12 - 14, -9 - (i % 3) * 4);
      skylineGroup.add(mesh);
      buildings.push(mesh);
    }

    const clouds: THREE.Mesh[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 10; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + (i % 2) * 0.6, 12, 10), cloudMat);
      c.scale.set(2.1, 0.75, 1.0);
      c.position.set(-18 + i * 4.2, (i % 5) * 9 - 8, -14 - (i % 3) * 3);
      skylineGroup.add(c);
      clouds.push(c);
    }
    scene.add(skylineGroup);

    // Characters: AM + SE Alex start near door (z = 3.2) and walk in during intro!
    const amRig = buildCabinPerson(0xff7a1a, 0x1d1f33);
    amRig.root.position.set(-1.85, 0, 3.2);
    amRig.root.rotation.y = Math.PI;
    scene.add(amRig.root);
    amRigRef.current = amRig;

    const briefcase = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.38, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1d1f33, roughness: 0.4 }),
    );
    briefcase.position.set(0.45, 1.02, 0.45);
    amRig.root.add(briefcase);

    const briefcaseCubes = new THREE.Group();
    briefcaseCubes.position.set(0.45, 1.42, 0.45);
    amRig.root.add(briefcaseCubes);
    briefcaseCubesRef.current = briefcaseCubes;

    const seRig = buildCabinPerson(0x1d1f33, 0xff7a1a);
    seRig.root.position.set(1.85, 0, 3.2);
    seRig.root.rotation.y = Math.PI;
    scene.add(seRig.root);
    seRigRef.current = seRig;

    // Executive starts HIDDEN during intro (alone with SE!)
    const execRig = buildCabinPerson(floorRef.current.executiveShirtColor, 0xf59f00);
    execRig.root.position.set(0, 0, 3.3);
    execRig.root.visible = false;
    scene.add(execRig.root);
    execRigRef.current = execRig;

    const propGroup = new THREE.Group();
    propGroup.position.set(0.65, 2.05, 0.1);
    execRig.root.add(propGroup);
    propGroupRef.current = propGroup;

    // Particles & Popups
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
    const confettiColors = [0xff7a1a, 0x1f8a4c, 0x3b5bdb, 0xf59f00, 0xec4899];

    particleSpawnerRef.current = (kind) => {
      const count = kind === 'confetti' ? 42 : 20;
      for (let i = 0; i < count; i++) {
        const col =
          kind === 'confetti'
            ? confettiColors[i % confettiColors.length]
            : i % 2 === 0
              ? 0xc5372c
              : 0x64748b;
        const mesh = new THREE.Mesh(
          kind === 'confetti'
            ? new THREE.BoxGeometry(0.14, 0.05, 0.12)
            : new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }),
        );
        mesh.position.set((Math.random() - 0.5) * 1.6, 2.0, -0.3);
        scene.add(mesh);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.4;
        particles.push({
          mesh,
          vx: Math.cos(angle) * speed,
          vy: 2.5 + Math.random() * 3.2,
          vz: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.25,
          gravity: kind === 'confetti' ? 7.5 : -0.8,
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
      sp.position.set(0, 2.55, 0.3);
      scene.add(sp);
      popups.push({ sprite: sp, life: 0 });
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = mount.clientWidth || 960;
      const h = mount.clientHeight || 620;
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

      if (joltTimerRef.current > 0) {
        joltTimerRef.current = Math.max(0, joltTimerRef.current - dt);
      }

      // Skyline scroll speed: still in Lobby beat 0, gentle in intro beats 1-2, fast in ascending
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
        if (b.position.y < -20) b.position.y += 46;
      }
      for (const c of clouds) {
        c.position.y -= scrollSpeed * 0.8 * dt;
        if (c.position.y < -16) c.position.y += 40;
      }

      // Doors: Open during intro beat 0 walk-in, boarding, and executive exit
      const doorsOpen =
        (curPhase === 'intro' && introBeatRef.current === 0 && amRig.root.position.z > 0.6) ||
        curPhase === 'boarding' ||
        (curPhase === 'ascending' && execRig.root.position.z < 2.2);

      if (doorLeftRef.current && doorRightRef.current) {
        const targetX = doorsOpen ? 2.55 : 0.86;
        doorLeftRef.current.position.x = THREE.MathUtils.lerp(
          doorLeftRef.current.position.x,
          -targetX,
          Math.min(1, dt * 6),
        );
        doorRightRef.current.position.x = THREE.MathUtils.lerp(
          doorRightRef.current.position.x,
          targetX,
          Math.min(1, dt * 6),
        );
      }

      // Sales AM & SE Alex walk into cabin on intro, then face each other / center
      const amTargetZ = 0.25;
      const amWalking = Math.abs(amRig.root.position.z - amTargetZ) > 0.08;
      if (amWalking) {
        amRig.root.position.z = THREE.MathUtils.lerp(amRig.root.position.z, amTargetZ, Math.min(1, dt * 2.6));
        seRig.root.position.z = THREE.MathUtils.lerp(seRig.root.position.z, amTargetZ, Math.min(1, dt * 2.6));
        const walkSwing = Math.sin(elapsed * 10) * 0.5;
        amRig.leftLeg.rotation.x = walkSwing;
        amRig.rightLeg.rotation.x = -walkSwing;
        seRig.leftLeg.rotation.x = -walkSwing;
        seRig.rightLeg.rotation.x = walkSwing;
      } else {
        amRig.leftLeg.rotation.x = 0;
        amRig.rightLeg.rotation.x = 0;
        seRig.leftLeg.rotation.x = 0;
        seRig.rightLeg.rotation.x = 0;
        amRig.root.rotation.y = THREE.MathUtils.lerp(amRig.root.rotation.y, 0.52, Math.min(1, dt * 5));
        seRig.root.rotation.y = THREE.MathUtils.lerp(seRig.root.rotation.y, -0.52, Math.min(1, dt * 5));
      }

      // Executive visibility & walk-in / walk-out animations
      if (curPhase === 'intro') {
        execRig.root.visible = false;
      } else {
        execRig.root.visible = true;
        if (curPhase === 'boarding') {
          const targetZ = -0.85;
          execRig.root.position.z = THREE.MathUtils.lerp(execRig.root.position.z, targetZ, Math.min(1, dt * 3.2));
          execRig.root.rotation.y = Math.PI;
          const ew = Math.sin(elapsed * 11) * 0.55;
          execRig.leftLeg.rotation.x = ew;
          execRig.rightLeg.rotation.x = -ew;
        } else if (curPhase === 'ascending') {
          execRig.root.position.z = THREE.MathUtils.lerp(execRig.root.position.z, 3.6, Math.min(1, dt * 3.8));
          execRig.root.rotation.y = 0;
          const ew = Math.sin(elapsed * 12) * 0.55;
          execRig.leftLeg.rotation.x = ew;
          execRig.rightLeg.rotation.x = -ew;
        } else {
          execRig.root.position.z = -0.85;
          execRig.root.rotation.y = THREE.MathUtils.lerp(execRig.root.rotation.y, 0, Math.min(1, dt * 6));
          execRig.leftLeg.rotation.x = 0;
          execRig.rightLeg.rotation.x = 0;
          execRig.root.position.y =
            curPhase === 'celebrating' ? Math.abs(Math.sin(elapsed * 8)) * 0.14 : 0;
        }
      }

      // Spin Holo-Briefcase Cubes & Executive Prop
      if (briefcaseCubesRef.current) {
        briefcaseCubesRef.current.position.y = 1.42 + Math.sin(elapsed * 3.5) * 0.05;
        briefcaseCubesRef.current.children.forEach((c, idx) => {
          c.rotation.y = elapsed * 1.8 + idx;
        });
      }
      if (propGroupRef.current) {
        propGroupRef.current.rotation.y = elapsed * 1.5;
        propGroupRef.current.position.y = 2.05 + Math.sin(elapsed * 2.8) * 0.07;
      }

      // Gestures inside cabin
      amRig.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 3) * 0.1;
      seRig.leftArm.rotation.x =
        curPhase === 'intro' ? -0.55 + Math.sin(elapsed * 4) * 0.22 : -0.25 + Math.cos(elapsed * 2.6) * 0.08;

      if (alertLightRef.current) {
        alertLightRef.current.intensity =
          curPhase === 'conflict' ? 0.9 + Math.sin(elapsed * 10) * 0.6 : 0;
      }

      const joltY =
        joltTimerRef.current > 0
          ? Math.sin(elapsed * 60) * 0.14 * (joltTimerRef.current / 0.4)
          : curPhase === 'ascending'
            ? Math.sin(elapsed * 26) * 0.025
            : 0;
      camera.position.set(0, 2.42, 7.35 + joltY * 0);
      camera.position.y = 2.42 + joltY;
      camera.lookAt(0, 1.35, -1.0);

      // Update Particles & Popups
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
        if (pop.life >= 1.4) {
          scene.remove(pop.sprite);
          pop.sprite.material.map?.dispose();
          pop.sprite.material.dispose();
          popups.splice(i, 1);
          continue;
        }
        pop.sprite.position.y += dt * 0.95;
        pop.sprite.material.opacity = 1 - pop.life / 1.4;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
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

  return (
    <div className="paper-card office-3d-shell">
      {webglError ? (
        <div className="paper-card" style={{ background: 'var(--paper-soft)' }}>
          <p style={{ margin: 0 }}>
            3D WebGL view is unavailable in this browser. Use the Pitch Briefcase below to play!
          </p>
        </div>
      ) : (
        <div className="elevator-3d-wrap">
          <div ref={containerRef} className="office-3d-mount" style={{ cursor: 'default' }} />

          {/* Top HUD: Floor Ladder + Timer (left) & ARR/Streak/Score (right) */}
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
                <div style={{ fontSize: '0.76rem', color: 'var(--mu)', fontWeight: 600 }}>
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

          {/* Center Pause / Conflict Overlays */}
          {phase === 'paused' && (
            <div className="rush-center-overlay">
              <div className="rush-modal-card">
                <h2>Hold the Elevator!</h2>
                <p>The executive is checking emails. Resume whenever you’re ready to pitch.</p>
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
                      Watch {getPillarById(lastResult.recommendedPillarId).shortName} SE Video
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
                    <strong>{currentBeat.speaker} (Alone with you in the glass lift)</strong>
                    <span className="intro-dots" aria-label={`Intro step ${introBeatIndex + 1} of ${ELEVATOR_INTRO_BEATS.length}`}>
                      {ELEVATOR_INTRO_BEATS.map((b, i) => (
                        <span key={b.id} className={`intro-dot ${i === introBeatIndex ? 'active' : i < introBeatIndex ? 'done' : ''}`} />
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
                    Express Ascent — {currentFloor.executiveRole} exited! Next stop: {nextFloorLabel ?? 'Next Floor'}...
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
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ok)', marginInlineStart: 'auto' }}>
                    +{lastResult.totalPoints} pts
                  </span>
                </div>
                <p className="elev-dialogue-text" style={{ marginBottom: 4 }}>
                  <strong>{currentFloor.executiveRole}:</strong> {lastResult.executiveQuip}
                </p>
                <p className="elev-dialogue-text" style={{ fontSize: '0.82rem', color: 'var(--mu)', marginBottom: 10 }}>
                  <strong>SE Alex:</strong> “{currentFloor.seTransitionTease}”
                </p>
                <div className="elev-story-actions">
                  <button type="button" className="btn primary sm" onClick={onAdvanceAfterCelebrate}>
                    Ride Up to {nextFloorLabel ?? 'Penthouse Finale'}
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
                  >
                    <Lightbulb size={13} aria-hidden="true" />
                    {showHint ? 'Hide SE Hint' : 'Ask SE Hint'}
                  </button>
                </div>

                {showHint && (
                  <div className="elev-hint-banner">{currentFloor.seHint}</div>
                )}

                {/* Live Briefcase Slots + PITCH DEAL CTA */}
                <div className="elev-slots-bar">
                  <div className="elev-slot-pills">
                    <span className="elev-slots-label">
                      Pitch ({selectedCardIds.length}/{currentFloor.requiredPillars.length} Pillars):
                    </span>
                    {currentFloor.requiredPillars.map((pid, idx) => {
                      const p = getPillarById(pid);
                      const cardId = selectedCardIds[idx];
                      const card = cardId ? getProductById(cardId) : undefined;
                      return (
                        <span key={`${pid}-${idx}`} className={`elev-slot-pill ${card ? 'filled' : ''}`}>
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
                              Slot {idx + 1}: {p.shortName}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {selectedCardIds.length > 0 && (
                      <button type="button" className="btn sm" onClick={onClearPitch} aria-label="Clear pitch">
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn primary sm"
                      disabled={selectedCardIds.length === 0 || phase !== 'playing'}
                      onClick={onPitchDeal}
                    >
                      <Rocket size={14} aria-hidden="true" />
                      PITCH DEAL! (${currentFloor.dealValueMillions}M)
                    </button>
                  </div>
                </div>

                {lastResult && lastResult.outcome === 'incomplete' && (
                  <div className="elev-hint-banner" style={{ borderColor: 'var(--acc)' }}>
                    {lastResult.seMessage}
                  </div>
                )}

                {/* Zero-Scroll 10-Product Broadcom ISG Pitch Deck (Curated for This Floor) */}
                <div className="elev-deck-grid" role="group" aria-label="In-elevator ISG component selector">
                  {currentFloor.deckProductIds.map((pid) => {
                    const product = getProductById(pid);
                    if (!product) return null;
                    const pillar = getPillarById(product.pillarId);
                    const div = getDivisionInfo(product.division);
                    const isSelected = selectedCardIds.includes(product.id);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        className={`elev-card-btn ${isSelected ? 'selected' : ''}`}
                        style={{ '--pillar-color': pillar.accentColor } as React.CSSProperties}
                        title={`${pillar.shortName} (${div.code}): ${product.name} — ${product.tagline}`}
                        onClick={() => onToggleCard(product.id)}
                        disabled={phase !== 'playing'}
                      >
                        <span className="elev-card-meta">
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
