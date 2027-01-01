export type LessonId = 1 | 2 | 3 | 4 | 5;
export type StrategyId = 'bull-call' | 'bear-put' | 'butterfly';
export type UnitMode = 'share' | 'contract';
export type AllyId = 'bull' | 'bear' | 'butterfly';

export const CONTRACT_SIZE = 100;
export const MANDATORY_DISCLAIMER = 'For education only. Not investment advice.';
export const PREMIUM_NOTE =
  'Premiums below are teaching values set for this project (not live market quotes). Ignores commissions, dividends, and early exercise.';

export const NFLX_DATA = {
  ticker: 'NFLX',
  company: 'Netflix',
  spotPrice: 61.53,
  spotDate: 'Close on 18 December 2026',
  expiryDate: '19 Feb 2027',
  expiryDateFull: '19 February 2027',
  contractSize: CONTRACT_SIZE,
  chain: [
    { strike: 55, call: 8.2, put: 1.25 },
    { strike: 60, call: 4.9, put: 3.0 },
    { strike: 65, call: 2.6, put: 5.75 },
  ],
} as const;

export interface LessonTab {
  id: LessonId;
  shortLabel: string;
  title: string;
}

export const LESSON_TABS: LessonTab[] = [
  { id: 1, shortLabel: 'Basics', title: 'What Is an Option?' },
  { id: 2, shortLabel: 'Bull Call', title: 'Bull Call Spread' },
  { id: 3, shortLabel: 'Bear Put', title: 'Bear Put Spread' },
  { id: 4, shortLabel: 'Butterfly', title: 'Long Call Butterfly' },
  { id: 5, shortLabel: 'Quest', title: 'Options Quest' },
];

export interface GlossaryItem {
  term: string;
  definition: string;
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Call Option',
    definition: 'Gives the buyer the right (not obligation) to BUY 100 shares at the strike price before expiry.',
  },
  {
    term: 'Put Option',
    definition: 'Gives the buyer the right (not obligation) to SELL 100 shares at the strike price before expiry.',
  },
  {
    term: 'Strike Price (K)',
    definition: 'The fixed price locked into the option contract ($55, $60, or $65 in our Netflix dataset).',
  },
  {
    term: 'Premium',
    definition: 'The upfront ticket price paid to buy an option (or collected when selling one).',
  },
  {
    term: 'Expiry Date',
    definition: 'The deadline when the contract settles (19 February 2027 in this course).',
  },
  {
    term: 'Net Debit',
    definition: 'You pay more for the options you buy than you collect from the options you sell. All 3 spreads here are Net Debits—and that upfront cost is your exact Maximum Loss.',
  },
  {
    term: 'Break-Even Point',
    definition: 'The expiry stock price (S_T) where your total profit equals exactly $0.00.',
  },
];

export interface StrategyStep {
  stepNumber: number;
  title: string;
  description: string;
}

export interface PresetPrice {
  label: string;
  val: number;
  isBe?: boolean;
}

export interface StrategySpec {
  id: StrategyId;
  lessonId: 2 | 3 | 4;
  name: string;
  animal: AllyId;
  marketView: string;
  marketTone: 'bullish' | 'bearish' | 'neutral';
  intro: string;
  steps: StrategyStep[];
  netCostPerShare: number;
  maxProfitPerShare: number;
  maxProfitCondition: string;
  maxLossPerShare: number;
  maxLossCondition: string;
  breakEvens: number[];
  strikes: number[];
  presets: PresetPrice[];
  referencePrices: number[];
  defaultSimPrice: number;
  guardrailText: string;
  chartCaption: string;
  yRange: [number, number];
  piecewisePayoff: Array<[string, string]>;
  piecewiseProfit: Array<[string, string]>;
}

export const STRATEGY_SPECS: Record<StrategyId, StrategySpec> = {
  'bull-call': {
    id: 'bull-call',
    lessonId: 2,
    name: 'Bull Call Spread',
    animal: 'bull',
    marketView: 'Moderately Rising (Bullish)',
    marketTone: 'bullish',
    intro:
      'Use this when you expect Netflix (NFLX) to climb moderately toward $65—and you want to lower your upfront ticket cost by capping profit above $65.',
    steps: [
      {
        stepNumber: 1,
        title: 'Buy 1 NFLX $60 Call',
        description: 'Pay $4.90/share ($490/contract). This gives you the right to buy NFLX at $60.',
      },
      {
        stepNumber: 2,
        title: 'Sell 1 NFLX $65 Call',
        description: 'Receive $2.60/share ($260/contract). This cuts your cost, while capping upside at $65.',
      },
      {
        stepNumber: 3,
        title: 'Net Upfront Cost',
        description: '$4.90 − $2.60 = $2.30/share ($230/contract). This is also your exact maximum loss.',
      },
    ],
    netCostPerShare: 2.3,
    maxProfitPerShare: 2.7,
    maxProfitCondition: 'when S_T ≥ $65.00',
    maxLossPerShare: 2.3,
    maxLossCondition: 'when S_T ≤ $60.00',
    breakEvens: [62.3],
    strikes: [60, 65],
    presets: [
      { label: '$40', val: 40 },
      { label: 'K₁ $60', val: 60 },
      { label: 'BE $62.30', val: 62.3, isBe: true },
      { label: 'K₂ $65', val: 65 },
      { label: '$80', val: 80 },
    ],
    referencePrices: [40, 60, 62.3, 65, 80],
    defaultSimPrice: 65,
    guardrailText:
      'Even if Netflix crashes to $40 or all the way to $0 on expiry day, both call options simply expire worthless. You can never lose more than your $2.30/share ($230/contract) upfront net cost.',
    chartCaption:
      'Profit rises smoothly from $60 to $65, crosses zero at $62.30, caps at +$2.70 above $65, and floors at −$2.30 at or below $60.',
    yRange: [-3.5, 4.0],
    piecewisePayoff: [
      ['S_T ≤ 60', '0'],
      ['60 < S_T < 65', 'S_T − 60'],
      ['S_T ≥ 65', '5'],
    ],
    piecewiseProfit: [
      ['S_T ≤ 60', '−2.30'],
      ['60 < S_T < 65', 'S_T − 62.30'],
      ['S_T ≥ 65', '+2.70'],
    ],
  },
  'bear-put': {
    id: 'bear-put',
    lessonId: 3,
    name: 'Bear Put Spread',
    animal: 'bear',
    marketView: 'Moderately Falling (Bearish)',
    marketTone: 'bearish',
    intro:
      'Use this when you expect Netflix (NFLX) to slide down toward $55—paying a lower upfront cost than a single put while locking in a capped reward.',
    steps: [
      {
        stepNumber: 1,
        title: 'Buy 1 NFLX $60 Put',
        description: 'Pay $3.00/share ($300/contract). Gives you the right to sell NFLX at $60 as price drops.',
      },
      {
        stepNumber: 2,
        title: 'Sell 1 NFLX $55 Put',
        description: 'Receive $1.25/share ($125/contract). Helps fund your trade while capping gains below $55.',
      },
      {
        stepNumber: 3,
        title: 'Net Upfront Cost',
        description: '$3.00 − $1.25 = $1.75/share ($175/contract). Your loss is strictly capped at $1.75.',
      },
    ],
    netCostPerShare: 1.75,
    maxProfitPerShare: 3.25,
    maxProfitCondition: 'when S_T ≤ $55.00',
    maxLossPerShare: 1.75,
    maxLossCondition: 'when S_T ≥ $60.00',
    breakEvens: [58.25],
    strikes: [55, 60],
    presets: [
      { label: '$40', val: 40 },
      { label: 'K₁ $55', val: 55 },
      { label: 'BE $58.25', val: 58.25, isBe: true },
      { label: 'K₂ $60', val: 60 },
      { label: '$80', val: 80 },
    ],
    referencePrices: [40, 55, 58.25, 60, 80],
    defaultSimPrice: 55,
    guardrailText:
      'If Netflix rallies to $60, $80, or even $200 instead of falling, both puts expire worthless. Your worst-case loss never exceeds $1.75/share ($175/contract).',
    chartCaption:
      'Profit hits its +$3.25 ceiling at or below $55, breaks even at $58.25, and stays floored at −$1.75 at or above $60.',
    yRange: [-3.0, 4.5],
    piecewisePayoff: [
      ['S_T ≤ 55', '5'],
      ['55 < S_T < 60', '60 − S_T'],
      ['S_T ≥ 60', '0'],
    ],
    piecewiseProfit: [
      ['S_T ≤ 55', '+3.25'],
      ['55 < S_T < 60', '58.25 − S_T'],
      ['S_T ≥ 60', '−1.75'],
    ],
  },
  butterfly: {
    id: 'butterfly',
    lessonId: 4,
    name: 'Long Call Butterfly',
    animal: 'butterfly',
    marketView: 'Calm / Stable near $60 (Neutral)',
    marketTone: 'neutral',
    intro:
      'Use this when you expect Netflix (NFLX) to stay calm right near $60. It costs just $1.00/share—our lowest risk—with a sharp peak reward of +$4.00/share right at $60.',
    steps: [
      {
        stepNumber: 1,
        title: 'Buy 1 $55 Call & 1 $65 Call',
        description: 'Pay $8.20 ($55 wing) + $2.60 ($65 wing) = $10.80 total outflow for the two outer wings.',
      },
      {
        stepNumber: 2,
        title: 'Sell TWO $60 Calls',
        description: 'Receive 2 × $4.90 = $9.80 inflow at the center strike ($60), offsetting almost all the cost.',
      },
      {
        stepNumber: 3,
        title: 'Net Upfront Cost',
        description: '$8.20 − $9.80 + $2.60 = $1.00/share ($100/contract). Lowest maximum loss of all 3 strategies!',
      },
    ],
    netCostPerShare: 1.0,
    maxProfitPerShare: 4.0,
    maxProfitCondition: 'at S_T = $60.00',
    maxLossPerShare: 1.0,
    maxLossCondition: 'when S_T ≤ $55 or ≥ $65',
    breakEvens: [56, 64],
    strikes: [55, 60, 65],
    presets: [
      { label: '$40', val: 40 },
      { label: 'K₁ $55', val: 55 },
      { label: 'BE₁ $56', val: 56, isBe: true },
      { label: 'K₂ $60 (Peak)', val: 60 },
      { label: 'BE₂ $64', val: 64, isBe: true },
      { label: 'K₃ $65', val: 65 },
      { label: '$80', val: 80 },
    ],
    referencePrices: [40, 55, 56, 60, 64, 65, 80],
    defaultSimPrice: 60,
    guardrailText:
      'Whether Netflix crashes to $0 or rockets to $150, your outer wing calls protect you. Maximum loss is strictly capped at just $1.00/share ($100/contract).',
    chartCaption:
      'A symmetric tent peaking at +$4.00 right at $60, profitable between $56 and $64, and floored at −$1.00 outside $55–$65.',
    yRange: [-2.2, 5.0],
    piecewisePayoff: [
      ['S_T ≤ 55', '0'],
      ['55 < S_T ≤ 60', 'S_T − 55'],
      ['60 < S_T < 65', '65 − S_T'],
      ['S_T ≥ 65', '0'],
    ],
    piecewiseProfit: [
      ['S_T ≤ 55', '−1.00'],
      ['55 < S_T ≤ 60', 'S_T − 56'],
      ['60 < S_T < 65', '64 − S_T'],
      ['S_T ≥ 65', '−1.00'],
    ],
  },
};

export interface QuestQuestion {
  stage: string;
  targetName: string;
  targetEmoji: string;
  ally?: AllyId;
  isBoss?: boolean;
  bossPhase?: 1 | 2;
  swordReward: string;
  walletReward: number;
  question: string;
  options: string[];
  answerIdx: number;
  explanation: string;
}

export const QUEST_QUESTIONS: QuestQuestion[] = [
  {
    stage: 'Round 1 • Training Grounds',
    targetName: 'Training Dummy',
    targetEmoji: '🎯',
    swordReward: 'Lv.1 Wooden Blade',
    walletReward: 50,
    question:
      'You pay a small upfront fee (premium) to lock in the right to BUY Netflix shares at $60 before 19 Feb 2027—just like paying a reservation fee for a sneaker drop. What did you buy?',
    options: [
      'Call Option (Right to buy)',
      'Put Option (Right to sell)',
      'Long Call Butterfly',
      'Guaranteed Bank Deposit',
    ],
    answerIdx: 0,
    explanation:
      'A Call option gives you the right (not the obligation) to buy at the strike price ($60). A Put option works like price-drop insurance giving you the right to sell.',
  },
  {
    stage: 'Round 2 • Tame the Rising Bull',
    targetName: 'Rising Bull',
    targetEmoji: '🐂',
    ally: 'bull',
    swordReward: 'Lv.2 Steel Blade',
    walletReward: 100,
    question:
      'You build the NFLX Bull Call Spread (Buy $60 Call for $4.90, Sell $65 Call for $2.60; Net Cost = $2.30). What NFLX expiry price do you need just to break even ($0.00 profit)?',
    options: ['$60.00', '$62.30', '$65.00', '$67.30'],
    answerIdx: 1,
    explanation:
      'Break-even = Lower Strike ($60) + Net Cost ($2.30) = $62.30. At $62.30, your $60 call pays $2.30, covering your $2.30 upfront cost. Max loss stays capped at $2.30/share ($230/contract).',
  },
  {
    stage: 'Round 3 • Tame the Falling Bear',
    targetName: 'Falling Bear',
    targetEmoji: '🐻',
    ally: 'bear',
    swordReward: 'Lv.3 Silver Blade',
    walletReward: 100,
    question:
      'You open the NFLX Bear Put Spread (Buy $60 Put for $3.00, Sell $55 Put for $1.25; Net Cost = $1.75). On expiry day, Netflix falls to $50. What is your total profit for 1 contract (100 shares)?',
    options: ['$175', '$325', '$500', '$825'],
    answerIdx: 1,
    explanation:
      'At any expiry price at or below $55, you earn maximum profit: ($60 − $55) − $1.75 = $3.25 per share. Multiply by 100 shares = $325 per contract.',
  },
  {
    stage: 'Round 4 • Tame the Calm Butterfly',
    targetName: 'Calm Butterfly',
    targetEmoji: '🦋',
    ally: 'butterfly',
    swordReward: 'Lv.4 Golden Blade',
    walletReward: 100,
    question:
      'You enter the NFLX Long Call Butterfly (Buy $55 Call $8.20, Sell two $60 Calls $4.90 each, Buy $65 Call $2.60; Net Cost = $1.00). At which expiry price do you earn the peak profit of +$4.00/share ($400/contract)?',
    options: ['$55.00', '$56.00', '$60.00', '$65.00'],
    answerIdx: 2,
    explanation:
      'The Long Call Butterfly peaks right at the middle strike ($60). Payoff is $60 − $55 = $5.00; minus the $1.00 net cost leaves +$4.00/share ($400/contract). Break-evens are $56 and $64.',
  },
  {
    stage: 'Round 5 • FINAL BOSS PHASE 1',
    targetName: 'Expiry Storm Dragon',
    targetEmoji: '🐉',
    isBoss: true,
    bossPhase: 1,
    swordReward: 'Lv.4 Golden Blade (Charged)',
    walletReward: 150,
    question:
      'Netflix is at $61.53 and you expect the price to stay calm right near $60 until 19 Feb 2027. Which strategy gives BOTH the lowest maximum loss and the highest profit at $60?',
    options: [
      'Bull Call Spread (Max loss $2.30)',
      'Bear Put Spread (Max loss $1.75)',
      'Long Call Butterfly (Max loss $1.00, Max profit $4.00 at $60)',
      'Buying a single $55 Call ($8.20)',
    ],
    answerIdx: 2,
    explanation:
      'The Long Call Butterfly shines in calm markets near $60. It risks only $1.00/share ($100/contract)—the lowest max loss of all three spreads—while paying up to +$4.00/share ($400/contract).',
  },
  {
    stage: 'Round 6 • FINAL BOSS FINAL STRIKE!',
    targetName: 'Expiry Storm Dragon',
    targetEmoji: '🐉',
    isBoss: true,
    bossPhase: 2,
    swordReward: 'Lv.4 Golden Blade (Master)',
    walletReward: 200,
    question:
      'Market shock! Netflix crashes to $40 (or even $0) on expiry day. How much do you lose per share on the Bull Call Spread vs. the Long Call Butterfly?',
    options: [
      'Bull Call loses $2.30; Butterfly loses $1.00',
      'Both lose unlimited money',
      'Bull Call loses $20.00; Butterfly loses $15.00',
      'Both hit maximum profit',
    ],
    answerIdx: 0,
    explanation:
      'Both spreads cap your downside! Even if NFLX drops to $40 or $0, all calls expire worthless and you only lose your upfront net debit: $2.30/share ($230/contract) on Bull Call and $1.00/share ($100/contract) on Butterfly.',
  },
];

export const SWORD_NAMES = [
  'Lv.0 Starter Stick',
  'Lv.1 Wooden Blade',
  'Lv.2 Steel Blade',
  'Lv.3 Silver Blade',
  'Lv.4 Golden Blade',
] as const;

export const SWORD_COLORS = ['#8B6540', '#A5753C', '#93A8B8', '#DCE6ED', '#FFA900'] as const;
