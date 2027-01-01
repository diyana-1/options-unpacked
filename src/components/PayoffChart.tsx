import React, { useEffect, useMemo, useRef } from 'react';
import { StrategySpec, UnitMode } from '../data/optionsData';
import { evaluateStrategy, formatCurrency } from '../utils/optionsMath';

interface PayoffChartProps {
  strategy: StrategySpec;
  simPrice: number;
  unit: UnitMode;
  onChangeSimPrice: (price: number) => void;
}

const MIN_X = 40;
const MAX_X = 80;
const W = 540;
const H = 300;
const PAD_L = 64;
const PAD_R = 24;
const PAD_T = 36;
const PAD_B = 48;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;
const X_TICKS = [40, 50, 55, 60, 65, 70, 80];

export const PayoffChart: React.FC<PayoffChartProps> = React.memo(
  ({ strategy, simPrice, unit, onChangeSimPrice }) => {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const guideLineRef = useRef<SVGLineElement | null>(null);
    const outerDotRef = useRef<SVGCircleElement | null>(null);
    const innerDotRef = useRef<SVGCircleElement | null>(null);
    const dragRafRef = useRef<number | null>(null);
    const pendingPriceRef = useRef<number | null>(null);

    const [minY, maxY] = strategy.yRange;
    const xPos = (x: number) => PAD_L + ((x - MIN_X) / (MAX_X - MIN_X)) * PLOT_W;
    const yPos = (y: number) => PAD_T + ((maxY - y) / (maxY - minY)) * PLOT_H;

    // Render all static curve layers, gridlines, axes, and labels ONCE per strategy/unit toggle
    const staticLayer = useMemo(() => {
      const yZero = yPos(0);
      const uniqueSet = new Set<number>([40, ...strategy.strikes, ...strategy.breakEvens, 80]);
      const uniqueXs = Array.from(uniqueSet).sort((a, b) => a - b);

      const linePts = uniqueXs
        .map(
          (x) =>
            `${xPos(x).toFixed(1)},${yPos(evaluateStrategy(strategy.id, x).profitPerShare).toFixed(1)}`
        )
        .join(' ');

      const posPts = uniqueXs.map(
        (x) =>
          `${xPos(x).toFixed(1)},${yPos(Math.max(0, evaluateStrategy(strategy.id, x).profitPerShare)).toFixed(1)}`
      );
      const posPoly = `${xPos(40).toFixed(1)},${yZero.toFixed(1)} ${posPts.join(' ')} ${xPos(80).toFixed(1)},${yZero.toFixed(1)}`;

      const negPts = uniqueXs.map(
        (x) =>
          `${xPos(x).toFixed(1)},${yPos(Math.min(0, evaluateStrategy(strategy.id, x).profitPerShare)).toFixed(1)}`
      );
      const negPoly = `${xPos(40).toFixed(1)},${yZero.toFixed(1)} ${negPts.join(' ')} ${xPos(80).toFixed(1)},${yZero.toFixed(1)}`;

      const yTicks: number[] = [];
      for (let v = Math.ceil(minY); v <= Math.floor(maxY); v += 1) yTicks.push(v);

      let mpX = xPos(72);
      let mpY = yPos(strategy.maxProfitPerShare) - 10;
      let mlX = xPos(47);
      const mlY = yPos(-strategy.maxLossPerShare) + 17;
      if (strategy.id === 'bear-put') {
        mpX = xPos(47);
        mlX = xPos(71);
      }
      if (strategy.id === 'butterfly') {
        mpX = xPos(60);
        mpY = yPos(strategy.maxProfitPerShare) - 10;
        mlX = xPos(47);
      }

      return (
        <>
          <rect
            x="0"
            y="0"
            width={W}
            height={H}
            rx="12"
            fill="#FAFDF2"
            stroke="#D8E7B4"
            strokeWidth="1"
          />

          {yTicks.map((v) => (
            <g key={v}>
              <line
                x1={PAD_L}
                y1={yPos(v)}
                x2={W - PAD_R}
                y2={yPos(v)}
                stroke="#E3EFC4"
                strokeWidth="1"
              />
              <text
                x={PAD_L - 8}
                y={yPos(v) + 4}
                textAnchor="end"
                fontSize="10"
                fill="#536A39"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatCurrency(v, unit)}
              </text>
            </g>
          ))}

          {X_TICKS.map((v) => (
            <g key={v}>
              <line
                x1={xPos(v)}
                y1={PAD_T}
                x2={xPos(v)}
                y2={H - PAD_B}
                stroke="#ECF4D6"
                strokeWidth="1"
              />
              <text
                x={xPos(v)}
                y={H - PAD_B + 16}
                textAnchor="middle"
                fontSize="10"
                fill="#536A39"
                fontFamily="JetBrains Mono, monospace"
              >
                ${v}
              </text>
            </g>
          ))}

          {strategy.strikes.map((k) => (
            <line
              key={k}
              x1={xPos(k)}
              y1={PAD_T}
              x2={xPos(k)}
              y2={H - PAD_B}
              stroke="#8FB547"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.65"
            />
          ))}

          <polygon points={posPoly} fill="#8FB547" opacity="0.24" />
          <polygon points={negPoly} fill="#D84F2A" opacity="0.16" />

          <line
            x1={PAD_L}
            y1={yZero}
            x2={W - PAD_R}
            y2={yZero}
            stroke="#263D12"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          <polyline
            points={linePts}
            fill="none"
            stroke="#628B2A"
            strokeWidth="3.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {strategy.breakEvens.map((be, i) => {
            const beOffsetX =
              strategy.id === 'butterfly'
                ? i === 0
                  ? -30
                  : 30
                : strategy.id === 'bull-call'
                  ? -36
                  : 36;
            return (
              <g key={be}>
                <circle
                  cx={xPos(be)}
                  cy={yZero}
                  r="5.5"
                  fill="#FFA900"
                  stroke="#263D12"
                  strokeWidth="1.8"
                />
                <text
                  x={xPos(be) + beOffsetX}
                  y={yZero - 11}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#8A5200"
                  fontFamily="JetBrains Mono, monospace"
                >
                  BE ${be.toFixed(2)}
                </text>
              </g>
            );
          })}

          <text
            x={mpX}
            y={mpY}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#628B2A"
            fontFamily="JetBrains Mono, monospace"
          >
            Max Profit {formatCurrency(strategy.maxProfitPerShare, unit, true)}
          </text>
          <text
            x={mlX}
            y={mlY}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#D84F2A"
            fontFamily="JetBrains Mono, monospace"
          >
            Max Loss {formatCurrency(-strategy.maxLossPerShare, unit)}
          </text>

          <text
            x={PAD_L + PLOT_W / 2}
            y={H - 9}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#263D12"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            NFLX Stock Price at Expiry (S_T)
          </text>
          <text
            x="16"
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#263D12"
            fontFamily="Plus Jakarta Sans, sans-serif"
            transform={`rotate(-90 16 ${PAD_T + PLOT_H / 2})`}
          >
            Profit / Loss ({unit === 'share' ? '$/share' : '$/contract'})
          </text>
        </>
      );
    }, [strategy, unit, minY, maxY]);

    // Update ONLY live crosshair & dot SVG attributes directly on drag (zero full SVG rebuild!)
    useEffect(() => {
      const liveEval = evaluateStrategy(strategy.id, simPrice);
      const cx = (PAD_L + ((simPrice - MIN_X) / (MAX_X - MIN_X)) * PLOT_W).toFixed(2);
      const cy = (PAD_T + ((maxY - liveEval.profitPerShare) / (maxY - minY)) * PLOT_H).toFixed(2);
      const dotColor =
        liveEval.outcome === 'profit'
          ? '#628B2A'
          : liveEval.outcome === 'loss'
            ? '#D84F2A'
            : '#FFA900';

      if (guideLineRef.current) {
        guideLineRef.current.setAttribute('x1', cx);
        guideLineRef.current.setAttribute('x2', cx);
        guideLineRef.current.setAttribute('stroke', dotColor);
      }
      if (outerDotRef.current) {
        outerDotRef.current.setAttribute('cx', cx);
        outerDotRef.current.setAttribute('cy', cy);
        outerDotRef.current.setAttribute('fill', dotColor);
      }
      if (innerDotRef.current) {
        innerDotRef.current.setAttribute('cx', cx);
        innerDotRef.current.setAttribute('cy', cy);
        innerDotRef.current.setAttribute('fill', dotColor);
      }
    }, [strategy.id, simPrice, minY, maxY]);

    useEffect(() => {
      return () => {
        if (dragRafRef.current !== null) {
          window.cancelAnimationFrame(dragRafRef.current);
          dragRafRef.current = null;
        }
      };
    }, []);

    const queuePriceUpdate = (clientX: number) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const relX = ((clientX - rect.left) / rect.width) * W;
      const ratio = (relX - PAD_L) / PLOT_W;
      const rawPrice = MIN_X + ratio * (MAX_X - MIN_X);
      const clamped = Math.max(MIN_X, Math.min(MAX_X, Math.round(rawPrice * 20) / 20));
      pendingPriceRef.current = clamped;
      if (dragRafRef.current === null) {
        dragRafRef.current = window.requestAnimationFrame(() => {
          dragRafRef.current = null;
          if (pendingPriceRef.current !== null) {
            onChangeSimPrice(pendingPriceRef.current);
          }
        });
      }
    };

    const initialEval = evaluateStrategy(strategy.id, simPrice);
    const initCx = xPos(simPrice);
    const initCy = yPos(initialEval.profitPerShare);
    const initColor =
      initialEval.outcome === 'profit'
        ? '#628B2A'
        : initialEval.outcome === 'loss'
          ? '#D84F2A'
          : '#FFA900';

    return (
      <div className="bg-[#FFFFFF] border editorial-hairline rounded-[18px] p-4 editorial-card-shadow">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#8FB547]">
            FIG. {strategy.lessonId} — Payoff Curve
          </span>
          <span className="text-[11px] font-mono-num text-[#536A39]">
            Drag graph to scrub S<sub>T</sub>
          </span>
        </div>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none cursor-crosshair touch-none"
          role="img"
          aria-label={`${strategy.name} Profit Diagram`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            queuePriceUpdate(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) queuePriceUpdate(e.clientX);
          }}
        >
          {staticLayer}

          {/* Live crosshair & moving dot updated directly via DOM attributes */}
          <line
            ref={guideLineRef}
            x1={initCx}
            y1={PAD_T}
            x2={initCx}
            y2={H - PAD_B}
            stroke={initColor}
            strokeWidth="1.5"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <circle ref={outerDotRef} cx={initCx} cy={initCy} r="12" fill={initColor} opacity="0.18" />
          <circle
            ref={innerDotRef}
            cx={initCx}
            cy={initCy}
            r="7"
            fill={initColor}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
        </svg>
        <p className="mt-2.5 text-[13px] text-[#536A39] text-center leading-snug">
          {strategy.chartCaption}
        </p>
      </div>
    );
  }
);
PayoffChart.displayName = 'PayoffChart';
