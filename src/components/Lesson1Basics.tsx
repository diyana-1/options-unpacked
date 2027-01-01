import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Calendar, ShieldCheck, Target, Ticket, TrendingUp } from 'lucide-react';
import { MANDATORY_DISCLAIMER, NFLX_DATA, PREMIUM_NOTE } from '../data/optionsData';
import { formatCurrency } from '../utils/optionsMath';
import { FinleyFoxMascot, MascotMood } from './ReactiveMascots';

interface Lesson1BasicsProps {
  isCompleted: boolean;
  onCompleteAndContinue: () => void;
}

const FLIP_CARDS = [
  {
    Icon: TrendingUp,
    frontTitle: 'Call Option',
    frontSub: 'The right to BUY',
    backTag: 'Call = Buy Pass',
    backBody:
      'Gives you the right (not obligation) to buy a stock at a locked-in price before the deadline. Great when you expect prices to rise.',
  },
  {
    Icon: ShieldCheck,
    frontTitle: 'Put Option',
    frontSub: 'The right to SELL',
    backTag: 'Put = Price Insurance',
    backBody:
      'Gives you the right (not obligation) to sell a stock at a locked-in price before expiry. Useful when you expect prices to fall.',
  },
  {
    Icon: Target,
    frontTitle: 'Strike Price (K)',
    frontSub: 'Your locked price',
    backTag: 'The Deal Price',
    backBody:
      'The fixed price written on your contract (e.g., $55, $60, or $65) at which you can buy or sell NFLX shares.',
  },
  {
    Icon: Ticket,
    frontTitle: 'Premium',
    frontSub: 'The upfront ticket fee',
    backTag: 'Cost of the Right',
    backBody:
      'The non-refundable fee you pay upfront to buy an option (or receive if you sell one). Remember: 1 contract = 100 shares.',
  },
  {
    Icon: Calendar,
    frontTitle: 'Expiry Date',
    frontSub: 'The final deadline',
    backTag: '19 Feb 2027',
    backBody:
      "The last day the option exists. In our mini course, we check profit at expiry using the stock's expiry price (S_T).",
  },
];

export const Lesson1Basics: React.FC<Lesson1BasicsProps> = ({
  isCompleted,
  onCompleteAndContinue,
}) => {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [analogyMode, setAnalogyMode] = useState<'call' | 'put'>('call');
  const [anaPrice, setAnaPrice] = useState(60);
  const anaRafRef = useRef<number | null>(null);
  const pendingAnaRef = useRef<number | null>(null);

  const scheduleAnaPrice = useCallback((nextVal: number) => {
    pendingAnaRef.current = nextVal;
    if (anaRafRef.current === null) {
      anaRafRef.current = window.requestAnimationFrame(() => {
        anaRafRef.current = null;
        if (pendingAnaRef.current !== null) {
          setAnaPrice(pendingAnaRef.current);
        }
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (anaRafRef.current !== null) {
        window.cancelAnimationFrame(anaRafRef.current);
        anaRafRef.current = null;
      }
    };
  }, []);

  const handleSelectAnalogyMode = (mode: 'call' | 'put') => {
    if (anaRafRef.current !== null) {
      window.cancelAnimationFrame(anaRafRef.current);
      anaRafRef.current = null;
    }
    pendingAnaRef.current = null;
    setAnalogyMode(mode);
    setAnaPrice(60);
  };

  const toggleFlip = (idx: number) => {
    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Sneaker Drop analogy math (exact NFLX $60 Call / $60 Put)
  const isCall = analogyMode === 'call';
  const payoff = isCall ? Math.max(anaPrice - 60, 0) : Math.max(60 - anaPrice, 0);
  const fee = isCall ? 4.9 : 3.0;
  const profit = +(payoff - fee).toFixed(2);
  const exercised = isCall ? anaPrice > 60 : anaPrice < 60;

  const foxMood: MascotMood =
    Math.abs(profit) < 0.005
      ? 'breakeven'
      : profit >= 6
        ? 'max-profit'
        : profit > 0
          ? 'profit'
          : 'loss';

  const foxBubble =
    foxMood === 'max-profit'
      ? `Jackpot! Your pass is deep in-the-money — net +$${profit.toFixed(2)}/share!`
      : foxMood === 'profit'
        ? `Sweet! Use the pass & pocket +$${profit.toFixed(2)}/share net!`
        : foxMood === 'breakeven'
          ? 'Spot-on $0.00! You just covered the ticket fee.'
          : `No stress! Walk away — your max loss stops at $${fee.toFixed(2)}.`;

  const moodClass =
    profit > 0.001
      ? 'bg-[#E6F3C6] text-[#628B2A] border-[#8FB547]'
      : profit < -0.001
        ? 'bg-[#FCEAE4] text-[#D84F2A] border-[#D84F2A]'
        : 'bg-[#FFF3D1] text-[#8A5200] border-[#FFA900]';

  return (
    <div className="space-y-7">
      {/* Editorial Split Poster Hero */}
      <section className="animate-stagger-1 grid grid-cols-1 lg:grid-cols-[1.28fr_0.92fr] rounded-[24px] overflow-hidden border-[1.5px] border-[#628B2A] editorial-card-shadow">
        <div className="bg-[#628B2A] text-[#EFF8D2] p-7 sm:p-10 flex flex-col justify-center gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center w-fit bg-[#EFF8D2]/14 border border-[#EFF8D2]/30 text-[#FFA900] px-3 py-1 rounded-full text-[11px] font-mono-num uppercase tracking-[0.12em]">
              Lesson 01 / 05 • Zero Jargon
            </span>
            <span className="text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#E4F4B3]/80">
              • 5-Min Read
            </span>
          </div>
          <h1 className="font-editorial text-[34px] sm:text-[48px] font-bold leading-[1.04] text-[#FFFFFF]">
            Options explained in{' '}
            <em className="italic font-semibold text-[#FFA900]">plain English</em> — using Netflix.
          </h1>
          <p className="text-[#E4F4B3] text-[15.5px] sm:text-[16px] max-w-[50ch] leading-relaxed">
            Think of an option like a small upfront ticket that locks in a stock price before a
            deadline. You choose whether to use it — you are never forced to take a bad deal.
          </p>
        </div>

        <div className="bg-[#EFF8D2] p-6 sm:p-8 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-[#628B2A]/20">
          <div className="bg-[#FFFFFF] border-[1.5px] border-[#628B2A] rounded-[16px] p-5 ticket-shadow">
            <div className="flex justify-between items-center mb-3 pb-2.5 border-b border-dashed border-[#D8E7B4]">
              <span className="bg-[#D84F2A] text-[#FFFFFF] font-mono-num font-bold px-2.5 py-1 rounded-[7px] text-[12.5px] tracking-wider">
                {NFLX_DATA.ticker}
              </span>
              <span className="text-[11px] font-mono-num uppercase tracking-[0.1em] text-[#536A39]">
                Fixed Case Data
              </span>
            </div>
            <div className="font-mono-num text-[36px] font-bold text-[#628B2A] leading-tight">
              ${NFLX_DATA.spotPrice.toFixed(2)}
            </div>
            <div className="text-[12.5px] text-[#536A39] mb-3.5">
              {NFLX_DATA.spotDate} (S₀)
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#E8F1CF] text-[12px] text-[#536A39]">
              <div>
                <span className="uppercase tracking-[0.08em] font-mono-num text-[10.5px]">
                  Expiry Date
                </span>
                <strong className="block text-[#263D12] font-mono-num text-[14px] mt-0.5">
                  {NFLX_DATA.expiryDate}
                </strong>
              </div>
              <div>
                <span className="uppercase tracking-[0.08em] font-mono-num text-[10.5px]">
                  Contract Size
                </span>
                <strong className="block text-[#263D12] font-mono-num text-[14px] mt-0.5">
                  100 Shares
                </strong>
              </div>
            </div>
          </div>

          <p className="text-[12.5px] text-[#536A39] leading-snug">
            <strong className="text-[#263D12]">Note:</strong> {PREMIUM_NOTE}
          </p>
        </div>
      </section>

      {/* 5 Interactive 3D Flip Cards */}
      <section className="animate-stagger-2 bg-[#FFFFFF] border editorial-hairline rounded-[22px] p-5 sm:p-7 editorial-card-shadow">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4 mb-5 border-b editorial-hairline">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
              01. Core Building Blocks
            </div>
            <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold text-[#263D12] mt-0.5">
              Tap any card to <em className="italic text-[#628B2A]">flip it</em>
            </h2>
          </div>
          <span className="text-[12.5px] font-mono-num text-[#536A39]">
            5 terms • Zero jargon
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {FLIP_CARDS.map((card, idx) => {
            const isFlipped = Boolean(flipped[idx]);
            const CardIcon = card.Icon;
            return (
              <button
                key={card.frontTitle}
                type="button"
                onClick={() => toggleFlip(idx)}
                aria-pressed={isFlipped}
                className={`flip-card h-[196px] w-full text-left cursor-pointer border-0 bg-transparent p-0 ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                <div className="flip-inner">
                  {/* Front */}
                  <div className="flip-face rounded-[16px] p-4.5 flex flex-col justify-between border border-[#628B2A]/18 bg-gradient-to-br from-[#FFFFFF] to-[#FAFDF2] hover:border-[#8FB547] transition-colors">
                    <span className="w-10 h-10 rounded-[12px] bg-[#EFF8D2] text-[#628B2A] grid place-items-center border border-[#8FB547]/30">
                      <CardIcon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-editorial text-[18px] font-bold text-[#263D12] leading-snug">
                        {card.frontTitle}
                      </h3>
                      <p className="text-[13px] text-[#536A39] mt-0.5">{card.frontSub}</p>
                    </div>
                    <span className="text-[11px] font-mono-num uppercase tracking-[0.08em] text-[#8FB547]">
                      Tap to reveal ↻
                    </span>
                  </div>

                  {/* Back */}
                  <div className="flip-face flip-back rounded-[16px] p-4.5 flex flex-col justify-between border border-[#628B2A] bg-[#628B2A] text-[#EFF8D2]">
                    <span className="text-[10.5px] font-mono-num font-bold text-[#FFA900] uppercase tracking-[0.1em]">
                      {card.backTag}
                    </span>
                    <p className="text-[13px] leading-snug text-[#F5FDE0]">{card.backBody}</p>
                    <span className="text-[10.5px] font-mono-num opacity-75">Tap to flip back</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Everyday Analogy Interactive Lab + Finley the Options Fox */}
      <section className="animate-stagger-3 bg-[#EFF8D2] border-[1.5px] border-[#8FB547] rounded-[22px] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#628B2A]/18">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#628B2A]">
              02. Everyday Analogy — Try It Live
            </div>
            <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold text-[#263D12] mt-0.5">
              The Limited-Edition <em className="italic text-[#628B2A]">Sneaker Drop</em> Pass
            </h2>
          </div>

          <div
            role="group"
            aria-label="Analogy mode toggle"
            className="inline-flex bg-[#FFFFFF] border border-[#628B2A]/20 rounded-[12px] p-1 gap-1"
          >
            <button
              type="button"
              onClick={() => handleSelectAnalogyMode('call')}
              aria-pressed={isCall}
              className={`border-0 px-3.5 py-2 rounded-[9px] font-ui font-bold text-[12.5px] cursor-pointer transition-all ${
                isCall ? 'bg-[#628B2A] text-[#EFF8D2]' : 'bg-transparent text-[#536A39]'
              }`}
            >
              Call Pass (Buy @ $60)
            </button>
            <button
              type="button"
              onClick={() => handleSelectAnalogyMode('put')}
              aria-pressed={!isCall}
              className={`border-0 px-3.5 py-2 rounded-[9px] font-ui font-bold text-[12.5px] cursor-pointer transition-all ${
                !isCall ? 'bg-[#628B2A] text-[#EFF8D2]' : 'bg-transparent text-[#536A39]'
              }`}
            >
              Put Insurance (Sell @ $60)
            </button>
          </div>
        </div>

        <p className="text-[14.5px] text-[#536A39] max-w-4xl leading-relaxed">
          Imagine paying a small upfront reservation fee (
          <strong className="text-[#263D12]">premium</strong>) to lock in a sneaker price of{' '}
          <strong className="font-mono-num text-[#263D12]">$60</strong> (
          <strong className="text-[#263D12]">strike</strong>) until{' '}
          <strong className="font-mono-num text-[#263D12]">19 Feb 2027</strong> (
          <strong className="text-[#263D12]">expiry</strong>). Slide the future resale price below
          to watch <strong className="text-[#628B2A]">Finley the Options Fox</strong> react!
        </p>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-5 items-stretch">
          <div className="flex flex-col gap-3.5 justify-between">
            {/* Slider card */}
            <div className="bg-[#FAFDF2] border border-[#628B2A]/18 rounded-[16px] p-4.5">
              <div className="flex justify-between items-baseline gap-2 mb-2">
                <label
                  htmlFor="ana-slider"
                  className="font-bold text-[14px] text-[#263D12]"
                >
                  Sneaker Market Price on Expiry Day
                </label>
                <span className="font-mono-num text-[26px] font-bold text-[#628B2A]">
                  ${anaPrice.toFixed(2)}
                </span>
              </div>
              <input
                id="ana-slider"
                type="range"
                min={40}
                max={80}
                step={0.5}
                value={anaPrice}
                onChange={(e) => scheduleAnaPrice(parseFloat(e.target.value))}
                className="botanical-slider my-3"
              />
              <div className="flex justify-between text-[11.5px] font-mono-num text-[#536A39]">
                <span>$40 (Crash)</span>
                <span>$60 (Strike)</span>
                <span>$80 (Hype!)</span>
              </div>
            </div>

            {/* Live Reactive Finley the Options Fox */}
            <div
              className={`rounded-[16px] border-[1.5px] p-3.5 flex items-center gap-3.5 transition-colors duration-300 ${
                foxMood === 'max-profit'
                  ? 'bg-[#FFF3D1] border-[#FFA900]'
                  : foxMood === 'profit'
                    ? 'bg-[#E6F3C6] border-[#8FB547]'
                    : foxMood === 'breakeven'
                      ? 'bg-[#FAFDF2] border-[#FFA900]'
                      : 'bg-[#FCEAE4] border-[#D84F2A]'
              }`}
              aria-live="polite"
            >
              <div className="shrink-0 w-[96px] h-[96px] rounded-[14px] bg-[#FFFFFF]/85 border border-[#D8E7B4] grid place-items-center overflow-visible">
                <FinleyFoxMascot mood={foxMood} className="w-[90px] h-[90px]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="font-editorial font-bold text-[14.5px] text-[#263D12]">
                    Finley the Fox
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono-num uppercase tracking-wide font-bold ${
                      foxMood === 'max-profit' || foxMood === 'profit'
                        ? 'bg-[#628B2A] text-[#EFF8D2]'
                        : foxMood === 'breakeven'
                          ? 'bg-[#FFA900] text-[#263D12]'
                          : 'bg-[#D84F2A] text-[#FFFFFF]'
                    }`}
                  >
                    {foxMood === 'loss'
                      ? 'Walk Away Safe'
                      : foxMood === 'breakeven'
                        ? 'Break-Even'
                        : 'Golden Ticket!'}
                  </span>
                </div>
                <div
                  key={`${analogyMode}-${foxMood}-${profit}`}
                  className="bg-[#FFFFFF] border border-[#263D12]/14 rounded-[12px] px-3 py-2 text-[13px] font-semibold text-[#263D12] leading-snug animate-bubble-pop"
                >
                  {foxBubble}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#628B2A]/18 rounded-[16px] p-5 flex flex-col justify-between editorial-card-shadow">
            <div>
              <div
                className={`text-[11px] font-mono-num font-bold uppercase tracking-[0.1em] ${
                  isCall ? 'text-[#8FB547]' : 'text-[#D84F2A]'
                }`}
              >
                {isCall
                  ? 'NFLX $60 Call • Upfront Fee $4.90'
                  : 'NFLX $60 Put • Upfront Insurance $3.00'}
              </div>
              <h3
                className={`font-editorial text-[22px] font-bold mt-1.5 mb-2 ${
                  profit >= 0 ? 'text-[#628B2A]' : 'text-[#D84F2A]'
                }`}
              >
                {isCall
                  ? exercised
                    ? 'Use your pass! Buy at $60'
                    : 'Walk away — skip the deal'
                  : exercised
                    ? 'Use your insurance! Sell at $60'
                    : 'No crash — let insurance expire'}
              </h3>
              <p className="text-[14px] text-[#536A39] mb-4 leading-relaxed">
                {isCall
                  ? exercised
                    ? `Resale price is $${anaPrice.toFixed(2)}, so buying at $60 saves you $${payoff.toFixed(2)}. After your $4.90 fee, net profit is ${formatCurrency(profit, 'share', true)}.`
                    : `No point paying $60 when market price is $${anaPrice.toFixed(2)}. You let the pass expire and only lose your $4.90 upfront fee.`
                  : exercised
                    ? `Price dropped to $${anaPrice.toFixed(2)}, but your Put lets you sell at $60 for a $${payoff.toFixed(2)} payoff. Minus $3.00 fee = ${formatCurrency(profit, 'share', true)}.`
                    : `Market price is $${anaPrice.toFixed(2)} (at or above $60), so you don't need insurance. Your max loss is capped at the $3.00 upfront fee.`}
              </p>
            </div>
            <div>
              <div
                className={`px-4 py-3 rounded-[12px] border-[1.5px] font-mono-num font-bold text-[17px] flex justify-between items-center ${moodClass}`}
              >
                <span className="font-ui text-[13.5px] font-bold">Net Result (per share)</span>
                <span>{formatCurrency(profit, 'share', true)}</span>
              </div>
              <p className="text-[12px] text-[#536A39] mt-2.5">{MANDATORY_DISCLAIMER}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Fixed NFLX Option Prices Table */}
      <section className="animate-stagger-4 bg-[#FFFFFF] border editorial-hairline rounded-[22px] p-5 sm:p-7 editorial-card-shadow">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4 mb-4 border-b editorial-hairline">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
              03. Single Source of Truth
            </div>
            <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold text-[#263D12] mt-0.5">
              Our Fixed Netflix <em className="italic text-[#628B2A]">(NFLX)</em> Option Prices
            </h2>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-mono-num font-semibold bg-[#FAFDF2] border border-[#628B2A]/20 text-[#263D12]">
            S₀ = ${NFLX_DATA.spotPrice.toFixed(2)} • Expiry {NFLX_DATA.expiryDate}
          </span>
        </div>

        <div className="overflow-x-auto rounded-[15px] border border-[#628B2A]/20">
          <table className="w-full text-left border-collapse text-[13.5px] bg-[#FFFFFF]">
            <thead>
              <tr className="bg-[#EFF8D2] text-[#628B2A] font-ui font-bold">
                <th className="py-3 px-4 border-b border-[#628B2A]/18">Strike Price (K)</th>
                <th className="py-3 px-4 border-b border-[#628B2A]/18">
                  Call Premium (per share)
                </th>
                <th className="py-3 px-4 border-b border-[#628B2A]/18">
                  Call Premium (1 contract = 100)
                </th>
                <th className="py-3 px-4 border-b border-[#628B2A]/18">
                  Put Premium (per share)
                </th>
                <th className="py-3 px-4 border-b border-[#628B2A]/18">
                  Put Premium (1 contract = 100)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F1CF] font-mono-num">
              {NFLX_DATA.chain.map((row) => (
                <tr key={row.strike} className="hover:bg-[#FAFDF2] transition-colors">
                  <td className="py-3 px-4 font-bold text-[#263D12]">${row.strike.toFixed(2)}</td>
                  <td className="py-3 px-4">${row.call.toFixed(2)}</td>
                  <td className="py-3 px-4">${(row.call * 100).toFixed(0)}</td>
                  <td className="py-3 px-4">${row.put.toFixed(2)}</td>
                  <td className="py-3 px-4">${(row.put * 100).toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 pt-4 border-t editorial-hairline flex flex-wrap justify-between items-center gap-3">
          <span className="text-[13px] text-[#536A39]">{MANDATORY_DISCLAIMER}</span>
          <button
            type="button"
            onClick={onCompleteAndContinue}
            className="border-0 bg-[#628B2A] text-[#EFF8D2] font-ui font-bold text-[14.5px] px-5 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_20px_rgba(98, 139, 42,0.22)] hover:-translate-y-0.5 transition-all"
          >
            {isCompleted
              ? 'Continue to Bull Call Spread →'
              : 'Complete Lesson 1 (+50 XP) → Bull Call Spread'}
          </button>
        </div>
      </section>
    </div>
  );
};
