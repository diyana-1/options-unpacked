import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  MANDATORY_DISCLAIMER,
  StrategySpec,
  UnitMode,
} from '../data/optionsData';
import { evaluateStrategy, formatCurrency } from '../utils/optionsMath';
import { PayoffChart } from './PayoffChart';
import { RoadmapBadgeSvg, StrategyMascotPanel } from './ReactiveMascots';

interface StrategyLessonProps {
  strategy: StrategySpec;
  unit: UnitMode;
  onChangeUnit: (unit: UnitMode) => void;
  isCompleted: boolean;
  onCompleteAndContinue: () => void;
  nextLabel: string;
}

export const StrategyLesson: React.FC<StrategyLessonProps> = ({
  strategy,
  unit,
  onChangeUnit,
  isCompleted,
  onCompleteAndContinue,
  nextLabel,
}) => {
  const [simPrice, setSimPrice] = useState(strategy.defaultSimPrice);
  const sliderRafRef = useRef<number | null>(null);
  const pendingPriceRef = useRef<number | null>(null);

  const scheduleSimPrice = useCallback((nextVal: number) => {
    pendingPriceRef.current = nextVal;
    if (sliderRafRef.current === null) {
      sliderRafRef.current = window.requestAnimationFrame(() => {
        sliderRafRef.current = null;
        if (pendingPriceRef.current !== null) {
          setSimPrice(pendingPriceRef.current);
        }
      });
    }
  }, []);

  useEffect(() => {
    setSimPrice(strategy.defaultSimPrice);
  }, [strategy.id, strategy.defaultSimPrice]);

  useEffect(() => {
    return () => {
      if (sliderRafRef.current !== null) {
        window.cancelAnimationFrame(sliderRafRef.current);
        sliderRafRef.current = null;
      }
    };
  }, []);

  const evalRes = evaluateStrategy(strategy.id, simPrice);
  const unitLabel = unit === 'share' ? 'Per Share' : 'Per Contract (100 shares)';
  const suffix = unit === 'share' ? ' / share' : ' / contract';
  const hasLeg3 = strategy.id === 'butterfly';

  const viewPillClass =
    strategy.marketTone === 'bullish'
      ? 'bg-[#EFF8D2] text-[#628B2A]'
      : strategy.marketTone === 'bearish'
        ? 'bg-[#D84F2A] text-[#FFFFFF]'
        : 'bg-[#FFA900] text-[#263D12]';

  const moodClass =
    evalRes.outcome === 'profit'
      ? 'bg-[#E6F3C6] text-[#628B2A] border-[#8FB547]'
      : evalRes.outcome === 'loss'
        ? 'bg-[#FCEAE4] text-[#D84F2A] border-[#D84F2A]'
        : 'bg-[#FFF3D1] text-[#8A5200] border-[#FFA900]';

  const sampleHeaders = evaluateStrategy(strategy.id, 60).legs.map((l) =>
    l.label.replace(/^Leg \d+: /, '')
  );

  return (
    <div key={strategy.id} className="space-y-6">
      {/* Editorial Strategy Header */}
      <section className="animate-stagger-1 bg-[#628B2A] text-[#FFFFFF] rounded-[24px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5 border-[1.5px] border-[#263D12]/20 editorial-card-shadow">
        <div className="flex items-center gap-4">
          <div className="w-[74px] h-[74px] rounded-[20px] bg-[#EFF8D2] border-2 border-[#FFFFFF]/60 grid place-items-center shrink-0 shadow-[0_8px_18px_rgba(38, 61, 18,0.22)]">
            <RoadmapBadgeSvg kind={strategy.animal} className="w-[62px] h-[62px]" />
          </div>
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold uppercase tracking-wider ${viewPillClass}`}
              >
                {strategy.marketView}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold uppercase tracking-wider bg-[#FFFFFF]/15 text-[#EFF8D2] border border-[#EFF8D2]/30">
                Net Debit
              </span>
            </div>
            <h1 className="font-editorial text-[28px] sm:text-[40px] font-bold leading-[1.06]">
              Lesson 0{strategy.lessonId}:{' '}
              <em className="italic font-semibold text-[#FFA900]">{strategy.name}</em>
            </h1>
            <p className="text-[#E4F4B3] text-[14.5px] sm:text-[15px] mt-1.5 max-w-[56ch] leading-relaxed">
              {strategy.intro}
            </p>
          </div>
        </div>

        {/* Unit Toggle */}
        <div
          role="group"
          aria-label="Unit Mode Toggle"
          className="inline-flex bg-[#FFFFFF] border border-[#628B2A]/20 rounded-[12px] p-1 gap-1 shadow-sm"
        >
          <button
            type="button"
            onClick={() => onChangeUnit('share')}
            aria-pressed={unit === 'share'}
            className={`border-0 px-3.5 py-2 rounded-[9px] font-ui font-bold text-[12.5px] cursor-pointer transition-all ${
              unit === 'share' ? 'bg-[#628B2A] text-[#EFF8D2]' : 'bg-transparent text-[#536A39]'
            }`}
          >
            Per Share
          </button>
          <button
            type="button"
            onClick={() => onChangeUnit('contract')}
            aria-pressed={unit === 'contract'}
            className={`border-0 px-3.5 py-2 rounded-[9px] font-ui font-bold text-[12.5px] cursor-pointer transition-all ${
              unit === 'contract' ? 'bg-[#628B2A] text-[#EFF8D2]' : 'bg-transparent text-[#536A39]'
            }`}
          >
            Per Contract (×100)
          </button>
        </div>
      </section>

      {/* 3-Step Build Guide */}
      <section className="animate-stagger-2 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {strategy.steps.map((step) => (
          <div
            key={step.stepNumber}
            className="bg-[#FFFFFF] border editorial-hairline rounded-[16px] p-5 transition-all hover:-translate-y-0.5 hover:border-[#8FB547] editorial-card-shadow"
          >
            <span className="inline-block font-mono-num font-bold text-[11px] uppercase tracking-[0.1em] bg-[#EFF8D2] text-[#628B2A] px-2.5 py-0.5 rounded-full mb-2.5">
              Step 0{step.stepNumber}
            </span>
            <h4 className="font-editorial text-[18px] font-bold text-[#263D12] mb-1">
              {step.title}
            </h4>
            <p className="text-[13.5px] text-[#536A39] leading-snug">{step.description}</p>
          </div>
        ))}
      </section>

      {/* Worked Example + Side-by-Side Maximum Loss Guardrail */}
      <section className="animate-stagger-3 grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-4.5 items-stretch">
        <div className="bg-[#FFFFFF] border editorial-hairline rounded-[22px] p-5 sm:p-6 editorial-card-shadow">
          <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
            Worked Netflix (NFLX) Summary
          </div>
          <h2 className="font-editorial text-[22px] sm:text-[25px] font-bold text-[#263D12] mt-0.5">
            Exact Key Numbers{' '}
            <em className="italic text-[#628B2A]">
              ({unit === 'share' ? 'Per Share' : 'Per Contract'})
            </em>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <div className="bg-[#FAFDF2] border border-[#628B2A]/16 rounded-[12px] p-4">
              <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase tracking-[0.08em]">
                Net Cost (Debit)
              </div>
              <div
                key={`cost-${unit}`}
                className="font-mono-num text-[24px] font-bold text-[#263D12] mt-1 animate-number-pop"
              >
                {formatCurrency(strategy.netCostPerShare, unit)}
              </div>
              <div className="text-[12px] text-[#536A39]">Paid upfront</div>
            </div>

            <div className="bg-[#FAFDF2] border border-[#628B2A]/16 rounded-[12px] p-4">
              <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase tracking-[0.08em]">
                Maximum Profit
              </div>
              <div
                key={`mp-${unit}`}
                className="font-mono-num text-[24px] font-bold text-[#628B2A] mt-1 animate-number-pop"
              >
                {formatCurrency(strategy.maxProfitPerShare, unit, true)}
              </div>
              <div className="text-[12px] text-[#536A39]">{strategy.maxProfitCondition}</div>
            </div>

            <div className="bg-[#FAFDF2] border border-[#628B2A]/16 rounded-[12px] p-4">
              <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase tracking-[0.08em]">
                Break-Even Point{strategy.breakEvens.length > 1 ? 's' : ''}
              </div>
              <div className="font-mono-num text-[22px] font-bold text-[#8A5200] mt-1">
                {strategy.breakEvens.map((b) => `$${b.toFixed(2)}`).join(' & ')}
              </div>
              <div className="text-[12px] text-[#536A39]">Exact $0.00 profit</div>
            </div>

            <div className="bg-[#FAFDF2] border border-[#628B2A]/16 rounded-[12px] p-4">
              <div className="text-[11px] font-mono-num font-bold text-[#536A39] uppercase tracking-[0.08em]">
                Expiry &amp; Spot
              </div>
              <div className="font-mono-num text-[17px] font-bold text-[#263D12] mt-1.5">
                19 Feb 2027
              </div>
              <div className="text-[12px] text-[#536A39] font-mono-num">NFLX S₀ = $61.53</div>
            </div>
          </div>
        </div>

        {/* Coral Maximum Loss Guardrail Card */}
        <div className="bg-[#FCEAE4] border-[1.5px] border-[#D84F2A] rounded-[22px] p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-[#D84F2A] text-[#FFFFFF] font-mono-num font-bold text-[11px] px-2.5 py-1 rounded-full uppercase tracking-[0.08em]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Maximum Loss Guardrail
            </span>
            <div
              key={`ml-${unit}`}
              className="font-mono-num text-[34px] font-bold text-[#D84F2A] leading-tight mt-3 animate-number-pop"
            >
              {formatCurrency(-strategy.maxLossPerShare, unit)}
              <span className="text-[17px] font-medium">{suffix}</span>
            </div>
            <div className="text-[13px] font-bold text-[#D84F2A] mb-2.5">
              {strategy.maxLossCondition}
            </div>
            <p className="text-[13.5px] text-[#7C2B14] leading-relaxed">{strategy.guardrailText}</p>
          </div>
          <div className="text-[12px] font-semibold text-[#536A39] pt-2.5 border-t border-dashed border-[#D84F2A]/35">
            {MANDATORY_DISCLAIMER}
          </div>
        </div>
      </section>

      {/* Interactive Simulator + Live Reactive Mascot + Profit Diagram + Reference Table + Piecewise Formulas */}
      <section className="animate-stagger-4 bg-[#FFFFFF] border editorial-hairline rounded-[22px] p-5 sm:p-7 editorial-card-shadow">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4 mb-5 border-b editorial-hairline">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
              Interactive Payoff Lab
            </div>
            <h2 className="font-editorial text-[23px] sm:text-[27px] font-bold text-[#263D12] mt-0.5">
              Move NFLX Expiry Price <em className="italic text-[#628B2A]">(S<sub>T</sub>)</em> &amp;
              Watch Profit Change
            </h2>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-mono-num font-semibold bg-[#FAFDF2] border border-[#628B2A]/20 text-[#263D12]">
            {unitLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[0.98fr_1.22fr] gap-5 items-start">
          {/* Left Column: Live Reactive Mascot + Slider & Breakdown */}
          <div className="space-y-4">
            <StrategyMascotPanel
              animal={strategy.animal}
              profitPerShare={evalRes.profitPerShare}
              maxProfitPerShare={strategy.maxProfitPerShare}
              maxLossPerShare={strategy.maxLossPerShare}
              unit={unit}
            />

            <div className="bg-[#FAFDF2] border border-[#628B2A]/18 rounded-[16px] p-4.5">
              <div className="flex justify-between items-baseline mb-1.5">
                <label
                  htmlFor={`slider-${strategy.id}`}
                  className="font-bold text-[13.5px] text-[#263D12]"
                >
                  NFLX Price at Expiry (S<sub>T</sub>)
                </label>
                <span className="font-mono-num text-[26px] font-bold text-[#628B2A]">
                  ${simPrice.toFixed(2)}
                </span>
              </div>
              <input
                id={`slider-${strategy.id}`}
                type="range"
                min={40}
                max={80}
                step={0.05}
                value={simPrice}
                onChange={(e) => scheduleSimPrice(parseFloat(e.target.value))}
                className="botanical-slider my-3"
              />

              {/* Preset quick-jump pills */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {strategy.presets.map((p) => {
                  const isActive = Math.abs(simPrice - p.val) < 0.01;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setSimPrice(p.val)}
                      className={`border font-mono-num text-[11.5px] font-bold px-2.5 py-1 rounded-[8px] cursor-pointer transition-all ${
                        isActive
                          ? p.isBe
                            ? 'bg-[#FFA900] text-[#263D12] border-[#FFA900]'
                            : 'bg-[#628B2A] text-[#EFF8D2] border-[#628B2A]'
                          : p.isBe
                            ? 'bg-[#FFF3D1] text-[#8A5200] border-[#FFA900] hover:bg-[#FFA900]/30'
                            : 'bg-[#FFFFFF] text-[#263D12] border-[#628B2A]/22 hover:bg-[#628B2A] hover:text-[#EFF8D2]'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Live Breakdown */}
              <div
                key={`bd-${unit}`}
                className="flex flex-col gap-2 border-t border-dashed border-[#628B2A]/25 pt-3 text-[13.5px]"
              >
                {evalRes.legs.map((leg) => (
                  <div key={leg.label} className="flex justify-between items-center gap-2">
                    <span className="text-[#536A39]">{leg.label}</span>
                    <strong className="font-mono-num text-[#263D12] animate-number-pop">
                      {formatCurrency(leg.payoffPerShare, unit)}
                    </strong>
                  </div>
                ))}
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#536A39]">Total Payoff Π(S<sub>T</sub>)</span>
                  <strong className="font-mono-num text-[#263D12] animate-number-pop">
                    {formatCurrency(evalRes.totalPayoffPerShare, unit)}
                  </strong>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#536A39]">Minus Upfront Net Cost</span>
                  <strong className="font-mono-num text-[#D84F2A] animate-number-pop">
                    {formatCurrency(-evalRes.netCostPerShare, unit)}
                  </strong>
                </div>

                <div
                  className={`mt-1.5 px-4 py-3 rounded-[12px] border-[1.5px] font-mono-num font-bold text-[17px] flex justify-between items-center ${moodClass}`}
                >
                  <span className="font-ui text-[13.5px] font-bold">Final Profit / Loss</span>
                  <span key={`pl-${unit}`} className="animate-number-pop">
                    {formatCurrency(evalRes.profitPerShare, unit, true)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Profit Diagram SVG */}
          <PayoffChart
            strategy={strategy}
            simPrice={simPrice}
            unit={unit}
            onChangeSimPrice={scheduleSimPrice}
          />
        </div>

        {/* Verified Profit/Loss Table */}
        <div className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="font-editorial text-[19px] font-bold text-[#263D12]">
              Verified Profit/Loss Table{' '}
              <span className="font-ui text-[12.5px] font-normal text-[#536A39]">
                (Click any row to jump slider)
              </span>
            </h3>
          </div>
          <div className="overflow-x-auto rounded-[15px] border border-[#628B2A]/20">
            <table className="w-full text-left border-collapse text-[13px] bg-[#FFFFFF]">
              <thead>
                <tr className="bg-[#EFF8D2] text-[#628B2A] font-ui font-bold">
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">S<sub>T</sub></th>
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">
                    {sampleHeaders[0]}
                  </th>
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">
                    {sampleHeaders[1]}
                  </th>
                  {hasLeg3 && (
                    <th className="py-3 px-3.5 border-b border-[#628B2A]/18">
                      {sampleHeaders[2]}
                    </th>
                  )}
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">Total Payoff</th>
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">Net Cost</th>
                  <th className="py-3 px-3.5 border-b border-[#628B2A]/18">Profit / Loss</th>
                </tr>
              </thead>
              <tbody key={`tb-${unit}`} className="divide-y divide-[#E8F1CF] font-mono-num">
                {strategy.referencePrices.map((pt) => {
                  const res = evaluateStrategy(strategy.id, pt);
                  const isBe = strategy.breakEvens.includes(pt);
                  const cls =
                    res.outcome === 'profit'
                      ? 'text-[#628B2A] font-bold'
                      : res.outcome === 'loss'
                        ? 'text-[#D84F2A] font-bold'
                        : 'text-[#8A5200] font-bold';
                  return (
                    <tr
                      key={pt}
                      onClick={() => setSimPrice(pt)}
                      className={`cursor-pointer transition-colors ${
                        isBe ? 'bg-[#FFF3D1] font-bold' : 'hover:bg-[#FAFDF2]'
                      }`}
                    >
                      <td className="py-2.5 px-3.5">
                        <strong>${pt.toFixed(2)}</strong>
                        {isBe ? ' (BE)' : ''}
                      </td>
                      <td className="py-2.5 px-3.5">
                        {formatCurrency(res.legs[0].payoffPerShare, unit)}
                      </td>
                      <td className="py-2.5 px-3.5">
                        {formatCurrency(res.legs[1].payoffPerShare, unit)}
                      </td>
                      {hasLeg3 && (
                        <td className="py-2.5 px-3.5">
                          {formatCurrency(res.legs[2].payoffPerShare, unit)}
                        </td>
                      )}
                      <td className="py-2.5 px-3.5">
                        {formatCurrency(res.totalPayoffPerShare, unit)}
                      </td>
                      <td className="py-2.5 px-3.5">
                        {formatCurrency(-res.netCostPerShare, unit)}
                      </td>
                      <td className={`py-2.5 px-3.5 animate-number-pop ${cls}`}>
                        {formatCurrency(res.profitPerShare, unit, true)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collapsible Piecewise Payoff & Profit Formulas */}
        <details className="mt-4 bg-[#FAFDF2] border border-[#628B2A]/18 rounded-[15px] px-4.5 py-3.5">
          <summary className="cursor-pointer font-editorial font-bold text-[#628B2A] text-[16px]">
            Peek at the Piecewise Payoff Π(S<sub>T</sub>) &amp; Profit P(S<sub>T</sub>) Formulas
          </summary>
          <div className="mt-3.5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="bg-[#FFFFFF] border border-[#628B2A]/16 rounded-[12px] p-4">
              <h5 className="text-[#628B2A] font-ui font-bold text-[13.5px] mb-2">
                Payoff Function Π(S<sub>T</sub>) — Before Cost
              </h5>
              {strategy.piecewisePayoff.map(([cond, expr]) => (
                <div
                  key={cond}
                  className="flex justify-between gap-2 py-1.5 border-b last:border-b-0 border-dashed border-[#E8F1CF] font-mono-num text-[12.5px]"
                >
                  <span>{cond}</span>
                  <strong>{expr}</strong>
                </div>
              ))}
            </div>
            <div className="bg-[#FFFFFF] border border-[#628B2A]/16 rounded-[12px] p-4">
              <h5 className="text-[#628B2A] font-ui font-bold text-[13.5px] mb-2">
                Profit Function P(S<sub>T</sub>) — After Net Cost
              </h5>
              {strategy.piecewiseProfit.map(([cond, expr]) => (
                <div
                  key={cond}
                  className="flex justify-between gap-2 py-1.5 border-b last:border-b-0 border-dashed border-[#E8F1CF] font-mono-num text-[12.5px]"
                >
                  <span>{cond}</span>
                  <strong>{expr}</strong>
                </div>
              ))}
            </div>
          </div>
        </details>

        <div className="mt-5 pt-4 border-t editorial-hairline flex flex-wrap justify-between items-center gap-3">
          <span className="text-[13px] text-[#536A39]">{MANDATORY_DISCLAIMER}</span>
          <button
            type="button"
            onClick={onCompleteAndContinue}
            className="border-0 bg-[#628B2A] text-[#EFF8D2] font-ui font-bold text-[14.5px] px-5 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_20px_rgba(98, 139, 42,0.22)] hover:-translate-y-0.5 transition-all"
          >
            {isCompleted
              ? `Continue to ${nextLabel} →`
              : `Complete Lesson ${strategy.lessonId} (+50 XP) → ${nextLabel}`}
          </button>
        </div>
      </section>
    </div>
  );
};
