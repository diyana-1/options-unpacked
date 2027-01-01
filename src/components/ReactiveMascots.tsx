import React from 'react';
import { AllyId, UnitMode } from '../data/optionsData';
import { formatCurrency } from '../utils/optionsMath';

export type MascotMood = 'max-profit' | 'profit' | 'breakeven' | 'loss';

export function deriveStrategyMood(
  profitPerShare: number,
  maxProfitPerShare: number
): MascotMood {
  if (Math.abs(profitPerShare) < 0.005) return 'breakeven';
  if (profitPerShare >= maxProfitPerShare - 0.005) return 'max-profit';
  if (profitPerShare > 0) return 'profit';
  return 'loss';
}

/* ====== RICH PROPS (PROFIT & MAX PROFIT) ====== */
const GoldCrown: React.FC<{ cx?: number; topY?: number; scale?: number }> = ({
  cx = 60,
  topY = 20,
  scale = 1,
}) => (
  <g transform={`translate(${cx}, ${topY}) scale(${scale})`}>
    <path
      d="M -15 8 L -17 -6 L -7 2 L 0 -10 L 7 2 L 17 -6 L 15 8 Z"
      fill="#FFA900"
      stroke="#263D12"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <rect x="-15" y="6" width="30" height="5" rx="2" fill="#FFF3D1" stroke="#263D12" strokeWidth="1.8" />
    <circle cx="-16.5" cy="-6" r="2.2" fill="#FFF3D1" stroke="#263D12" strokeWidth="1.2" />
    <circle cx="0" cy="-10.5" r="2.5" fill="#6EC1F0" stroke="#263D12" strokeWidth="1.2" />
    <circle cx="16.5" cy="-6" r="2.2" fill="#FFF3D1" stroke="#263D12" strokeWidth="1.2" />
  </g>
);

const AmberSunglasses: React.FC<{ cx?: number; cy?: number; span?: number }> = ({
  cx = 60,
  cy = 52,
  span = 14,
}) => (
  <g>
    <path
      d={`M ${cx - 4} ${cy - 1} Q ${cx} ${cy - 4} ${cx + 4} ${cy - 1}`}
      fill="none"
      stroke="#FFA900"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect
      x={cx - span - 9}
      y={cy - 7}
      width="18"
      height="13"
      rx="5"
      fill="#263D12"
      stroke="#FFA900"
      strokeWidth="2.6"
    />
    <line
      x1={cx - span - 5}
      y1={cy + 3}
      x2={cx - span + 2}
      y2={cy - 4}
      stroke="#EFF8D2"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.82"
    />
    <rect
      x={cx + span - 9}
      y={cy - 7}
      width="18"
      height="13"
      rx="5"
      fill="#263D12"
      stroke="#FFA900"
      strokeWidth="2.6"
    />
    <line
      x1={cx + span - 5}
      y1={cy + 3}
      x2={cx + span + 2}
      y2={cy - 4}
      stroke="#EFF8D2"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.82"
    />
  </g>
);

const CashFan: React.FC<{ x?: number; y?: number }> = ({ x = 22, y = 80 }) => (
  <g transform={`translate(${x}, ${y}) rotate(-18)`} className="animate-coin-float">
    {/* Three fanned green dollar bills */}
    <g transform="rotate(-18)">
      <rect x="-12" y="-16" width="16" height="26" rx="2.5" fill="#8FB547" stroke="#263D12" strokeWidth="1.6" />
      <circle cx="-4" cy="-3" r="3.2" fill="#EFF8D2" />
    </g>
    <g transform="rotate(0)">
      <rect x="-8" y="-18" width="16" height="28" rx="2.5" fill="#628B2A" stroke="#263D12" strokeWidth="1.6" />
      <circle cx="0" cy="-4" r="3.5" fill="#EFF8D2" />
    </g>
    <g transform="rotate(18)">
      <rect x="-4" y="-16" width="16" height="26" rx="2.5" fill="#8FB547" stroke="#263D12" strokeWidth="1.6" />
      <circle cx="4" cy="-3" r="3.2" fill="#EFF8D2" />
      <text x="4" y="-0.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#263D12" fontFamily="JetBrains Mono, monospace">$</text>
    </g>
  </g>
);

const FloatingCoin: React.FC<{ x: number; y: number; delay?: boolean; r?: number }> = ({
  x,
  y,
  delay = false,
  r = 7,
}) => (
  <g transform={`translate(${x}, ${y})`} className={delay ? 'animate-coin-float-delay' : 'animate-coin-float'}>
    <circle cx="0" cy="0" r={r} fill="#FFA900" stroke="#8A5200" strokeWidth="1.8" />
    <circle cx="0" cy="0" r={r * 0.68} fill="#FFF3D1" />
    <text x="0" y="3" textAnchor="middle" fontSize={r * 1.15} fontWeight="800" fill="#8A5200" fontFamily="JetBrains Mono, monospace">
      $
    </text>
  </g>
);

const StarSparkle: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  delay?: boolean;
}> = ({ x, y, size = 7, color = '#FFA900', delay = false }) => (
  <g className={delay ? 'animate-sparkle-delay' : 'animate-sparkle'}>
    <path
      d={`M ${x} ${y - size} L ${x + size * 0.28} ${y - size * 0.28} L ${x + size} ${y} L ${x + size * 0.28} ${y + size * 0.28} L ${x} ${y + size} L ${x - size * 0.28} ${y + size * 0.28} L ${x - size} ${y} L ${x - size * 0.28} ${y - size * 0.28} Z`}
      fill={color}
      stroke="#FFFFFF"
      strokeWidth="0.8"
    />
  </g>
);

/* ====== POOR / BROKE PROPS (LOSS — FUNNY & CUTE + MAX LOSS SHIELD) ====== */
const PatchedHat: React.FC<{ cx?: number; topY?: number; scale?: number }> = ({
  cx = 60,
  topY = 23,
  scale = 1,
}) => (
  <g transform={`translate(${cx}, ${topY}) rotate(-10) scale(${scale})`}>
    <ellipse cx="0" cy="9" rx="19" ry="4" fill="#A16A3D" stroke="#263D12" strokeWidth="1.9" />
    <path
      d="M -12 8 L -9 -7 Q 0 -11 9 -7 L 12 8 Z"
      fill="#B88454"
      stroke="#263D12"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Cute stitched patch */}
    <rect x="-1" y="-5" width="9" height="7" rx="1.5" fill="#EFF8D2" stroke="#263D12" strokeWidth="1.3" />
    <line x1="1" y1="-6" x2="1" y2="-3" stroke="#263D12" strokeWidth="1" />
    <line x1="6" y1="-6" x2="6" y2="-3" stroke="#263D12" strokeWidth="1" />
    <line x1="-10" y1="4" x2="10" y2="4" stroke="#628B2A" strokeWidth="2.4" />
  </g>
);

const SweatDrop: React.FC<{ x?: number; y?: number }> = ({ x = 89, y = 41 }) => (
  <g transform={`translate(${x}, ${y})`} className="animate-sweat-drip">
    <path
      d="M 0 -7 C 4 -1 6 3 0 8 C -6 3 -4 -1 0 -7 Z"
      fill="#6EC1F0"
      stroke="#263D12"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <ellipse cx="-1.5" cy="1.5" rx="1.1" ry="2.2" fill="#FFFFFF" opacity="0.85" />
  </g>
);

const EmptyPockets: React.FC = () => (
  <g>
    {/* Left turned-out empty pocket */}
    <path
      d="M 35 88 C 22 86 19 96 25 101 C 31 102 36 96 36 92 Z"
      fill="#FFFFFF"
      stroke="#263D12"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Right turned-out empty pocket */}
    <path
      d="M 85 88 C 98 86 101 96 95 101 C 89 102 84 96 84 92 Z"
      fill="#FFFFFF"
      stroke="#263D12"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </g>
);

const EmptyWalletMoth: React.FC<{ x?: number; y?: number }> = ({ x = 22, y = 78 }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Open empty wallet */}
    <path
      d="M -13 -4 L 0 -10 L 13 -4 L 11 9 L -11 9 Z"
      fill="#8E5B32"
      stroke="#263D12"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M -9 -3 L 0 -7 L 9 -3 L 7 4 L -7 4 Z" fill="#E8C99B" />
    {/* Floating moth escaping the empty wallet */}
    <g transform="translate(2, -13)" className="animate-moth-float">
      <ellipse cx="-4.5" cy="0" rx="4.2" ry="2.8" transform="rotate(-18 -4.5 0)" fill="#FAFDF2" stroke="#536A39" strokeWidth="1.1" />
      <ellipse cx="4.5" cy="0" rx="4.2" ry="2.8" transform="rotate(18 4.5 0)" fill="#FAFDF2" stroke="#536A39" strokeWidth="1.1" />
      <ellipse cx="0" cy="0" rx="1.6" ry="3.2" fill="#536A39" />
    </g>
  </g>
);

const MaxLossShield: React.FC<{ x?: number; y?: number }> = ({ x = 92, y = 78 }) => (
  <g transform={`translate(${x}, ${y})`} className="animate-shield-glow">
    <path
      d="M 0 -17 L 15 -11 L 13 6 C 11 13 6 18 0 21 C -6 18 -11 13 -13 6 L -15 -11 Z"
      fill="#D84F2A"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 0 -12 L 10 -8 L 8.5 5 C 7 10 4 13.5 0 15.8 C -4 13.5 -7 10 -8.5 5 L -10 -8 Z"
      fill="#FCEAE4"
    />
    <path
      d="M -4.5 1 L -1 4.5 L 5 -3.5"
      fill="none"
      stroke="#D84F2A"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="-6" y1="9" x2="6" y2="9" stroke="#D84F2A" strokeWidth="2" strokeLinecap="round" />
  </g>
);

const GoldenTicket: React.FC<{ x?: number; y?: number }> = ({ x = 89, y = 82 }) => (
  <g transform={`translate(${x}, ${y}) rotate(-14)`} className="animate-sparkle">
    <rect x="-16" y="-10" width="32" height="20" rx="4" fill="#FFA900" stroke="#263D12" strokeWidth="2" />
    <rect x="-12" y="-6" width="24" height="12" rx="2" fill="#FFF3D1" stroke="#8A5200" strokeWidth="1" strokeDasharray="2.5 2" />
    <text x="0" y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#8A5200" fontFamily="JetBrains Mono, monospace">
      ITM
    </text>
  </g>
);

const MoodParticles: React.FC<{ mood: MascotMood }> = ({ mood }) => {
  if (mood === 'max-profit') {
    return (
      <g>
        <StarSparkle x={15} y={24} size={8} color="#FFA900" />
        <StarSparkle x={105} y={22} size={9} color="#FFA900" delay />
        <StarSparkle x={103} y={54} size={6} color="#6EC1F0" />
        <StarSparkle x={16} y={55} size={6} color="#8FB547" delay />
        {/* Extra confetti bars on max profit (NO pink!) */}
        <rect x="24" y="10" width="6" height="3.5" rx="1" transform="rotate(22 24 10)" fill="#D84F2A" />
        <rect x="92" y="11" width="6" height="3.5" rx="1" transform="rotate(-18 92 11)" fill="#6EC1F0" />
        <rect x="44" y="6" width="6" height="3.5" rx="1" transform="rotate(14 44 6)" fill="#8FB547" />
        <FloatingCoin x={100} y={76} r={7.5} />
        <FloatingCoin x={20} y={40} delay r={6} />
      </g>
    );
  }
  if (mood === 'profit') {
    return (
      <g>
        <StarSparkle x={18} y={26} size={6.5} color="#8FB547" />
        <StarSparkle x={102} y={26} size={7} color="#FFA900" delay />
        <FloatingCoin x={99} y={78} r={6.5} />
      </g>
    );
  }
  // NORMAL (break-even): clean, chill, zero clutter!
  return null;
};

/* 1. Finley the Options Fox (Lesson 1 Sneaker Drop Lab) */
export const FinleyFoxMascot: React.FC<{ mood: MascotMood; className?: string }> = ({
  mood,
  className = 'w-28 h-28',
}) => {
  const anim =
    mood === 'max-profit'
      ? 'animate-mascot-party'
      : mood === 'profit'
        ? 'animate-mascot-happy'
        : mood === 'breakeven'
          ? 'animate-mascot-balance'
          : 'animate-mascot-calm';

  const isRich = mood === 'profit' || mood === 'max-profit';

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={`Finley the Options Fox looking ${mood}`}>
      <ellipse cx="60" cy="110" rx="31" ry="6" fill="#263D12" opacity="0.12" />
      <MoodParticles mood={mood} />
      <g className={anim}>
        {/* Bushy tail */}
        <path
          d="M 38 92 C 16 90 12 68 26 56 C 28 70 36 77 45 81 Z"
          fill="#C97432"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M 26 56 C 18 61 17 69 21 75 C 25 71 29 66 30 62 Z" fill="#FFF3D1" />

        {mood === 'loss' && <EmptyPockets />}

        <rect x="40" y="75" width="40" height="30" rx="14" fill="#628B2A" stroke="#263D12" strokeWidth="2.4" />
        <path d="M 41 78 Q 60 89 79 78 L 76 87 Q 60 95 44 87 Z" fill="#FFA900" stroke="#263D12" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 48 85 L 43 99 L 52 98 L 54 86 Z" fill="#FFA900" stroke="#263D12" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Ears */}
        <path d="M 34 45 L 28 18 L 52 32 Z" fill="#C97432" stroke="#263D12" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M 36 41 L 33 25 L 46 33 Z" fill="#FFF3D1" />
        <path d="M 86 45 L 92 18 L 68 32 Z" fill="#C97432" stroke="#263D12" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M 84 41 L 87 25 L 74 33 Z" fill="#FFF3D1" />

        {/* Head */}
        <path
          d="M 28 56 C 28 36 42 29 60 29 C 78 29 92 36 92 56 C 92 70 76 81 60 82 C 44 81 28 70 28 56 Z"
          fill="#D98236"
          stroke="#263D12"
          strokeWidth="2.4"
        />
        <path
          d="M 31 58 C 38 55 49 60 60 68 C 71 60 82 55 89 58 C 86 71 73 80 60 81 C 47 80 34 71 31 58 Z"
          fill="#FFFDF2"
        />

        {isRich && <GoldCrown cx={60} topY={21} scale={0.95} />}
        {mood === 'loss' && <PatchedHat cx={58} topY={21} scale={0.95} />}

        {isRich ? (
          <AmberSunglasses cx={60} cy={53} span={14} />
        ) : (
          <g>
            <ellipse cx="45" cy="53" rx="4" ry="4.6" fill="#263D12" />
            <ellipse cx="75" cy="53" rx="4" ry="4.6" fill="#263D12" />
            <circle cx="46.4" cy="51.4" r="1.4" fill="#FFFFFF" />
            <circle cx="76.4" cy="51.4" r="1.4" fill="#FFFFFF" />
            {mood === 'loss' && (
              <>
                <path d="M 39 45 Q 45 42 50 45" fill="none" stroke="#263D12" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M 70 45 Q 75 42 81 45" fill="none" stroke="#263D12" strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        <ellipse cx="60" cy="64" rx="5.2" ry="3.8" fill="#263D12" />
        {isRich ? (
          <path d="M 52 70 Q 60 77 68 70" fill="none" stroke="#263D12" strokeWidth="2.3" strokeLinecap="round" />
        ) : mood === 'breakeven' ? (
          <line x1="54" y1="71" x2="66" y2="71" stroke="#263D12" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M 54 72 Q 60 69 66 72" fill="none" stroke="#263D12" strokeWidth="2.1" strokeLinecap="round" />
        )}

        {isRich && <GoldenTicket x={89} y={84} />}
        {mood === 'loss' && (
          <>
            <SweatDrop x={88} y={40} />
            <EmptyWalletMoth x={22} y={76} />
            <MaxLossShield x={91} y={81} />
          </>
        )}
      </g>
    </svg>
  );
};

/* 2. Bully the Bull (Lesson 2 Bull Call Spread) */
export const BullyMascot: React.FC<{ mood: MascotMood; className?: string }> = ({
  mood,
  className = 'w-28 h-28',
}) => {
  const anim =
    mood === 'max-profit'
      ? 'animate-mascot-party'
      : mood === 'profit'
        ? 'animate-mascot-happy'
        : mood === 'breakeven'
          ? 'animate-mascot-balance'
          : 'animate-mascot-calm';

  const isRich = mood === 'profit' || mood === 'max-profit';

  return (
    <svg viewBox="-10 -10 140 134" className={className} role="img" aria-label={`Bully the Bull looking ${mood}`}>
      <ellipse cx="60" cy="110" rx="34" ry="6" fill="#263D12" opacity="0.12" />
      <MoodParticles mood={mood} />
      <g className={anim}>
        {/* Horns */}
        <path
          d="M 33 41 C 16 32 16 14 29 12 C 27 22 33 29 44 33 Z"
          fill="#FFF3D1"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 87 41 C 104 32 104 14 91 12 C 93 22 87 29 76 33 Z"
          fill="#FFF3D1"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Ears */}
        <ellipse cx="26" cy="48" rx="9" ry="5.5" transform="rotate(-18 26 48)" fill="#628B2A" stroke="#263D12" strokeWidth="2.2" />
        <ellipse cx="94" cy="48" rx="9" ry="5.5" transform="rotate(18 94 48)" fill="#628B2A" stroke="#263D12" strokeWidth="2.2" />

        {mood === 'loss' && <EmptyPockets />}

        {/* Body */}
        <rect x="34" y="76" width="52" height="30" rx="15" fill="#759D34" stroke="#263D12" strokeWidth="2.4" />
        <path d="M 36 78 L 60 94 L 84 78 Z" fill="#EFF8D2" stroke="#263D12" strokeWidth="2" strokeLinejoin="round" />

        {/* Fancy Bow Tie when Rich! */}
        {isRich && (
          <g transform="translate(60, 84)">
            <path d="M 0 0 L -11 -5 L -11 5 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 0 0 L 11 -5 L 11 5 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="3.2" fill="#FFA900" stroke="#263D12" strokeWidth="1.4" />
          </g>
        )}

        {/* Head */}
        <rect x="30" y="32" width="60" height="52" rx="24" fill="#628B2A" stroke="#263D12" strokeWidth="2.4" />
        <path d="M 52 33 Q 60 22 68 33 Q 64 31 60 35 Q 56 31 52 33 Z" fill="#8FB547" stroke="#263D12" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Snout + golden ring */}
        <ellipse cx="60" cy="69" rx="20" ry="13" fill="#FFF3D1" stroke="#263D12" strokeWidth="2.2" />
        <circle cx="52" cy="68" r="2.5" fill="#263D12" />
        <circle cx="68" cy="68" r="2.5" fill="#263D12" />
        <path d="M 53 73 A 7.5 7.5 0 1 0 67 73" fill="none" stroke="#FFA900" strokeWidth="3.2" strokeLinecap="round" />

        {/* Crown when Rich / Patched Hat when Poor */}
        {isRich && <GoldCrown cx={60} topY={22} />}
        {mood === 'loss' && <PatchedHat cx={58} topY={22} />}

        {/* Eyes / Sunglasses */}
        {isRich ? (
          <AmberSunglasses cx={60} cy={50} span={14} />
        ) : (
          <g>
            <ellipse cx="45" cy="50" rx="4.2" ry="4.6" fill="#FFFFFF" stroke="#263D12" strokeWidth="1.5" />
            <ellipse cx="75" cy="50" rx="4.2" ry="4.6" fill="#FFFFFF" stroke="#263D12" strokeWidth="1.5" />
            <circle cx="45" cy="50.5" r="2.3" fill="#263D12" />
            <circle cx="75" cy="50.5" r="2.3" fill="#263D12" />
            {mood === 'loss' && (
              <>
                <path d="M 39 42 Q 45 45 51 43" fill="none" stroke="#EFF8D2" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 69 43 Q 75 45 81 42" fill="none" stroke="#EFF8D2" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {/* Props */}
        {isRich && <CashFan x={22} y={84} />}
        {mood === 'loss' && (
          <>
            <SweatDrop x={90} y={42} />
            <EmptyWalletMoth x={22} y={76} />
            <MaxLossShield x={92} y={81} />
          </>
        )}
      </g>
    </svg>
  );
};

/* 3. Berry the Bear (Lesson 3 Bear Put Spread) */
export const BerryMascot: React.FC<{ mood: MascotMood; className?: string }> = ({
  mood,
  className = 'w-28 h-28',
}) => {
  const anim =
    mood === 'max-profit'
      ? 'animate-mascot-party'
      : mood === 'profit'
        ? 'animate-mascot-happy'
        : mood === 'breakeven'
          ? 'animate-mascot-balance'
          : 'animate-mascot-calm';

  const isRich = mood === 'profit' || mood === 'max-profit';

  return (
    <svg viewBox="-10 -10 140 134" className={className} role="img" aria-label={`Berry the Bear looking ${mood}`}>
      <ellipse cx="60" cy="110" rx="33" ry="6" fill="#263D12" opacity="0.12" />
      <MoodParticles mood={mood} />
      <g className={anim}>
        <circle cx="32" cy="34" r="12" fill="#8E5B32" stroke="#263D12" strokeWidth="2.4" />
        <circle cx="32" cy="34" r="6" fill="#E8C99B" />
        <circle cx="88" cy="34" r="12" fill="#8E5B32" stroke="#263D12" strokeWidth="2.4" />
        <circle cx="88" cy="34" r="6" fill="#E8C99B" />

        {mood === 'loss' && <EmptyPockets />}

        <rect x="35" y="75" width="50" height="31" rx="16" fill="#8E5B32" stroke="#263D12" strokeWidth="2.4" />
        <ellipse cx="60" cy="94" rx="15" ry="9" fill="#E8C99B" />
        <path d="M 35 76 Q 60 88 85 76 L 82 85 Q 60 94 38 85 Z" fill="#EFF8D2" stroke="#263D12" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 67 83 L 72 98 L 80 95 L 74 82 Z" fill="#8FB547" stroke="#263D12" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Fancy Bow Tie when Rich */}
        {isRich && (
          <g transform="translate(60, 84)">
            <path d="M 0 0 L -10 -4.5 L -10 4.5 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 0 0 L 10 -4.5 L 10 4.5 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="3" fill="#FFA900" stroke="#263D12" strokeWidth="1.4" />
          </g>
        )}

        <ellipse cx="60" cy="56" rx="32" ry="28" fill="#A16A3D" stroke="#263D12" strokeWidth="2.4" />
        <ellipse cx="60" cy="65" rx="14" ry="11" fill="#FFF3D1" stroke="#263D12" strokeWidth="1.6" />
        <ellipse cx="60" cy="61" rx="5.5" ry="4" fill="#263D12" />

        {isRich ? (
          <path d="M 52 67 Q 60 75 68 67" fill="none" stroke="#263D12" strokeWidth="2.3" strokeLinecap="round" />
        ) : mood === 'breakeven' ? (
          <line x1="54" y1="69" x2="66" y2="69" stroke="#263D12" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M 54 71 Q 60 67 66 71" fill="none" stroke="#263D12" strokeWidth="2.1" strokeLinecap="round" />
        )}

        {isRich && <GoldCrown cx={60} topY={22} />}
        {mood === 'loss' && <PatchedHat cx={58} topY={21} />}

        {isRich ? (
          <AmberSunglasses cx={60} cy={49} span={14} />
        ) : (
          <g>
            <circle cx="46" cy="49" r="4.1" fill="#263D12" />
            <circle cx="74" cy="49" r="4.1" fill="#263D12" />
            <circle cx="47.4" cy="47.6" r="1.4" fill="#FFFFFF" />
            <circle cx="75.4" cy="47.6" r="1.4" fill="#FFFFFF" />
            {mood === 'loss' && (
              <>
                <path d="M 40 42 Q 46 39 51 42" fill="none" stroke="#263D12" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M 69 42 Q 74 39 80 42" fill="none" stroke="#263D12" strokeWidth="1.9" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {isRich && <CashFan x={22} y={84} />}
        {mood === 'loss' && (
          <>
            <SweatDrop x={90} y={42} />
            <EmptyWalletMoth x={22} y={76} />
            <MaxLossShield x={92} y={81} />
          </>
        )}
      </g>
    </svg>
  );
};

/* 4. Pip the Butterfly (Lesson 4 Long Call Butterfly) */
export const PipMascot: React.FC<{ mood: MascotMood; className?: string }> = ({
  mood,
  className = 'w-28 h-28',
}) => {
  const anim =
    mood === 'max-profit'
      ? 'animate-mascot-party'
      : mood === 'profit'
        ? 'animate-mascot-happy'
        : mood === 'breakeven'
          ? 'animate-mascot-balance'
          : 'animate-mascot-calm';

  const isRich = mood === 'profit' || mood === 'max-profit';

  return (
    <svg viewBox="-10 -10 140 134" className={className} role="img" aria-label={`Pip the Butterfly looking ${mood}`}>
      <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="#263D12" opacity="0.1" />
      <MoodParticles mood={mood} />
      <g className={anim}>
        {/* Wings */}
        <path
          d="M 56 58 C 28 24 8 36 16 62 C 21 76 42 74 56 66 Z"
          fill="#FFA900"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 64 58 C 92 24 112 36 104 62 C 99 76 78 74 64 66 Z"
          fill="#FFA900"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="52" r="8" fill="#FFF3D1" opacity="0.92" />
        <circle cx="88" cy="52" r="8" fill="#FFF3D1" opacity="0.92" />

        <path
          d="M 56 68 C 30 70 20 88 32 98 C 44 106 55 90 58 76 Z"
          fill="#8FB547"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 64 68 C 90 70 100 88 88 98 C 76 106 65 90 62 76 Z"
          fill="#8FB547"
          stroke="#263D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="39" cy="86" r="4.5" fill="#EFF8D2" />
        <circle cx="81" cy="86" r="4.5" fill="#EFF8D2" />

        {/* Antennae */}
        <path d="M 55 36 Q 48 18 39 20" fill="none" stroke="#263D12" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="39" cy="20" r="3.5" fill="#FFA900" stroke="#263D12" strokeWidth="1.5" />
        <path d="M 65 36 Q 72 18 81 20" fill="none" stroke="#263D12" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="81" cy="20" r="3.5" fill="#FFA900" stroke="#263D12" strokeWidth="1.5" />

        {/* Body & head */}
        <ellipse cx="60" cy="72" rx="8.5" ry="20" fill="#628B2A" stroke="#263D12" strokeWidth="2.2" />
        <line x1="54" y1="68" x2="66" y2="68" stroke="#EFF8D2" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="54" y1="76" x2="66" y2="76" stroke="#EFF8D2" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="60" cy="46" r="14" fill="#628B2A" stroke="#263D12" strokeWidth="2.4" />

        {isRich && <GoldCrown cx={60} topY={25} scale={0.78} />}
        {mood === 'loss' && <PatchedHat cx={59} topY={25} scale={0.78} />}

        {isRich ? (
          <AmberSunglasses cx={60} cy={45} span={9} />
        ) : (
          <g>
            <circle cx="54" cy="45" r="2.8" fill="#FFFFFF" />
            <circle cx="66" cy="45" r="2.8" fill="#FFFFFF" />
            <circle cx="54.4" cy="45.2" r="1.4" fill="#263D12" />
            <circle cx="66.4" cy="45.2" r="1.4" fill="#263D12" />
          </g>
        )}

        {isRich ? (
          <path d="M 55 51 Q 60 56 65 51" fill="none" stroke="#FFF3D1" strokeWidth="2" strokeLinecap="round" />
        ) : mood === 'breakeven' ? (
          <line x1="56" y1="52" x2="64" y2="52" stroke="#FFF3D1" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M 56 54 Q 60 50.5 64 54" fill="none" stroke="#FFF3D1" strokeWidth="1.9" strokeLinecap="round" />
        )}

        {isRich && <CashFan x={22} y={84} />}
        {mood === 'loss' && (
          <>
            <SweatDrop x={88} y={38} />
            <EmptyWalletMoth x={22} y={76} />
            <MaxLossShield x={91} y={82} />
          </>
        )}
      </g>
    </svg>
  );
};

/* Live Reactive Mascot Card with Rich / Normal / Poor Speech Bubble */
interface StrategyMascotPanelProps {
  animal: AllyId;
  profitPerShare: number;
  maxProfitPerShare: number;
  maxLossPerShare: number;
  unit: UnitMode;
}

const MASCOT_NAMES: Record<AllyId, string> = {
  bull: 'Bully the Bull',
  bear: 'Berry the Bear',
  butterfly: 'Pip the Butterfly',
};

export const StrategyMascotPanel: React.FC<StrategyMascotPanelProps> = ({
  animal,
  profitPerShare,
  maxProfitPerShare,
  maxLossPerShare,
  unit,
}) => {
  const mood = deriveStrategyMood(profitPerShare, maxProfitPerShare);
  const name = MASCOT_NAMES[animal];

  const profitFmt = formatCurrency(profitPerShare, unit, true);
  const maxProfitFmt = formatCurrency(maxProfitPerShare, unit, true);
  const maxLossFmt = formatCurrency(maxLossPerShare, unit);

  const badgeText =
    mood === 'max-profit'
      ? 'MEGA RICH · Max Profit!'
      : mood === 'profit'
        ? 'Feeling Rich!'
        : mood === 'breakeven'
          ? 'Just Vibing · Normal'
          : 'Broke… But Shielded!';

  const bubbleCopy =
    mood === 'max-profit'
      ? `Jackpot royalty! Capped max profit of ${maxProfitFmt} locked in!`
      : mood === 'profit'
        ? `Cha-ching! Feeling rich — ahead by ${profitFmt}!`
        : mood === 'breakeven'
          ? 'Right in the middle — $0.00 break-even!'
          : `Empty wallet vibes… good thing my loss stops at ${maxLossFmt}!`;

  const containerStyle =
    mood === 'max-profit'
      ? 'bg-[#FFF3D1] border-[#FFA900]'
      : mood === 'profit'
        ? 'bg-[#E6F3C6] border-[#8FB547]'
        : mood === 'breakeven'
          ? 'bg-[#FAFDF2] border-[#FFA900]'
          : 'bg-[#FCEAE4] border-[#D84F2A]';

  const badgeStyle =
    mood === 'max-profit'
      ? 'bg-[#FFA900] text-[#263D12]'
      : mood === 'profit'
        ? 'bg-[#628B2A] text-[#EFF8D2]'
        : mood === 'breakeven'
          ? 'bg-[#FFF3D1] text-[#8A5200] border border-[#FFA900]'
          : 'bg-[#D84F2A] text-[#FFFFFF]';

  return (
    <div
      className={`rounded-[16px] border-[1.5px] p-3.5 flex items-center gap-3.5 transition-colors duration-300 ${containerStyle}`}
      aria-live="polite"
    >
      <div className="shrink-0 w-[106px] h-[106px] rounded-[14px] bg-[#FFFFFF]/90 border border-[#D8E7B4] grid place-items-center overflow-hidden">
        {animal === 'bull' && <BullyMascot mood={mood} className="w-[100px] h-[100px]" />}
        {animal === 'bear' && <BerryMascot mood={mood} className="w-[100px] h-[100px]" />}
        {animal === 'butterfly' && <PipMascot mood={mood} className="w-[100px] h-[100px]" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          <span className="font-editorial font-bold text-[14.5px] text-[#263D12]">{name}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wide ${badgeStyle}`}>
            {badgeText}
          </span>
        </div>

        <div
          key={`${mood}-${unit}-${profitFmt}`}
          className="relative bg-[#FFFFFF] border border-[#263D12]/14 rounded-[12px] px-3 py-2 text-[13px] font-semibold text-[#263D12] leading-snug shadow-[0_2px_8px_rgba(38,61,18,0.06)] animate-bubble-pop"
        >
          <span
            className="hidden sm:block absolute -left-[6px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#FFFFFF] border-l border-b border-[#263D12]/14 rotate-45"
            aria-hidden="true"
          />
          {bubbleCopy}
        </div>
      </div>
    </div>
  );
};

/* Clean Mini Vector Badges for Roadmap Cards */
export const RoadmapBadgeSvg: React.FC<{
  kind: 'dummy' | 'bull' | 'bear' | 'butterfly' | 'dragon';
  className?: string;
}> = ({ kind, className = 'w-12 h-12' }) => {
  if (kind === 'dummy') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="29" y="34" width="6" height="24" rx="2" fill="#8E5B32" stroke="#263D12" strokeWidth="2" />
        <line x1="16" y1="30" x2="48" y2="30" stroke="#8E5B32" strokeWidth="5" strokeLinecap="round" />
        <circle cx="32" cy="24" r="16" fill="#FFFFFF" stroke="#628B2A" strokeWidth="2.5" />
        <circle cx="32" cy="24" r="10.5" fill="#FCEAE4" stroke="#D84F2A" strokeWidth="2.5" />
        <circle cx="32" cy="24" r="5" fill="#FFA900" stroke="#263D12" strokeWidth="1.5" />
      </svg>
    );
  }
  if (kind === 'bull') return <BullyMascot mood="breakeven" className={className} />;
  if (kind === 'bear') return <BerryMascot mood="breakeven" className={className} />;
  if (kind === 'butterfly') return <PipMascot mood="breakeven" className={className} />;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M 10 38 C 4 22 18 14 26 24 L 24 38 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="2" strokeLinejoin="round" />
      <path d="M 54 38 C 60 22 46 14 38 24 L 40 38 Z" fill="#D84F2A" stroke="#263D12" strokeWidth="2" strokeLinejoin="round" />
      <path d="M 22 20 L 18 8 L 28 16 Z" fill="#FFA900" stroke="#263D12" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M 42 20 L 46 8 L 36 16 Z" fill="#FFA900" stroke="#263D12" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="32" cy="34" rx="16" ry="15" fill="#B54122" stroke="#263D12" strokeWidth="2.2" />
      <ellipse cx="32" cy="40" rx="10" ry="7" fill="#FCEAE4" />
      <circle cx="26" cy="30" r="3.2" fill="#FFA900" stroke="#263D12" strokeWidth="1.4" />
      <circle cx="38" cy="30" r="3.2" fill="#FFA900" stroke="#263D12" strokeWidth="1.4" />
      <path d="M 27 41 L 30 44 L 32 41 L 34 44 L 37 41" fill="none" stroke="#263D12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
