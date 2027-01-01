import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  AllyId,
  MANDATORY_DISCLAIMER,
  QUEST_QUESTIONS,
} from '../data/optionsData';
import {
  playCoinSfx,
  playDragonChargeSfx,
  playFireHitSfx,
  playGameOverSfx,
  playHealSfx,
  playHeartbreakSfx,
  playSlashSfx,
  playThunderSfx,
  playUpgradeSfx,
  playWinSfx,
  setBgmMuted,
  setBgmTrack,
  stopBgm,
} from '../utils/audio';
import {
  BOSS_PHASE1_ATTACK_INTERVAL,
  BOSS_PHASE2_ATTACK_INTERVAL,
  computeFireballVelocities,
  DRAGON_TELEGRAPH_SEC,
  pickSafeHeartSpot,
  resolveFireballHit,
  resolveHeartPickup,
} from '../utils/bossMechanics';
import {
  clampFrameDt,
  computeSmartDpr,
  createAdaptivePerfState,
  getActiveParticleCap,
  getActiveRainCount,
  NORMAL_RAIN_COUNT,
  pushCappedParticle,
  updateAdaptivePerf,
} from '../utils/perfHelpers';
import {
  drawBear,
  drawBull,
  drawButterfly,
  drawCoin,
  drawDragon,
  drawFireball,
  drawFlower,
  drawGrassTuft,
  drawGuideArrow,
  drawHeartPickup,
  drawHero,
  drawLevelUpPillar,
  drawLightningBolt,
  drawMoon,
  drawRainbow,
  drawSun,
  drawTrainingDummy,
  drawVoxelCloud,
  drawVoxelMeadow,
  drawVoxelTorchFlame,
  drawVoxelTorchPost,
  drawVoxelTree,
  LevelUpStar,
} from './questDraw';

const ARMOR_NAMES = [
  'Rookie Explorer',
  'Field Scout',
  'Bull Ranger',
  'Silver Sentinel',
  'Golden Knight',
] as const;

const SHORT_SWORD_NAMES = [
  'Starter Stick',
  'Wooden Blade',
  'Steel Blade',
  'Silver Blade',
  'Golden Blade',
] as const;

interface QuestArenaProps {
  isOpen: boolean;
  onClose: () => void;
  onVictory: (firstTryScore: number, wallet: number) => void;
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
  bob: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  r: number;
}

interface AllyProjectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  color: string;
}

interface Follower {
  type: AllyId;
  x: number;
  y: number;
}

interface FloraItem {
  rx: number;
  ry: number;
  phase: number;
  scale: number;
  flowerColor?: string;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  spd: number;
  layer: 0 | 1;
}

interface RainSplash {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

interface LightningState {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
}

interface Fireball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  emberTimer: number;
}

interface HeartPickup {
  x: number;
  y: number;
  active: boolean;
  respawnTimer: number;
  bobOffset: number;
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * k);
  const rg = Math.round(ag + (bg - ag) * k);
  const rb = Math.round(ab + (bb - ab) * k);
  return `rgb(${rr}, ${rg}, ${rb})`;
}

interface HudSnapshot {
  roundIdx: number;
  swordLvl: number;
  wallet: number;
  bossHp: number;
  hearts: number;
  tamedTypes: AllyId[];
  firstTryCorrect: number;
}

const TARGET_POSITIONS: Array<[number, number]> = [
  [0.72, 0.54],
  [0.28, 0.42],
  [0.75, 0.65],
  [0.3, 0.68],
  [0.74, 0.52],
  [0.74, 0.52],
];

// Confetti strictly golden, fresh olive, sky blue, coral, and cream (NO pink, NO pure black!)
const CONFETTI_COLORS = ['#FFA900', '#628B2A', '#8FB547', '#6EC1F0', '#D84F2A', '#FFF3D1'];

const MEADOW_FLORA: FloraItem[] = [
  { rx: 0.08, ry: 0.34, phase: 0.4, scale: 1.0 },
  { rx: 0.16, ry: 0.48, phase: 1.3, scale: 0.9, flowerColor: '#FFFFFF' },
  { rx: 0.12, ry: 0.74, phase: 2.1, scale: 1.1 },
  { rx: 0.24, ry: 0.82, phase: 0.9, scale: 0.95, flowerColor: '#FFF3D1' },
  { rx: 0.33, ry: 0.32, phase: 3.1, scale: 0.85 },
  { rx: 0.42, ry: 0.68, phase: 1.8, scale: 1.0, flowerColor: '#FFFFFF' },
  { rx: 0.53, ry: 0.36, phase: 2.7, scale: 1.05, flowerColor: '#FFA900' },
  { rx: 0.61, ry: 0.78, phase: 0.6, scale: 0.9 },
  { rx: 0.68, ry: 0.38, phase: 1.5, scale: 0.95, flowerColor: '#FFF3D1' },
  { rx: 0.82, ry: 0.32, phase: 2.4, scale: 1.0 },
  { rx: 0.88, ry: 0.5, phase: 0.2, scale: 1.1, flowerColor: '#FFFFFF' },
  { rx: 0.86, ry: 0.74, phase: 3.6, scale: 0.95, flowerColor: '#FFA900' },
  { rx: 0.93, ry: 0.61, phase: 1.1, scale: 0.85 },
  { rx: 0.46, ry: 0.48, phase: 2.9, scale: 0.8 },
];

const HeartIcon: React.FC<{ filled: boolean; shaking?: boolean }> = ({ filled, shaking }) => (
  <svg
    viewBox="0 0 11 10"
    className={`w-[22px] h-[20px] transition-transform ${shaking ? 'animate-heart-shake' : ''}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Deep Olive pixel outline (strictly NO #000000 black, NO pink!) */}
    <path
      d="M2 0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z"
      fill="#263D12"
    />
    {/* Pixel fill: Warm Coral Red #D84F2A when filled, soft olive-cream when empty */}
    <path
      d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1V1z"
      fill={filled ? '#D84F2A' : '#DCE4CF'}
    />
    {filled ? (
      <>
        <rect x="2" y="2" width="2" height="1" fill="#F0805E" />
        <rect x="2" y="3" width="1" height="1" fill="#FFF3D1" />
        <rect x="5" y="7" width="1" height="1" fill="#9E3317" />
        <rect x="8" y="4" width="1" height="2" fill="#9E3317" />
      </>
    ) : (
      <rect x="2" y="2" width="2" height="1" fill="#EFF4E6" />
    )}
  </svg>
);

export const QuestArena: React.FC<QuestArenaProps> = ({ isOpen, onClose, onVictory }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const soundEnabledRef = useRef(true);
  const modalOpenRef = useRef(false);
  const danceTimeoutRef = useRef<number | null>(null);
  const onVictoryRef = useRef(onVictory);
  onVictoryRef.current = onVictory;

  const [soundOn, setSoundOn] = useState(true);
  const [heartShakeKey, setHeartShakeKey] = useState(0);
  const [upgradeBanner, setUpgradeBanner] = useState<string | null>(null);
  const [hud, setHud] = useState<HudSnapshot>({
    roundIdx: 0,
    swordLvl: 0,
    wallet: 0,
    bossHp: 100,
    hearts: 3,
    tamedTypes: [],
    firstTryCorrect: 0,
  });

  const [quizOpen, setQuizOpen] = useState(false);
  const [gameOverOpen, setGameOverOpen] = useState(false);
  const [victoryDancing, setVictoryDancing] = useState(false);
  const [victoryOpen, setVictoryOpen] = useState(false);
  const [showVictoryReview, setShowVictoryReview] = useState(false);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [solvedChoice, setSolvedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);

  const gameRef = useRef({
    w: 800,
    h: 500,
    t: 0,
    roundIdx: 0,
    swordLvl: 0,
    wallet: 0,
    hearts: 3,
    firstTryCorrect: 0,
    missedThisRound: false,
    bossHp: 100,
    shake: 0,
    hitStop: 0,
    dummyWobble: 0,
    dragonFlash: 0,
    dragonAttackTimer: BOSS_PHASE1_ATTACK_INTERVAL,
    dragonChargeTimer: 0,
    fireballs: [] as Fireball[],
    heartPickups: [] as HeartPickup[],
    levelUpTimer: 0,
    levelUpStars: [] as LevelUpStar[],
    victoryDance: false,
    stormAmount: 0,
    rainbowAlpha: 0,
    lightningFlash: 0,
    lightningBolt: null as LightningState | null,
    nextLightningIn: 4.5,
    rainDrops: Array.from({ length: NORMAL_RAIN_COUNT }, (_, i) => ({
      x: (i * 97) % 1600,
      y: (i * 61) % 900,
      len: i % 3 === 0 ? 12 : 16,
      spd: i % 3 === 0 ? 440 : 620,
      layer: (i % 3 === 0 ? 0 : 1) as 0 | 1,
    })) as RainDrop[],
    rainSplashes: [] as RainSplash[],
    perf: createAdaptivePerfState(),
    hero: {
      x: 160,
      y: 260,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      targetX: null as number | null,
      targetY: null as number | null,
      dashTimer: 0,
      invincibleTimer: 0,
    },
    keys: { up: false, down: false, left: false, right: false },
    allies: [] as Follower[],
    coins: [] as Coin[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    confetti: [] as ConfettiPiece[],
    fireflies: Array.from({ length: 14 }, (_, i) => ({
      x: (i * 97) % 1000,
      y: 165 + ((i * 53) % 380),
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.5) * 12,
      phase: Math.random() * Math.PI * 2,
      r: 2 + Math.random() * 2.2,
    })) as Firefly[],
    projectiles: [] as AllyProjectile[],
    clouds: [
      { x: 110, y: 58, s: 1.05, spd: 12, layer: 1 },
      { x: 430, y: 88, s: 0.82, spd: 7, layer: 0 },
      { x: 740, y: 52, s: 1.22, spd: 14, layer: 1 },
      { x: 1060, y: 82, s: 0.92, spd: 8.5, layer: 0 },
    ],
    target: { x: 580, y: 280 },
    lastTime: 0,
  });

  const triggerLightning = useCallback((preferredX?: number) => {
    const g = gameRef.current;
    const skyH = Math.max(150, Math.min(200, g.h * 0.23));
    const startX =
      preferredX !== undefined
        ? Math.max(60, Math.min(g.w - 60, preferredX + (Math.random() - 0.5) * 70))
        : 80 + Math.random() * Math.max(120, g.w - 160);
    const startY = 12;
    const endY = skyH + 100 + Math.random() * Math.max(90, g.h * 0.28);
    const segments = 7;
    const points: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
    let curX = startX;
    for (let i = 1; i < segments; i++) {
      const frac = i / segments;
      curX += (Math.random() - 0.5) * 58;
      points.push({ x: curX, y: startY + (endY - startY) * frac });
    }
    points.push({ x: curX + (Math.random() - 0.5) * 24, y: endY });
    g.lightningBolt = { points, life: 0.28, maxLife: 0.28 };
    g.lightningFlash = 0.52;
    g.nextLightningIn = 4 + Math.random() * 3;
    playThunderSfx(soundEnabledRef.current);
  }, []);

  const showUpgradeToast = useCallback((label: string) => {
    setUpgradeBanner(label);
    window.setTimeout(() => {
      setUpgradeBanner((prev) => (prev === label ? null : prev));
    }, 2400);
  }, []);

  const syncHud = useCallback(() => {
    const g = gameRef.current;
    setHud({
      roundIdx: g.roundIdx,
      swordLvl: g.swordLvl,
      wallet: g.wallet,
      bossHp: g.bossHp,
      hearts: g.hearts,
      tamedTypes: g.allies.map((a) => a.type),
      firstTryCorrect: g.firstTryCorrect,
    });
  }, []);

  const positionTargetForRound = useCallback(() => {
    const g = gameRef.current;
    const p = TARGET_POSITIONS[Math.min(g.roundIdx, TARGET_POSITIONS.length - 1)];
    g.target.x = Math.max(96, Math.min(g.w - 96, g.w * p[0]));
    g.target.y = Math.max(190, Math.min(g.h - 122, g.h * p[1]));
  }, []);

  const spawnCoins = useCallback(() => {
    const g = gameRef.current;
    g.coins = Array.from({ length: 6 }, () => ({
      x: 90 + Math.random() * Math.max(120, g.w - 180),
      y: 190 + Math.random() * Math.max(120, g.h - 290),
      collected: false,
      bob: Math.random() * Math.PI * 2,
    }));
  }, []);

  const spawnBossHeartPickups = useCallback(() => {
    const g = gameRef.current;
    const spots: HeartPickup[] = [];
    for (let i = 0; i < 2; i++) {
      const pt = pickSafeHeartSpot(
        g.w,
        g.h,
        g.target,
        g.hero,
        spots.map((s) => ({ x: s.x, y: s.y }))
      );
      spots.push({
        x: pt.x,
        y: pt.y,
        active: true,
        respawnTimer: 0,
        bobOffset: i * Math.PI,
      });
    }
    g.heartPickups = spots;
  }, []);

  const clearBossFire = useCallback(() => {
    const g = gameRef.current;
    g.fireballs = [];
    g.dragonChargeTimer = 0;
    const isPhase2 = g.roundIdx === 5;
    g.dragonAttackTimer = isPhase2 ? BOSS_PHASE2_ATTACK_INTERVAL : BOSS_PHASE1_ATTACK_INTERVAL;
  }, []);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 18) => {
    const g = gameRef.current;
    const cap = getActiveParticleCap(g.perf.smoothMode);
    const actualCount = g.perf.smoothMode ? Math.max(3, Math.ceil(count * 0.5)) : count;
    for (let i = 0; i < actualCount; i++) {
      const ang = (Math.PI * 2 * i) / actualCount + Math.random() * 0.4;
      const spd = 75 + Math.random() * 155;
      pushCappedParticle(
        g.particles,
        {
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 0.65 + Math.random() * 0.45,
          maxLife: 1.0,
          r: 3 + Math.random() * 4.5,
          color,
        },
        cap
      );
    }
  }, []);

  const spawnFloatingText = useCallback(
    (x: number, y: number, text: string, color = '#628B2A', size = 18) => {
      gameRef.current.floatingTexts.push({
        x,
        y,
        vy: -54,
        text,
        color,
        life: 1.35,
        maxLife: 1.35,
        size,
      });
    },
    []
  );

  const spawnConfetti = useCallback((count = 110) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      g.confetti.push({
        x: Math.random() * g.w,
        y: -20 - Math.random() * g.h * 0.65,
        vx: (Math.random() - 0.5) * 95,
        vy: 85 + Math.random() * 135,
        w: 7 + Math.random() * 7,
        h: 4.5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      });
    }
  }, []);

  const openCurrentEncounter = useCallback(() => {
    const g = gameRef.current;
    if (modalOpenRef.current || g.victoryDance || g.roundIdx >= QUEST_QUESTIONS.length) return;
    // UX SAFETY: immediately clear all active fireballs & pause Dragon attacks when quiz opens!
    clearBossFire();
    g.keys = { up: false, down: false, left: false, right: false };
    g.hero.targetX = null;
    g.hero.targetY = null;
    modalOpenRef.current = true;
    g.missedThisRound = false;
    setWrongChoices([]);
    setSolvedChoice(null);
    setFeedback(null);
    setQuizOpen(true);
  }, [clearBossFire]);

  const restartQuest = useCallback(() => {
    if (danceTimeoutRef.current !== null) {
      window.clearTimeout(danceTimeoutRef.current);
      danceTimeoutRef.current = null;
    }
    const g = gameRef.current;
    g.roundIdx = 0;
    g.swordLvl = 0;
    g.wallet = 0;
    g.hearts = 3;
    g.firstTryCorrect = 0;
    g.missedThisRound = false;
    g.bossHp = 100;
    g.shake = 0;
    g.hitStop = 0;
    g.dummyWobble = 0;
    g.dragonFlash = 0;
    g.dragonAttackTimer = BOSS_PHASE1_ATTACK_INTERVAL;
    g.dragonChargeTimer = 0;
    g.fireballs = [];
    g.heartPickups = [];
    g.levelUpTimer = 0;
    g.levelUpStars = [];
    g.victoryDance = false;
    g.stormAmount = 0;
    g.rainbowAlpha = 0;
    g.lightningFlash = 0;
    g.lightningBolt = null;
    g.nextLightningIn = 4.5;
    g.rainSplashes = [];
    g.allies = [];
    g.particles = [];
    g.floatingTexts = [];
    g.confetti = [];
    g.projectiles = [];
    g.hero.x = Math.max(90, g.w * 0.22);
    g.hero.y = Math.max(210, g.h * 0.56);
    g.hero.targetX = null;
    g.hero.targetY = null;
    g.hero.dashTimer = 0;
    g.hero.invincibleTimer = 0;
    g.keys = { up: false, down: false, left: false, right: false };
    modalOpenRef.current = false;
    setUpgradeBanner(null);
    setQuizOpen(false);
    setGameOverOpen(false);
    setVictoryDancing(false);
    setVictoryOpen(false);
    setShowVictoryReview(false);
    positionTargetForRound();
    spawnCoins();
    syncHud();
    setBgmMuted(!soundEnabledRef.current);
    setBgmTrack('adventure');
  }, [positionTargetForRound, spawnCoins, syncHud]);

  const triggerDash = useCallback(() => {
    if (modalOpenRef.current || gameRef.current.victoryDance) return;
    const g = gameRef.current;
    g.hero.dashTimer = 0.26;
    playSlashSfx(soundEnabledRef.current);
    spawnBurst(g.hero.x + g.hero.facing * 26, g.hero.y, '#FFA900', 12);
    const dashHitRadius = QUEST_QUESTIONS[g.roundIdx]?.isBoss ? 88 : 76;
    if (Math.hypot(g.target.x - g.hero.x, g.target.y - g.hero.y) < dashHitRadius) {
      if (g.roundIdx === 0) g.dummyWobble = 1.0;
      openCurrentEncounter();
    }
  }, [openCurrentEncounter, spawnBurst]);

  const handleAnswer = (idx: number) => {
    const g = gameRef.current;
    const q = QUEST_QUESTIONS[g.roundIdx];
    if (!q || solvedChoice !== null || wrongChoices.includes(idx)) return;

    if (idx === q.answerIdx) {
      setSolvedChoice(idx);
      if (!g.missedThisRound) g.firstTryCorrect += 1;
      playWinSfx(soundEnabledRef.current);
      setFeedback({ kind: 'ok', text: q.explanation });
    } else {
      g.missedThisRound = true;
      g.hearts = Math.max(0, g.hearts - 1);
      g.shake = 0.36;
      setHeartShakeKey((k) => k + 1);
      setWrongChoices((prev) => [...prev, idx]);
      playHeartbreakSfx(soundEnabledRef.current);
      syncHud();
      setFeedback({
        kind: 'bad',
        text: `${q.explanation} ${g.hearts > 0 ? `(${g.hearts} ${g.hearts === 1 ? 'heart' : 'hearts'} remaining — try the matching answer!)` : '(0 hearts left!)'}`,
      });

      // Trigger Game Over after a short beat so the player still reads the mistake explanation!
      if (g.hearts === 0) {
        stopBgm();
        playGameOverSfx(soundEnabledRef.current);
        window.setTimeout(() => {
          setQuizOpen(false);
          setGameOverOpen(true);
          modalOpenRef.current = true;
        }, 1200);
      }
    }
  };

  const handleAdvanceRound = () => {
    const g = gameRef.current;
    const q = QUEST_QUESTIONS[g.roundIdx];
    if (!q) return;

    setQuizOpen(false);
    modalOpenRef.current = false;

    g.wallet += q.walletReward;
    const prevSword = g.swordLvl;
    if (g.swordLvl < 4) g.swordLvl += 1;
    g.shake = q.isBoss ? 0.45 : 0.28;
    g.hitStop = q.isBoss ? 0.085 : 0.04;
    playSlashSfx(soundEnabledRef.current);

    if (g.roundIdx === 0) g.dummyWobble = 1.2;

    if (q.isBoss) {
      g.dragonFlash = 0.45;
      g.bossHp = Math.max(0, g.bossHp - 50);
      spawnBurst(g.target.x, g.target.y, '#D84F2A', 32);
      spawnBurst(g.target.x, g.target.y, '#FFA900', 22);
      // Only strike lightning on non-lethal hit; lethal hit clears the storm immediately!
      if (g.bossHp > 0) {
        triggerLightning(g.target.x);
      }
      spawnFloatingText(
        g.target.x,
        g.target.y - 54,
        'CRITICAL HIT! −50% HP!',
        '#D84F2A',
        16
      );
      g.allies.forEach((ally, i) => {
        g.projectiles.push({
          x: ally.x,
          y: ally.y,
          tx: g.target.x,
          ty: g.target.y,
          t: -i * 0.08,
          color: ally.type === 'bull' ? '#8FB547' : ally.type === 'bear' ? '#FFA900' : '#FFF3D1',
        });
      });
    } else {
      spawnBurst(g.target.x, g.target.y, '#FFA900', 26);
      const label =
        q.ally === 'bull'
          ? 'BULL TAMED!'
          : q.ally === 'bear'
            ? 'BEAR TAMED!'
            : q.ally === 'butterfly'
              ? 'BUTTERFLY TAMED!'
              : `+$${q.walletReward} AWARDED!`;
      spawnFloatingText(g.target.x, g.target.y - 44, label, '#628B2A', 19);
    }

    if (g.swordLvl > prevSword) {
      playUpgradeSfx(soundEnabledRef.current);
      g.levelUpTimer = 0.8;
      g.levelUpStars = Array.from({ length: 12 }, (_, i) => ({
        offsetX: (i % 2 === 0 ? -1 : 1) * (14 + ((i * 19) % 34)),
        startY: 16 - ((i * 11) % 32),
        speedY: 72 + ((i * 23) % 88),
        size: 3.4 + (i % 3) * 1.1,
        phase: i * 0.72,
      }));
      spawnBurst(g.hero.x, g.hero.y - 6, '#FFA900', 22);
      spawnFloatingText(
        g.hero.x,
        g.hero.y - 46,
        `${ARMOR_NAMES[g.swordLvl].toUpperCase()}!`,
        '#8A5200',
        17
      );
      showUpgradeToast(`ARMOR UPGRADED: ${ARMOR_NAMES[g.swordLvl].toUpperCase()}!`);
    }

    if (q.ally) {
      g.allies.push({
        type: q.ally,
        x: g.target.x,
        y: g.target.y,
      });
    }

    g.roundIdx += 1;

    // Switch music smoothly to Boss BGM, open thunderclap, and spawn 2 glowing Pixel Heart pickups on Round 5!
    if (g.roundIdx === 4) {
      setBgmTrack('boss');
      triggerLightning(g.w * 0.74);
      positionTargetForRound();
      g.dragonAttackTimer = BOSS_PHASE1_ATTACK_INTERVAL;
      g.dragonChargeTimer = 0;
      g.fireballs = [];
      spawnBossHeartPickups();
    } else if (g.roundIdx === 5) {
      g.dragonAttackTimer = BOSS_PHASE2_ATTACK_INTERVAL;
      g.dragonChargeTimer = 0;
      g.fireballs = [];
      if (g.heartPickups.length === 0) spawnBossHeartPickups();
    }

    if (g.roundIdx >= QUEST_QUESTIONS.length) {
      // STORM CLEARS! Stop rain, thunder, fireballs & pickups; sweep sky to sunshine + rainbow!
      g.victoryDance = true;
      g.fireballs = [];
      g.heartPickups = [];
      g.dragonChargeTimer = 0;
      g.lightningFlash = 0;
      g.lightningBolt = null;
      g.rainSplashes = [];
      g.hero.targetX = null;
      g.hero.targetY = null;
      g.hero.invincibleTimer = 0;
      modalOpenRef.current = true;
      setVictoryDancing(true);
      setBgmTrack('victory');
      spawnConfetti(125);
      spawnBurst(g.w * 0.5, g.h * 0.54, '#FFA900', 48);
      spawnFloatingText(g.w * 0.5, g.h * 0.36, 'STORM CLEARED!', '#628B2A', 26);
      syncHud();
      onVictoryRef.current(g.firstTryCorrect, g.wallet);

      danceTimeoutRef.current = window.setTimeout(() => {
        setVictoryDancing(false);
        setVictoryOpen(true);
      }, 3000);
    } else {
      positionTargetForRound();
      spawnCoins();
      syncHud();
    }
  };

  const holdDir = (dir: 'up' | 'down' | 'left' | 'right', down: boolean) => {
    const g = gameRef.current;
    g.keys[dir] = down;
    if (down) {
      g.hero.targetX = null;
      g.hero.targetY = null;
    }
  };

  useEffect(() => {
    soundEnabledRef.current = soundOn;
    setBgmMuted(!soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (!isOpen) {
      stopBgm();
      return;
    }
    document.body.style.overflow = 'hidden';

    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Smart DPR: 1 on touch/mobile/tablet devices, max 1.25 on desktop
    const isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0);

    // Offscreen cached world canvases (stamped once per frame via drawImage!)
    const bgDayCanvas = document.createElement('canvas');
    const bgNightCanvas = document.createElement('canvas');

    const buildStaticBackground = (
      offscreen: HTMLCanvasElement,
      W: number,
      H: number,
      dpr: number,
      isNight: boolean
    ) => {
      offscreen.width = Math.max(1, Math.floor(W * dpr));
      offscreen.height = Math.max(1, Math.floor(H * dpr));
      const bctx = offscreen.getContext('2d');
      if (!bctx) return;
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.imageSmoothingEnabled = false;

      const skyH = Math.round(Math.max(152, Math.min(200, H * 0.23)));
      const stormVal = isNight ? 1 : 0;

      // Sky gradient baked ONCE on open / debounced resize (zero per-frame gradient!)
      const skyGrad = bctx.createLinearGradient(0, 0, 0, skyH);
      if (isNight) {
        skyGrad.addColorStop(0, '#2B454E');
        skyGrad.addColorStop(1, '#4F6F78');
      } else {
        skyGrad.addColorStop(0, '#6EC1F0');
        skyGrad.addColorStop(1, '#D9F2FF');
      }
      bctx.fillStyle = skyGrad;
      bctx.fillRect(0, 0, W, skyH + 14);

      if (isNight) {
        drawMoon(bctx, W - Math.min(130, W * 0.14), skyH * 0.42, 0.4, 1);
      } else {
        drawSun(bctx, W - Math.min(130, W * 0.14), skyH * 0.44, 0);
      }

      // Grass block checkerboard, dirt horizon edge & cobblestone arena ring
      drawVoxelMeadow(bctx, W, H, skyH, stormVal);

      // Static blocky oak trees framing the meadow
      const trees = [
        { x: 56, y: skyH + 38, sc: 0.95 },
        { x: 142, y: skyH + 22, sc: 0.78 },
        { x: W - 62, y: skyH + 38, sc: 0.98 },
        { x: W - 150, y: skyH + 24, sc: 0.76 },
        { x: 46, y: H - 108, sc: 0.85 },
        { x: W - 52, y: H - 106, sc: 0.88 },
      ];
      trees.forEach((tr) => drawVoxelTree(bctx, tr.x, tr.y, tr.sc, stormVal));

      // Static pixel grass tufts & wildflowers baked cleanly into the cached world
      MEADOW_FLORA.forEach((fl) => {
        const fx = fl.rx * W;
        const fy = Math.max(skyH + 34, fl.ry * H);
        drawGrassTuft(bctx, fx, fy, 0, fl.phase, fl.scale);
        if (fl.flowerColor) {
          drawFlower(bctx, fx + 12, fy - 4, 0, fl.phase + 0.8, fl.flowerColor);
        }
      });

      // Corner torch posts baked into both day and night cached backgrounds
      const torches = [
        { x: Math.max(96, W * 0.14), y: skyH + 54 },
        { x: Math.min(W - 96, W * 0.86), y: skyH + 54 },
        { x: Math.max(96, W * 0.14), y: H - 96 },
        { x: Math.min(W - 96, W * 0.86), y: H - 96 },
      ];
      torches.forEach((tc) => drawVoxelTorchPost(bctx, tc.x, tc.y));
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = computeSmartDpr(window.devicePixelRatio || 1, isTouchDevice);
      const g = gameRef.current;
      g.w = Math.max(320, rect.width);
      g.h = Math.max(300, rect.height);
      canvas.width = Math.floor(g.w * dpr);
      canvas.height = Math.floor(g.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      buildStaticBackground(bgDayCanvas, g.w, g.h, dpr, false);
      buildStaticBackground(bgNightCanvas, g.w, g.h, dpr, true);
      positionTargetForRound();
    };

    let resizeTimer: number | null = null;
    const handleDebouncedResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        resize();
      }, 150);
    };

    resize();
    restartQuest();

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      const g = gameRef.current;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        g.keys.up = true;
        g.hero.targetX = null;
      }
      if (k === 's' || e.key === 'ArrowDown') {
        g.keys.down = true;
        g.hero.targetX = null;
      }
      if (k === 'a' || e.key === 'ArrowLeft') {
        g.keys.left = true;
        g.hero.targetX = null;
      }
      if (k === 'd' || e.key === 'ArrowRight') {
        g.keys.right = true;
        g.hero.targetX = null;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        triggerDash();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const g = gameRef.current;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') g.keys.up = false;
      if (k === 's' || e.key === 'ArrowDown') g.keys.down = false;
      if (k === 'a' || e.key === 'ArrowLeft') g.keys.left = false;
      if (k === 'd' || e.key === 'ArrowRight') g.keys.right = false;
    };

    window.addEventListener('resize', handleDebouncedResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let isDisposed = false;
    gameRef.current.lastTime = performance.now();

    const loop = (now: number) => {
      if (isDisposed || document.hidden) {
        rafId = 0;
        return;
      }
      const g = gameRef.current;
      const frameMs = now - g.lastTime;
      const rawDt = clampFrameDt(frameMs / 1000, 0.05);
      g.lastTime = now;

      // Auto-adaptive FPS guard: seamlessly enables Smooth Mode if <38fps (>26ms) for 1s
      updateAdaptivePerf(g.perf, frameMs, rawDt);

      if (g.hitStop > 0) {
        g.hitStop = Math.max(0, g.hitStop - rawDt);
      }
      const dt = g.hitStop > 0 ? rawDt * 0.12 : rawDt;
      g.t += dt;

      // Smooth stormy-night weather blend (Rounds 5–6 ONLY; sweeps back to sunny rainbow on victory!)
      const isBossStorm = !g.victoryDance && g.roundIdx >= 4 && g.roundIdx < QUEST_QUESTIONS.length;
      const targetStorm = isBossStorm ? 1 : 0;
      const stormSpeed = isBossStorm ? 0.92 : 1.05;
      g.stormAmount += (targetStorm - g.stormAmount) * Math.min(1, rawDt * stormSpeed * 2.2);
      if (Math.abs(targetStorm - g.stormAmount) < 0.004) g.stormAmount = targetStorm;

      const targetRainbow = g.victoryDance ? 1 : 0;
      g.rainbowAlpha += (targetRainbow - g.rainbowAlpha) * Math.min(1, rawDt * 1.45);
      if (Math.abs(targetRainbow - g.rainbowAlpha) < 0.004) g.rainbowAlpha = targetRainbow;

      // Ambient lightning every 4–7 seconds during the boss storm
      if (isBossStorm) {
        g.nextLightningIn -= rawDt;
        if (g.nextLightningIn <= 0) {
          triggerLightning();
        }
      }
      if (g.lightningFlash > 0) g.lightningFlash = Math.max(0, g.lightningFlash - rawDt * 1.7);
      if (g.lightningBolt) {
        g.lightningBolt.life -= rawDt;
        if (g.lightningBolt.life <= 0) g.lightningBolt = null;
      }

      // Clouds accelerate sharply in the storm
      const cloudSpeedMult = 1 + g.stormAmount * 2.1;
      g.clouds.forEach((c) => {
        c.x += c.spd * cloudSpeedMult * dt;
        if (c.x > g.w + 140) c.x = -140;
      });

      // Rain & meadow splash rings update (capped to 38 normal / 18 in Smooth Mode)
      const skyHUpdate = Math.max(150, Math.min(200, g.h * 0.23));
      const activeRainCount = getActiveRainCount(g.perf.smoothMode);
      const maxSplashes = g.perf.smoothMode ? 8 : 16;
      if (g.stormAmount > 0.03 && !g.victoryDance) {
        for (let i = 0; i < activeRainCount; i++) {
          const r = g.rainDrops[i];
          r.x -= r.spd * 0.22 * rawDt;
          r.y += r.spd * rawDt;
          if (r.y > g.h + 24 || r.x < -30) {
            r.x = Math.random() * (g.w + 180);
            r.y = -20 - Math.random() * 140;
          }
        }
        if (g.rainSplashes.length < maxSplashes && Math.random() < g.stormAmount * 0.35) {
          g.rainSplashes.push({
            x: 20 + Math.random() * Math.max(100, g.w - 40),
            y: skyHUpdate + 22 + Math.random() * Math.max(80, g.h - skyHUpdate - 36),
            r: 1.5,
            maxR: 7 + Math.random() * 5,
            life: 0.42,
            maxLife: 0.42,
          });
        }
      }
      for (let i = g.rainSplashes.length - 1; i >= 0; i--) {
        const sp = g.rainSplashes[i];
        sp.life -= rawDt;
        sp.r = sp.maxR * (1 - Math.max(0, sp.life / sp.maxLife));
        if (sp.life <= 0) g.rainSplashes.splice(i, 1);
      }

      if (g.shake > 0) g.shake = Math.max(0, g.shake - rawDt);
      if (g.dummyWobble > 0) g.dummyWobble = Math.max(0, g.dummyWobble - dt * 1.4);
      if (g.dragonFlash > 0) g.dragonFlash = Math.max(0, g.dragonFlash - dt);
      if (g.levelUpTimer > 0) g.levelUpTimer = Math.max(0, g.levelUpTimer - rawDt);

      g.fireflies.forEach((f) => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < 10 || f.x > g.w - 10) f.vx *= -1;
        if (f.y < 165 || f.y > g.h - 24) f.vy *= -1;
      });

      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
        if (p.life <= 0) g.particles.splice(i, 1);
      }

      for (let i = g.floatingTexts.length - 1; i >= 0; i--) {
        const ft = g.floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.vy *= 0.94;
        ft.life -= dt;
        if (ft.life <= 0) g.floatingTexts.splice(i, 1);
      }

      for (let i = g.projectiles.length - 1; i >= 0; i--) {
        const pr = g.projectiles[i];
        pr.t += dt * 2.2;
        if (pr.t >= 1) {
          spawnBurst(pr.tx, pr.ty, pr.color, 10);
          g.projectiles.splice(i, 1);
        }
      }

      // Continuous Victory Confetti loop
      for (let i = g.confetti.length - 1; i >= 0; i--) {
        const cf = g.confetti[i];
        cf.x += cf.vx * rawDt;
        cf.y += cf.vy * rawDt;
        cf.rot += cf.vrot * rawDt;
        if (cf.y > g.h + 24) {
          if (g.victoryDance) {
            cf.y = -18;
            cf.x = Math.random() * g.w;
          } else {
            g.confetti.splice(i, 1);
          }
        }
      }

      let isMoving = false;
      if (g.victoryDance) {
        // Choreographed Victory Dance semicircle!
        const cx = g.w * 0.5;
        const cy = g.h * 0.58;
        g.hero.x += (cx - g.hero.x) * Math.min(1, rawDt * 6);
        g.hero.y += (cy - g.hero.y) * Math.min(1, rawDt * 6);
        g.hero.facing = Math.sin(g.t * 4.5) >= 0 ? 1 : -1;

        const squadTargets = [
          { x: cx - 108, y: cy + 16 },
          { x: cx + 108, y: cy + 16 },
          { x: cx, y: cy - 118 },
        ];
        g.allies.forEach((a, i) => {
          const tgt = squadTargets[i] || squadTargets[0];
          a.x += (tgt.x - a.x) * Math.min(1, rawDt * 5);
          a.y += (tgt.y - a.y) * Math.min(1, rawDt * 5);
        });
      } else if (!modalOpenRef.current) {
        const h = g.hero;
        let dx = 0;
        let dy = 0;
        if (g.keys.left) dx -= 1;
        if (g.keys.right) dx += 1;
        if (g.keys.up) dy -= 1;
        if (g.keys.down) dy += 1;

        if (dx === 0 && dy === 0 && h.targetX !== null && h.targetY !== null) {
          const tx = h.targetX - h.x;
          const ty = h.targetY - h.y;
          const dist = Math.hypot(tx, ty);
          if (dist > 8) {
            dx = tx / dist;
            dy = ty / dist;
          } else {
            h.targetX = null;
            h.targetY = null;
          }
        } else if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;
        }

        const speed = h.dashTimer > 0 ? 460 : 235;
        if (h.dashTimer > 0) h.dashTimer = Math.max(0, h.dashTimer - dt);

        h.vx = dx * speed;
        h.vy = dy * speed;
        h.x = Math.max(38, Math.min(g.w - 38, h.x + h.vx * dt));
        h.y = Math.max(178, Math.min(g.h - 86, h.y + h.vy * dt));

        isMoving = Math.hypot(h.vx, h.vy) > 12;
        if (Math.abs(dx) > 0.05) h.facing = dx >= 0 ? 1 : -1;
        if (isMoving) h.walkPhase += dt * 12;

        if (g.swordLvl >= 4 && isMoving && Math.random() < (g.perf.smoothMode ? 0.16 : 0.3)) {
          pushCappedParticle(
            g.particles,
            {
              x: h.x - h.facing * 12,
              y: h.y - 8 + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.5) * 28,
              vy: -18 - Math.random() * 18,
              life: 0.45,
              maxLife: 0.45,
              r: 2.8,
              color: '#FFA900',
            },
            getActiveParticleCap(g.perf.smoothMode)
          );
        }

        let pickedCoin = false;
        g.coins.forEach((c) => {
          if (c.collected) return;
          const dist = Math.hypot(c.x - h.x, c.y - h.y);
          if (dist < 125 && dist > 1) {
            const pull = (1 - dist / 125) * 320 * dt;
            c.x += ((h.x - c.x) / dist) * pull;
            c.y += ((h.y - c.y) / dist) * pull;
          }
          if (dist < 34) {
            c.collected = true;
            g.wallet += 10;
            pickedCoin = true;
            playCoinSfx(soundEnabledRef.current);
            spawnBurst(c.x, c.y, '#FFA900', 10);
            spawnFloatingText(c.x, c.y - 16, '+$10', '#8A5200', 15);
          }
        });
        if (pickedCoin) syncHud();

        g.allies.forEach((a, i) => {
          const leader = i === 0 ? h : g.allies[i - 1];
          const desiredX = leader.x - h.facing * 56;
          const desiredY = leader.y + Math.sin(g.t * 3.5 + i * 1.9) * 12;
          a.x += (desiredX - a.x) * Math.min(1, dt * 5.2);
          a.y += (desiredY - a.y) * Math.min(1, dt * 5.2);
        });

        if (g.hero.invincibleTimer > 0) {
          g.hero.invincibleTimer = Math.max(0, g.hero.invincibleTimer - dt);
        }

        // ===== UPGRADE 1: DRAGON FIREBALL ATTACK & DODGE (ROUNDS 5–6 ONLY) =====
        if (isBossStorm && g.bossHp > 0 && !modalOpenRef.current) {
          const isPhase2 = g.roundIdx === 5;
          if (g.dragonChargeTimer > 0) {
            g.dragonChargeTimer -= dt;
            if (g.dragonChargeTimer <= 0) {
              g.dragonChargeTimer = 0;
              g.dragonAttackTimer = isPhase2
                ? BOSS_PHASE2_ATTACK_INTERVAL
                : BOSS_PHASE1_ATTACK_INTERVAL;
              const mouth = { x: g.target.x - 10, y: g.target.y - 16 };
              const vels = computeFireballVelocities(mouth, g.hero, isPhase2 ? 2 : 1);
              vels.forEach((v) => {
                g.fireballs.push({
                  x: mouth.x,
                  y: mouth.y,
                  vx: v.vx,
                  vy: v.vy,
                  rot: 0,
                  emberTimer: 0,
                });
              });
              spawnBurst(mouth.x, mouth.y, '#FFA900', 10);
            }
          } else {
            g.dragonAttackTimer -= dt;
            if (g.dragonAttackTimer <= 0) {
              g.dragonChargeTimer = DRAGON_TELEGRAPH_SEC;
              playDragonChargeSfx(soundEnabledRef.current);
            }
          }
        }

        // Update active fireballs, trailing ember particles & Hero collision / Dash Dodge
        for (let i = g.fireballs.length - 1; i >= 0; i--) {
          const fb = g.fireballs[i];
          fb.x += fb.vx * dt;
          fb.y += fb.vy * dt;
          fb.rot += dt * 7.5;
          fb.emberTimer -= dt;
          if (fb.emberTimer <= 0) {
            fb.emberTimer = g.perf.smoothMode ? 0.12 : 0.065;
            pushCappedParticle(
              g.particles,
              {
                x: fb.x + (Math.random() - 0.5) * 10,
                y: fb.y + (Math.random() - 0.5) * 10,
                vx: -fb.vx * 0.14 + (Math.random() - 0.5) * 26,
                vy: -fb.vy * 0.14 + (Math.random() - 0.5) * 26,
                life: 0.34,
                maxLife: 0.34,
                r: 2.6 + Math.random() * 1.4,
                color: Math.random() < 0.5 ? '#FFA900' : '#D84F2A',
              },
              getActiveParticleCap(g.perf.smoothMode)
            );
          }

          if (fb.x < -50 || fb.x > g.w + 50 || fb.y < -50 || fb.y > g.h + 50) {
            g.fireballs.splice(i, 1);
            continue;
          }

          if (Math.hypot(fb.x - h.x, fb.y - h.y) < 28) {
            const hitRes = resolveFireballHit(g.hearts, h.dashTimer, h.invincibleTimer);
            if (hitRes.damaged) {
              g.hearts = hitRes.nextHearts;
              h.invincibleTimer = hitRes.nextInvincible;
              g.shake = 0.42;
              setHeartShakeKey((k) => k + 1);
              playFireHitSfx(soundEnabledRef.current);
              spawnBurst(h.x, h.y, '#D84F2A', 18);
              spawnBurst(h.x, h.y, '#FFA900', 12);
              spawnFloatingText(h.x, h.y - 44, 'BURNED! −1 HP', '#D84F2A', 18);
              g.fireballs.splice(i, 1);
              syncHud();

              if (hitRes.gameOver) {
                clearBossFire();
                modalOpenRef.current = true;
                stopBgm();
                playGameOverSfx(soundEnabledRef.current);
                window.setTimeout(() => {
                  setQuizOpen(false);
                  setGameOverOpen(true);
                }, 420);
                break;
              }
            } else if (h.dashTimer > 0) {
              // Brief visual sparkle feedback for a skilled Dash dodge!
              spawnBurst(fb.x, fb.y, '#FFF3D1', 6);
            }
          }
        }

        // ===== UPGRADE 2: BOSS ARENA HEALTH PICKUPS (ROUNDS 5–6 ONLY) =====
        if (isBossStorm && g.bossHp > 0) {
          g.heartPickups.forEach((hp, idx) => {
            if (!hp.active) {
              hp.respawnTimer -= dt;
              if (hp.respawnTimer <= 0) {
                const others = g.heartPickups
                  .filter((_, oi) => oi !== idx && _.active)
                  .map((o) => ({ x: o.x, y: o.y }));
                const nextSpot = pickSafeHeartSpot(g.w, g.h, g.target, h, others);
                hp.x = nextSpot.x;
                hp.y = nextSpot.y;
                hp.active = true;
                hp.respawnTimer = 0;
                spawnBurst(hp.x, hp.y, '#FFA900', 10);
              }
              return;
            }
            if (Math.hypot(hp.x - h.x, hp.y - h.y) < 34) {
              const healRes = resolveHeartPickup(g.hearts);
              if (healRes.consumed) {
                g.hearts = healRes.nextHearts;
                hp.active = false;
                hp.respawnTimer = healRes.respawnDelay;
                playHealSfx(soundEnabledRef.current);
                spawnBurst(hp.x, hp.y, '#8FB547', 16);
                spawnBurst(hp.x, hp.y, '#FFA900', 12);
                spawnFloatingText(hp.x, hp.y - 34, '+1 HEART!', '#628B2A', 18);
                syncHud();
              }
            }
          });
        }

        if (!modalOpenRef.current && g.roundIdx < QUEST_QUESTIONS.length) {
          const isBossTarget = Boolean(QUEST_QUESTIONS[g.roundIdx].isBoss);
          const engageDist = h.dashTimer > 0 ? (isBossTarget ? 88 : 76) : isBossTarget ? 65 : 56;
          if (Math.hypot(g.target.x - h.x, g.target.y - h.y) < engageDist) {
            if (g.roundIdx === 0) g.dummyWobble = 1.0;
            h.targetX = null;
            h.targetY = null;
            openCurrentEncounter();
          }
        }
      }

      // ===== RENDER WEATHER-REACTIVE SKY & MEADOW (DAY -> STORMY NIGHT -> SUNNY RAINBOW) =====
      const W = g.w;
      const H = g.h;
      const s = g.stormAmount;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (g.shake > 0) {
        const mag = g.shake * 18;
        ctx.translate(
          Math.round((Math.random() - 0.5) * mag),
          Math.round((Math.random() - 0.5) * mag)
        );
      }

      const skyH = Math.round(Math.max(152, Math.min(200, H * 0.23)));

      // Stamp the ENTIRE cached static Minecraft world with ONE drawImage per layer!
      if (s <= 0.01) {
        ctx.drawImage(bgDayCanvas, 0, 0, W, H);
      } else if (s >= 0.99) {
        ctx.drawImage(bgNightCanvas, 0, 0, W, H);
      } else {
        ctx.drawImage(bgDayCanvas, 0, 0, W, H);
        ctx.save();
        ctx.globalAlpha = s;
        ctx.drawImage(bgNightCanvas, 0, 0, W, H);
        ctx.restore();
      }

      // Stepped pixel-art rainbow arching across sky as the storm clears on victory!
      if (g.rainbowAlpha > 0.01) {
        drawRainbow(ctx, W, skyH, g.rainbowAlpha);
      }

      // Far flat rectangular Minecraft-style clouds
      const farCloudColor = lerpHex('#FFFFFF', '#5C7982', s);
      const farCloudShade = lerpHex('#D9ECF8', '#3F5961', s);
      g.clouds.forEach((c) => {
        if (c.layer !== 0) return;
        ctx.globalAlpha = 0.85 + s * 0.1;
        drawVoxelCloud(ctx, c.x, c.y, c.s * 0.85, farCloudColor, farCloudShade);
      });

      // Near chunky clouds (white -> heavy dark storm clouds #3B5760)
      const nearCloudColor = lerpHex('#FFFFFF', '#3B5760', s);
      const nearCloudShade = lerpHex('#D3E8F6', '#2B434B', s);
      ctx.globalAlpha = 0.96;
      g.clouds.forEach((c) => {
        if (c.layer !== 1) return;
        drawVoxelCloud(ctx, c.x, c.y, c.s, nearCloudColor, nearCloudShade);
      });
      ctx.globalAlpha = 1;

      // Jagged stepped pixel lightning bolt behind the trees & meadow
      if (g.lightningBolt) {
        drawLightningBolt(
          ctx,
          g.lightningBolt.points,
          Math.max(0, g.lightningBolt.life / g.lightningBolt.maxLife)
        );
      }

      // Tiny square pixel rain splashes on the grass blocks
      if (g.rainSplashes.length > 0) {
        ctx.fillStyle = 'rgba(217, 242, 255, 0.65)';
        g.rainSplashes.forEach((sp) => {
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          const rx = Math.round(sp.x);
          const ry = Math.round(sp.y);
          const off = Math.round(sp.r);
          ctx.fillRect(rx - off, ry - 2, 3, 3);
          ctx.fillRect(rx + off, ry - 2, 3, 3);
        });
        ctx.globalAlpha = 1;
      }

      // Dynamic flickering torch flames & warm translucent amber pools (posts baked into offscreen bg!)
      const torches = [
        { x: Math.max(96, W * 0.14), y: skyH + 54 },
        { x: Math.min(W - 96, W * 0.86), y: skyH + 54 },
        { x: Math.max(96, W * 0.14), y: H - 96 },
        { x: Math.min(W - 96, W * 0.86), y: H - 96 },
      ];
      torches.forEach((tc) => drawVoxelTorchFlame(ctx, tc.x, tc.y, g.t, s));

      if (!g.victoryDance && g.roundIdx < QUEST_QUESTIONS.length) {
        drawGuideArrow(
          ctx,
          g.hero.x,
          g.hero.y,
          g.target.x,
          g.target.y,
          g.t,
          Boolean(QUEST_QUESTIONS[g.roundIdx].isBoss)
        );
      }

      if (!g.victoryDance) {
        g.coins.forEach((c) => {
          if (!c.collected) drawCoin(ctx, c.x, c.y, g.t, c.bob);
        });
      }

      // Active target + crisp square pixel marker ring
      if (!g.victoryDance && g.roundIdx < QUEST_QUESTIONS.length) {
        const q = QUEST_QUESTIONS[g.roundIdx];
        const tx = Math.round(g.target.x);
        const ty = Math.round(g.target.y);
        const pulse = Math.round((q.isBoss ? 68 : 38) + Math.sin(g.t * 5) * 4);

        ctx.strokeStyle = q.isBoss ? 'rgba(216, 79, 42, 0.78)' : 'rgba(38, 61, 18, 0.42)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(
          tx - pulse,
          ty + (q.isBoss ? 40 : 16) - Math.round(pulse * 0.25),
          pulse * 2,
          Math.round(pulse * 0.5)
        );
        ctx.setLineDash([]);

        if (g.roundIdx === 0) {
          drawTrainingDummy(ctx, tx, ty, g.t, g.dummyWobble);
        } else if (q.ally === 'bull') {
          drawBull(ctx, tx, ty, g.t, 1.15, false, s);
        } else if (q.ally === 'bear') {
          drawBear(ctx, tx, ty, g.t, 1.15, false, s);
        } else if (q.ally === 'butterfly') {
          drawButterfly(ctx, tx, ty, g.t, 1.25, s);
        } else if (q.isBoss) {
          const chargeProgress =
            g.dragonChargeTimer > 0 ? 1 - g.dragonChargeTimer / DRAGON_TELEGRAPH_SEC : 0;
          drawDragon(ctx, tx, ty, g.t, g.dragonFlash, s, chargeProgress);
        }

        // Crisp pixel-art target nametag using Silkscreen
        ctx.font = '700 11px "Silkscreen", monospace';
        const labelText = q.targetName.toUpperCase();
        const labelW = Math.round(ctx.measureText(labelText).width + 18);
        const labelY = Math.round(ty - (q.isBoss ? 104 : 52));
        ctx.fillStyle = '#263D12';
        ctx.fillRect(tx - Math.round(labelW / 2) - 2, labelY - 13, labelW + 4, 26);
        ctx.fillStyle = q.isBoss ? '#FCEAE4' : '#FFFFFF';
        ctx.fillRect(tx - Math.round(labelW / 2), labelY - 11, labelW, 22);
        ctx.fillStyle = q.isBoss ? '#D84F2A' : '#263D12';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, tx, labelY + 0.5);
      }

      // Following or Victory-Dancing Allies (with subtle glow auras during storm night!)
      g.allies.forEach((a, i) => {
        const danceHop = g.victoryDance ? Math.abs(Math.sin(g.t * 8 + i * 1.1)) * -20 : 0;
        if (a.type === 'bull')
          drawBull(ctx, a.x, a.y + danceHop, g.t, g.victoryDance ? 0.92 : 0.72, true, s);
        if (a.type === 'bear')
          drawBear(ctx, a.x, a.y + danceHop, g.t, g.victoryDance ? 0.92 : 0.72, true, s);
        if (a.type === 'butterfly')
          drawButterfly(ctx, a.x, a.y + danceHop, g.t, g.victoryDance ? 1.05 : 0.8, s);
      });

      // Boss-only glowing Pixel Heart Pickups (Rounds 5–6 ONLY)
      if (isBossStorm && g.bossHp > 0) {
        g.heartPickups.forEach((hp) => {
          if (hp.active) drawHeartPickup(ctx, hp.x, hp.y, g.t, hp.bobOffset);
        });
      }

      // Hero Explorer (Lv.0 Rookie -> Lv.4 Full Golden Knight; blinking during 1.5s i-frames!)
      const heroBlinkHide =
        g.hero.invincibleTimer > 0 && Math.floor(g.hero.invincibleTimer * 14) % 2 === 0;
      ctx.save();
      if (heroBlinkHide) ctx.globalAlpha = 0.36;
      if (g.hero.dashTimer > 0) {
        // Subtle cream-amber dodge aura during Dash-Slash invulnerability
        ctx.fillStyle = 'rgba(255, 243, 209, 0.38)';
        ctx.fillRect(Math.round(g.hero.x - 24), Math.round(g.hero.y - 38), 48, 66);
      }
      drawHero(
        ctx,
        g.hero.x,
        g.hero.y,
        g.hero.facing,
        g.hero.walkPhase,
        isMoving,
        g.hero.dashTimer,
        g.swordLvl,
        g.t,
        g.victoryDance,
        s
      );
      ctx.restore();

      // Chunky spinning voxel Fireballs launched by the Expiry Storm Dragon!
      g.fireballs.forEach((fb) => {
        drawFireball(ctx, fb.x, fb.y, fb.rot, g.t);
      });

      // 0.8s Vertical Golden Light Pillar & Rising Sparkle Stars on Level-Up!
      if (g.levelUpTimer > 0) {
        drawLevelUpPillar(
          ctx,
          g.hero.x,
          g.hero.y,
          1 - g.levelUpTimer / 0.8,
          g.levelUpStars
        );
      }

      g.projectiles.forEach((pr) => {
        if (pr.t < 0) return;
        const pxX = Math.round(pr.x + (pr.tx - pr.x) * pr.t);
        const pyY = Math.round(pr.y + (pr.ty - pr.y) * pr.t - Math.sin(pr.t * Math.PI) * 58);
        ctx.fillStyle = '#263D12';
        ctx.fillRect(pxX - 7, pyY - 7, 14, 14);
        ctx.fillStyle = pr.color;
        ctx.fillRect(pxX - 5, pyY - 5, 10, 10);
      });

      g.fireflies.forEach((f) => {
        const alpha = 0.25 + (Math.sin(g.t * 3 + f.phase) * 0.5 + 0.5) * 0.55;
        const fx = Math.round(f.x);
        const fy = Math.round(f.y);
        ctx.fillStyle = `rgba(255, 243, 209, ${alpha})`;
        ctx.fillRect(fx - 4, fy - 4, 8, 8);
        ctx.fillStyle = `rgba(255, 169, 0, ${alpha})`;
        ctx.fillRect(fx - 2, fy - 2, 4, 4);
      });

      // Square chunky pixel particles
      g.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        const sz = Math.max(4, Math.round(p.r * 1.8));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      });
      ctx.globalAlpha = 1;

      // Crisp Silkscreen pixel-art floating popups!
      g.floatingTexts.forEach((ft) => {
        const ratio = Math.max(0, ft.life / ft.maxLife);
        const popScale = ratio > 0.85 ? 1 + (1 - ratio) * 1.8 : 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, ratio * 1.6);
        ctx.translate(Math.round(ft.x), Math.round(ft.y));
        ctx.scale(popScale, popScale);
        ctx.font = `700 ${Math.max(12, Math.round(ft.size * 0.82))}px "Silkscreen", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      });

      // ALL falling rain streaks drawn in ONE single batched beginPath/stroke call!
      if (s > 0.03 && !g.victoryDance) {
        const rainLen = activeRainCount;
        ctx.strokeStyle = `rgba(217, 242, 255, ${0.52 * s})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < rainLen; i++) {
          const r = g.rainDrops[i];
          const rx = Math.round(r.x);
          const ry = Math.round(r.y);
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + r.len);
        }
        ctx.stroke();
      }

      // Brief pale-amber/white sky illumination flash when lightning strikes
      if (g.lightningFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 248, 214, ${g.lightningFlash * 0.42})`;
        ctx.fillRect(-30, -30, W + 60, H + 60);
      }

      // Falling crisp square pixel confetti (victory!)
      g.confetti.forEach((cf) => {
        const sz = Math.max(6, Math.round(cf.w));
        ctx.fillStyle = '#263D12';
        ctx.fillRect(Math.round(cf.x - sz / 2) - 1, Math.round(cf.y - sz / 2) - 1, sz + 2, sz + 2);
        ctx.fillStyle = cf.color;
        ctx.fillRect(Math.round(cf.x - sz / 2), Math.round(cf.y - sz / 2), sz, sz);
      });

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        setBgmMuted(true);
      } else if (!isDisposed) {
        setBgmMuted(!soundEnabledRef.current);
        gameRef.current.lastTime = performance.now();
        if (rafId === 0) {
          rafId = window.requestAnimationFrame(loop);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      isDisposed = true;
      if (danceTimeoutRef.current !== null) {
        window.clearTimeout(danceTimeoutRef.current);
        danceTimeoutRef.current = null;
      }
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      stopBgm();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      bgDayCanvas.width = 0;
      bgDayCanvas.height = 0;
      bgNightCanvas.width = 0;
      bgNightCanvas.height = 0;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleDebouncedResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.body.style.overflow = '';
    };
  }, [
    isOpen,
    clearBossFire,
    positionTargetForRound,
    restartQuest,
    spawnBossHeartPickups,
    spawnBurst,
    spawnCoins,
    spawnConfetti,
    spawnFloatingText,
    showUpgradeToast,
    syncHud,
    triggerDash,
    openCurrentEncounter,
  ]);

  if (!isOpen) return null;

  const activeQ = QUEST_QUESTIONS[Math.min(hud.roundIdx, QUEST_QUESTIONS.length - 1)];
  const isBoss = Boolean(activeQ?.isBoss);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-[#D9F2FF] flex flex-col overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Options Quest Game"
    >
      {/* Minecraft-inspired bright hotbar top HUD with 3 pixel-art Warm Coral hearts */}
      <div className="bg-[#EFF8D2] border-b-[3px] border-[#263D12] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-10 shadow-[0_3px_0_rgba(38,61,18,0.18)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopBgm();
              onClose();
            }}
            className="pixel-btn bg-[#FCEAE4] text-[#D84F2A] font-pixel text-[11px] px-2.5 py-1.5 cursor-pointer"
          >
            ← EXIT
          </button>

          {/* 3-Heart Pixel Health Bar (Warm Coral Red #D84F2A, NEVER pink!) */}
          <div
            key={heartShakeKey}
            className={`pixel-slot inline-flex items-center gap-1 bg-[#FFFFFF] px-2 py-1 ${
              heartShakeKey > 0 ? 'animate-heart-shake' : ''
            }`}
            aria-label={`Health: ${hud.hearts} of 3 hearts`}
          >
            {[0, 1, 2].map((i) => (
              <HeartIcon key={i} filled={i < hud.hearts} />
            ))}
          </div>

          <span className="pixel-slot bg-[#FFFFFF] px-2.5 py-1 font-pixel text-[11px] text-[#263D12]">
            STG {Math.min(hud.roundIdx + 1, 6)}/6
          </span>
          <span
            className="pixel-slot bg-[#FFF3D1] text-[#8A5200] px-2.5 py-1 font-pixel text-[10.5px] sm:text-[11px]"
            aria-label={`Gear: Level ${hud.swordLvl} ${ARMOR_NAMES[hud.swordLvl]} and ${SHORT_SWORD_NAMES[hud.swordLvl]}`}
          >
            🛡️ Lv.{hud.swordLvl} {ARMOR_NAMES[hud.swordLvl]} • 🗡️ {SHORT_SWORD_NAMES[hud.swordLvl]}
          </span>
          <span className="pixel-slot bg-[#FFFFFF] px-2.5 py-1 font-pixel text-[11px] text-[#628B2A]">
            ${hud.wallet}
          </span>
          <span className="pixel-slot bg-[#FFFFFF] px-2 py-1 font-pixel text-[10.5px] inline-flex items-center gap-1 text-[#263D12]">
            <span
              className={`px-1.5 py-0.5 rounded-[2px] border border-[#263D12]/30 ${
                hud.tamedTypes.includes('bull') ? 'bg-[#8FB547] text-[#263D12]' : 'bg-[#EFF2E6] text-[#8A977E]'
              }`}
            >
              BULL
            </span>
            <span
              className={`px-1.5 py-0.5 rounded-[2px] border border-[#263D12]/30 ${
                hud.tamedTypes.includes('bear') ? 'bg-[#FFA900] text-[#263D12]' : 'bg-[#EFF2E6] text-[#8A977E]'
              }`}
            >
              BEAR
            </span>
            <span
              className={`px-1.5 py-0.5 rounded-[2px] border border-[#263D12]/30 ${
                hud.tamedTypes.includes('butterfly') ? 'bg-[#FFF3D1] text-[#8A5200]' : 'bg-[#EFF2E6] text-[#8A977E]'
              }`}
            >
              PIP
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((prev) => !prev)}
          className="pixel-btn bg-[#FFFFFF] text-[#628B2A] font-pixel text-[10.5px] px-2.5 py-1.5 cursor-pointer"
        >
          {soundOn ? 'SFX: ON' : 'SFX: OFF'}
        </button>
      </div>

      {/* Canvas Stage */}
      <div ref={stageRef} className="relative flex-1 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-full block touch-none pixel-canvas"
          onPointerDown={(e) => {
            if (modalOpenRef.current || gameRef.current.victoryDance || !canvasRef.current) return;
            const rect = canvasRef.current.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const g = gameRef.current;
            g.hero.targetX = Math.max(40, Math.min(g.w - 40, px));
            g.hero.targetY = Math.max(178, Math.min(g.h - 86, py));
            spawnBurst(px, py, '#8FB547', 6);
          }}
        />

        {/* Top Quest Banner (Silkscreen pixel sign) */}
        {!victoryOpen && (
          <div className="pixel-panel absolute top-3.5 left-1/2 -translate-x-1/2 bg-[#FAFDF2]/95 px-4 py-1.5 font-pixel text-[9.5px] sm:text-[10.5px] text-[#263D12] pointer-events-none text-center max-w-[94%] leading-snug">
            {victoryDancing
              ? 'VICTORY DANCE — LV.4 GOLDEN SWORD UNLOCKED!'
              : isBoss
                ? '⚔️ FINAL BOSS! Dodge Dragon fire, grab glowing Hearts to heal, and walk or Dash-Slash into the Dragon to strike!'
                : `Walk or Dash-Slash into the glowing ${activeQ.targetName} to start Round ${hud.roundIdx + 1}!`}
          </div>
        )}

        {/* Comic Pixel Upgrade Popup Banner */}
        {upgradeBanner && !victoryDancing && (
          <div className="pixel-panel absolute top-[54px] left-1/2 -translate-x-1/2 bg-[#FFA900] text-[#263D12] px-5 py-2 font-pixel text-[12px] sm:text-[13px] animate-bubble-pop pointer-events-none z-10 whitespace-nowrap">
            {upgradeBanner}
          </div>
        )}

        {/* Chunky Segmented Minecraft-Style Boss HP Bar (Rounds 5–6) */}
        {isBoss && !victoryDancing && !victoryOpen && !upgradeBanner && (
          <div className="pixel-panel absolute top-[72px] sm:top-[56px] left-1/2 -translate-x-1/2 w-[min(420px,90%)] bg-[#FAFDF2]/96 px-3.5 py-2">
            <div className="flex justify-between font-pixel text-[10.5px] sm:text-[11px] text-[#D84F2A] mb-1.5">
              <span>EXPIRY STORM DRAGON</span>
              <span>{hud.bossHp}% HP</span>
            </div>
            <div className="grid grid-cols-10 gap-1 bg-[#263D12] p-1">
              {Array.from({ length: 10 }, (_, seg) => {
                const filled = hud.bossHp >= (seg + 1) * 10;
                return (
                  <div
                    key={seg}
                    className={`h-[12px] transition-colors duration-300 ${
                      filled
                        ? seg < 5
                          ? 'bg-[#D84F2A] shadow-[inset_0_2px_0_#F0805E]'
                          : 'bg-[#FFA900] shadow-[inset_0_2px_0_#FFE066]'
                        : 'bg-[#FCEAE4]/35'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Stepped Bevel Pixel D-Pad & Action Buttons */}
        {!victoryDancing && !victoryOpen && !gameOverOpen && (
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
            <div className="pointer-events-auto grid grid-cols-3 grid-rows-2 gap-1.5" aria-label="Movement Controls">
              <div />
              <button
                type="button"
                aria-label="Move up"
                onPointerDown={() => holdDir('up', true)}
                onPointerUp={() => holdDir('up', false)}
                onPointerLeave={() => holdDir('up', false)}
                className="pixel-btn w-11 h-11 bg-[#FAFDF2] text-[#263D12] font-pixel text-[15px] cursor-pointer grid place-items-center"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                aria-label="Move left"
                onPointerDown={() => holdDir('left', true)}
                onPointerUp={() => holdDir('left', false)}
                onPointerLeave={() => holdDir('left', false)}
                className="pixel-btn w-11 h-11 bg-[#FAFDF2] text-[#263D12] font-pixel text-[15px] cursor-pointer grid place-items-center"
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="Move down"
                onPointerDown={() => holdDir('down', true)}
                onPointerUp={() => holdDir('down', false)}
                onPointerLeave={() => holdDir('down', false)}
                className="pixel-btn w-11 h-11 bg-[#FAFDF2] text-[#263D12] font-pixel text-[15px] cursor-pointer grid place-items-center"
              >
                ▼
              </button>
              <button
                type="button"
                aria-label="Move right"
                onPointerDown={() => holdDir('right', true)}
                onPointerUp={() => holdDir('right', false)}
                onPointerLeave={() => holdDir('right', false)}
                className="pixel-btn w-11 h-11 bg-[#FAFDF2] text-[#263D12] font-pixel text-[15px] cursor-pointer grid place-items-center"
              >
                ▶
              </button>
            </div>

            <div className="pointer-events-auto flex justify-end">
              <button
                type="button"
                onClick={triggerDash}
                className="pixel-btn bg-[#FFA900] text-[#263D12] font-pixel text-[11.5px] px-4 py-3 cursor-pointer"
              >
                DASH-SLASH
              </button>
            </div>
          </div>
        )}

        {/* Quiz Modal (Clean Plus Jakarta Sans readability with subtle blocky green border!) */}
        {quizOpen && activeQ && (
          <div className="absolute inset-0 bg-[#263D12]/40 flex items-center justify-center p-4 z-20">
            <div className="pixel-quiz-card bg-[#FFFFFF] max-w-[580px] w-full max-h-[90vh] overflow-y-auto p-6 animate-panel-in">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="inline-block bg-[#EFF8D2] border border-[#628B2A]/40 text-[#628B2A] font-pixel text-[10px] px-2.5 py-1 uppercase tracking-wide">
                  {activeQ.stage} • Reward: {activeQ.swordReward}
                </span>
                <span className="inline-flex items-center gap-0.5" aria-label={`${hud.hearts} hearts left`}>
                  {[0, 1, 2].map((i) => (
                    <HeartIcon key={i} filled={i < hud.hearts} />
                  ))}
                </span>
              </div>
              <p className="font-ui text-[18.5px] font-bold text-[#263D12] mb-4 leading-snug">
                {activeQ.question}
              </p>

              <div className="flex flex-col gap-2.5">
                {activeQ.options.map((opt, idx) => {
                  const isSolved = solvedChoice === idx;
                  const isWrong = wrongChoices.includes(idx);
                  const disabled = solvedChoice !== null || isWrong || hud.hearts === 0;
                  let style =
                    'border-[#628B2A]/22 bg-[#FAFDF2] text-[#263D12] hover:border-[#628B2A] hover:bg-[#EFF8D2]';
                  if (isSolved) {
                    style = 'bg-[#E6F3C6] border-[#628B2A] text-[#628B2A] font-bold';
                  } else if (isWrong) {
                    style = 'bg-[#FCEAE4] border-[#D84F2A] text-[#D84F2A]';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleAnswer(idx)}
                      className={`text-left border-[1.5px] rounded-[12px] px-4 py-3 text-[14.5px] font-semibold transition-all ${
                        disabled ? 'cursor-default' : 'cursor-pointer hover:translate-x-0.5'
                      } ${style}`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`mt-3.5 px-4 py-3 rounded-[12px] border-[1.5px] text-[13.5px] leading-relaxed ${
                    feedback.kind === 'ok'
                      ? 'bg-[#E6F3C6] border-[#8FB547] text-[#263D12]'
                      : 'bg-[#FCEAE4] border-[#D84F2A] text-[#7C2B14]'
                  }`}
                >
                  <strong>
                    {feedback.kind === 'ok' ? '✔ Direct Hit!' : '−1 Heart — check the math:'}
                  </strong>{' '}
                  {feedback.text}
                </div>
              )}

              {solvedChoice !== null && (
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvanceRound}
                    className="border-0 bg-[#FFA900] text-[#263D12] font-ui font-extrabold text-[15px] px-5 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_22px_rgba(255,169,0,0.35)] hover:-translate-y-0.5 transition-all"
                  >
                    {activeQ.isBoss
                      ? activeQ.bossPhase === 1
                        ? 'Unleash Sword Strike (−50% Boss HP)!'
                        : 'Land Final Blow & Start Victory Dance!'
                      : activeQ.ally
                        ? `Tame ${activeQ.targetName} & Upgrade Sword!`
                        : 'Claim Wooden Blade & Continue'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Game Over Modal (3 Wrong Answers) */}
        {gameOverOpen && (
          <div className="absolute inset-0 bg-[#263D12]/42 flex items-center justify-center p-4 z-20">
            <div className="bg-[#FFFFFF] border-2 border-[#D84F2A] rounded-[24px] max-w-[500px] w-full p-7 text-center shadow-[0_24px_48px_rgba(38,61,18,0.22)] animate-panel-in">
              <div className="inline-flex items-center justify-center gap-1.5 mb-3">
                <HeartIcon filled={false} />
                <HeartIcon filled={false} />
                <HeartIcon filled={false} />
              </div>
              <span className="block w-fit mx-auto bg-[#FCEAE4] text-[#D84F2A] border border-[#D84F2A] font-mono-num font-bold text-[11px] px-3 py-1 rounded-full uppercase tracking-[0.1em] mb-2">
                0 / 3 Hearts Remaining
              </span>
              <h2 className="font-editorial text-[30px] font-bold text-[#D84F2A] mb-2">
                OUT OF HEARTS —{' '}
                <em className="italic text-[#263D12]">EXPIRY WIPEOUT!</em>
              </h2>
              <p className="text-[#536A39] text-[15px] mb-6 leading-relaxed">
                Don&apos;t sweat it — just like a capped Net Debit spread, your comeback is always
                one restart away! You reached Stage {Math.min(hud.roundIdx + 1, 6)}/6 with $
                {hud.wallet}.
              </p>
              <div className="flex flex-wrap gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={restartQuest}
                  className="border-0 bg-[#FFA900] text-[#263D12] font-ui font-extrabold text-[15px] px-6 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_22px_rgba(255,169,0,0.35)]"
                >
                  Restart from Round 1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopBgm();
                    onClose();
                  }}
                  className="border-0 bg-[#628B2A] text-[#EFF8D2] font-ui font-extrabold text-[15px] px-5 py-3 rounded-[14px] cursor-pointer"
                >
                  ← Study Lessons
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Semi-Transparent Victory Summary Card over Live Looping Victory Dance! */}
        {victoryOpen && (
          <div className="absolute inset-0 bg-[#263D12]/16 flex items-center justify-center p-4 z-20">
            <div className="bg-[#FFFFFF]/92 border-2 border-[#628B2A] rounded-[24px] max-w-[560px] w-full max-h-[90vh] overflow-y-auto p-7 text-center shadow-[0_24px_48px_rgba(38,61,18,0.2)] animate-panel-in">
              <span className="inline-block bg-[#FFA900] text-[#263D12] font-mono-num font-bold text-[11px] px-3 py-1 rounded-full uppercase tracking-[0.12em] mb-2.5">
                OPTIONS EXPLORER CERTIFIED
              </span>
              <h2 className="font-editorial text-[32px] font-bold text-[#628B2A] mb-2">
                Expiry Storm Dragon <em className="italic text-[#263D12]">Defeated!</em>
              </h2>
              <p className="text-[#536A39] text-[15px] mb-5 leading-relaxed">
                Look at Bully, Berry &amp; Pip dancing behind you! You mastered the fixed Netflix
                (NFLX) spreads, forged the Lv.4 Golden Blade, and unlocked Full Golden Knight Armor.
              </p>

              <div className="grid grid-cols-2 gap-3 text-left mb-5">
                <div className="bg-[#FAFDF2]/90 border border-[#628B2A]/20 rounded-[12px] p-3.5">
                  <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase">
                    First-Try Accuracy
                  </div>
                  <div className="font-mono-num text-[22px] font-bold text-[#263D12] mt-0.5">
                    {hud.firstTryCorrect} / 6
                  </div>
                </div>
                <div className="bg-[#FAFDF2]/90 border border-[#628B2A]/20 rounded-[12px] p-3.5">
                  <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase">
                    Virtual Wallet
                  </div>
                  <div className="font-mono-num text-[22px] font-bold text-[#628B2A] mt-0.5">
                    ${hud.wallet}
                  </div>
                </div>
                <div className="bg-[#FAFDF2]/90 border border-[#628B2A]/20 rounded-[12px] p-3.5">
                  <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase">
                    Hearts Left
                  </div>
                  <div className="inline-flex items-center gap-0.5 mt-1">
                    {[0, 1, 2].map((i) => (
                      <HeartIcon key={i} filled={i < hud.hearts} />
                    ))}
                  </div>
                </div>
                <div className="bg-[#FAFDF2]/90 border border-[#628B2A]/20 rounded-[12px] p-3.5">
                  <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase">
                    Final Weapon
                  </div>
                  <div className="font-editorial text-[17px] font-bold text-[#8A5200] mt-0.5">
                    Lv.4 Golden Blade
                  </div>
                </div>
                <div className="col-span-2 bg-[#FFF3D1] border border-[#FFA900] rounded-[12px] p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono-num font-bold text-[#8A5200] uppercase">
                      Final Armor Unlocked
                    </div>
                    <div className="font-editorial text-[18px] font-bold text-[#263D12]">
                      Full Golden Knight Armor
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-[#FFFFFF] border border-[#FFA900] rounded-full px-3 py-1 font-mono-num text-[11px] font-bold text-[#8A5200] shrink-0">
                    🛡️ Lv.4
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowVictoryReview((prev) => !prev)}
                aria-expanded={showVictoryReview}
                className="w-full mb-4 border-[1.5px] border-[#628B2A]/35 bg-[#EFF8D2] text-[#263D12] font-ui font-bold text-[13.5px] px-4 py-2.5 rounded-[12px] cursor-pointer hover:border-[#628B2A] transition-colors"
              >
                {showVictoryReview
                  ? 'Hide 6 Q&A Explanations ▲'
                  : 'Review All 6 Q&A Explanations ▼'}
              </button>

              {showVictoryReview && (
                <div className="mb-4 text-left space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {QUEST_QUESTIONS.map((q, i) => (
                    <div
                      key={q.question}
                      className="bg-[#FAFDF2] border border-[#628B2A]/18 rounded-[12px] p-3.5"
                    >
                      <div className="text-[10.5px] font-mono-num font-bold uppercase tracking-[0.08em] text-[#8FB547]">
                        Q{i + 1} • {q.stage}
                      </div>
                      <div className="font-bold text-[#263D12] text-[13.5px] my-1">
                        {q.question}
                      </div>
                      <div className="text-[12.5px] text-[#628B2A] font-bold mb-1">
                        ✔ Correct Answer: {q.options[q.answerIdx]}
                      </div>
                      <div className="text-[12px] text-[#536A39] leading-snug">{q.explanation}</div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[12.5px] text-[#536A39] mb-4">{MANDATORY_DISCLAIMER}</p>

              <div className="flex flex-wrap gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={restartQuest}
                  className="border-0 bg-[#FFA900] text-[#263D12] font-ui font-extrabold text-[15px] px-5 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_22px_rgba(255,169,0,0.35)]"
                >
                  Play Quest Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopBgm();
                    onClose();
                  }}
                  className="border-0 bg-[#628B2A] text-[#EFF8D2] font-ui font-extrabold text-[15px] px-5 py-3 rounded-[14px] cursor-pointer"
                >
                  ← Back to Mini Course
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
