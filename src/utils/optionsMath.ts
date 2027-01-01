import { CONTRACT_SIZE, StrategyId, UnitMode } from '../data/optionsData';

export interface LegBreakdown {
  label: string;
  detail: string;
  payoffPerShare: number;
}

export interface StrategyEvaluation {
  spotAtExpiry: number;
  legs: LegBreakdown[];
  totalPayoffPerShare: number;
  netCostPerShare: number;
  profitPerShare: number;
  outcome: 'profit' | 'loss' | 'breakeven';
}

function roundToCents(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Bull Call Spread:
 * - Buy 1 NFLX $60 Call ($4.90)
 * - Sell 1 NFLX $65 Call ($2.60)
 * Net Cost = $2.30/share
 */
export function evaluateBullCall(spotAtExpiry: number): StrategyEvaluation {
  const leg1 = Math.max(0, spotAtExpiry - 60);
  const leg2 = -Math.max(0, spotAtExpiry - 65);
  const totalPayoff = roundToCents(leg1 + leg2);
  const netCost = 2.3;
  const profit = roundToCents(totalPayoff - netCost);

  return {
    spotAtExpiry: roundToCents(spotAtExpiry),
    legs: [
      {
        label: 'Leg 1: Buy $60 Call',
        detail: `max(0, ${spotAtExpiry.toFixed(2)} − 60.00)`,
        payoffPerShare: roundToCents(leg1),
      },
      {
        label: 'Leg 2: Sell $65 Call',
        detail: `−max(0, ${spotAtExpiry.toFixed(2)} − 65.00)`,
        payoffPerShare: roundToCents(leg2),
      },
    ],
    totalPayoffPerShare: totalPayoff,
    netCostPerShare: netCost,
    profitPerShare: profit,
    outcome: getOutcome(profit),
  };
}

/**
 * Bear Put Spread:
 * - Buy 1 NFLX $60 Put ($3.00)
 * - Sell 1 NFLX $55 Put ($1.25)
 * Net Cost = $1.75/share
 */
export function evaluateBearPut(spotAtExpiry: number): StrategyEvaluation {
  const leg1 = Math.max(0, 60 - spotAtExpiry);
  const leg2 = -Math.max(0, 55 - spotAtExpiry);
  const totalPayoff = roundToCents(leg1 + leg2);
  const netCost = 1.75;
  const profit = roundToCents(totalPayoff - netCost);

  return {
    spotAtExpiry: roundToCents(spotAtExpiry),
    legs: [
      {
        label: 'Leg 1: Buy $60 Put',
        detail: `max(0, 60.00 − ${spotAtExpiry.toFixed(2)})`,
        payoffPerShare: roundToCents(leg1),
      },
      {
        label: 'Leg 2: Sell $55 Put',
        detail: `−max(0, 55.00 − ${spotAtExpiry.toFixed(2)})`,
        payoffPerShare: roundToCents(leg2),
      },
    ],
    totalPayoffPerShare: totalPayoff,
    netCostPerShare: netCost,
    profitPerShare: profit,
    outcome: getOutcome(profit),
  };
}

/**
 * Long Call Butterfly:
 * - Buy 1 NFLX $55 Call ($8.20)
 * - Sell 2 NFLX $60 Calls ($4.90 each = $9.80)
 * - Buy 1 NFLX $65 Call ($2.60)
 * Net Cost = $1.00/share
 */
export function evaluateButterfly(spotAtExpiry: number): StrategyEvaluation {
  const leg1 = Math.max(0, spotAtExpiry - 55);
  const leg2 = -2 * Math.max(0, spotAtExpiry - 60);
  const leg3 = Math.max(0, spotAtExpiry - 65);
  const totalPayoff = roundToCents(leg1 + leg2 + leg3);
  const netCost = 1.0;
  const profit = roundToCents(totalPayoff - netCost);

  return {
    spotAtExpiry: roundToCents(spotAtExpiry),
    legs: [
      {
        label: 'Leg 1: Buy 1 × $55 Call',
        detail: `max(0, ${spotAtExpiry.toFixed(2)} − 55.00)`,
        payoffPerShare: roundToCents(leg1),
      },
      {
        label: 'Leg 2: Sell 2 × $60 Calls',
        detail: `−2 × max(0, ${spotAtExpiry.toFixed(2)} − 60.00)`,
        payoffPerShare: roundToCents(leg2),
      },
      {
        label: 'Leg 3: Buy 1 × $65 Call',
        detail: `max(0, ${spotAtExpiry.toFixed(2)} − 65.00)`,
        payoffPerShare: roundToCents(leg3),
      },
    ],
    totalPayoffPerShare: totalPayoff,
    netCostPerShare: netCost,
    profitPerShare: profit,
    outcome: getOutcome(profit),
  };
}

export function evaluateStrategy(strategyId: StrategyId, spotAtExpiry: number): StrategyEvaluation {
  switch (strategyId) {
    case 'bull-call':
      return evaluateBullCall(spotAtExpiry);
    case 'bear-put':
      return evaluateBearPut(spotAtExpiry);
    case 'butterfly':
      return evaluateButterfly(spotAtExpiry);
  }
}

export function getOutcome(profit: number): 'profit' | 'loss' | 'breakeven' {
  if (Math.abs(profit) < 0.005) return 'breakeven';
  return profit > 0 ? 'profit' : 'loss';
}

export function scaleAmount(perShareValue: number, unit: UnitMode): number {
  const scaled = unit === 'contract' ? perShareValue * CONTRACT_SIZE : perShareValue;
  return roundToCents(scaled);
}

export function formatCurrency(perShareValue: number, unit: UnitMode, showSign = false): string {
  const value = scaleAmount(perShareValue, unit);
  const abs = Math.abs(value);
  const formatted =
    unit === 'contract'
      ? Number.isInteger(abs)
        ? abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
        : abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : abs.toFixed(2);

  if (Math.abs(value) < 0.005) {
    return unit === 'contract' ? '$0' : '$0.00';
  }
  if (value < 0) return `−$${formatted}`;
  if (showSign && value > 0) return `+$${formatted}`;
  return `$${formatted}`;
}

export function formatPrice(price: number): string {
  return `$${roundToCents(price).toFixed(2)}`;
}

export function calculateTotalXp(completedLessons: number[], questXp: number): number {
  const lessonXp = completedLessons.filter((id) => id >= 1 && id <= 4).length * 50;
  return Math.min(500, lessonXp + Math.min(300, Math.max(0, questXp)));
}
