import React, { useState } from 'react';
import { Swords } from 'lucide-react';
import { MANDATORY_DISCLAIMER } from '../data/optionsData';
import { QuestArena } from './QuestArena';
import { RoadmapBadgeSvg } from './ReactiveMascots';

interface Lesson5QuestProps {
  questBestScore: number | null;
  onCompleteQuest: (firstTryScore: number, wallet: number) => void;
}

const ROADMAP: Array<{
  stage: string;
  kind: 'dummy' | 'bull' | 'bear' | 'butterfly' | 'dragon';
  title: string;
  desc: string;
  boss?: boolean;
}> = [
  { stage: 'Round 01', kind: 'dummy', title: 'Training Dummy', desc: 'Call vs. Put basics → Unlock Lv.1 Wooden Blade' },
  { stage: 'Round 02', kind: 'bull', title: 'Rising Bull', desc: 'Bull Call Spread challenge → Lv.2 Steel Blade' },
  { stage: 'Round 03', kind: 'bear', title: 'Falling Bear', desc: 'Bear Put Spread challenge → Lv.3 Silver Blade' },
  { stage: 'Round 04', kind: 'butterfly', title: 'Calm Butterfly', desc: 'Long Call Butterfly challenge → Lv.4 Golden Blade' },
  {
    stage: 'Rounds 05–06 • Boss',
    kind: 'dragon',
    title: 'Expiry Storm Dragon',
    desc: 'Final Boss: Strategy & risk showdown!',
    boss: true,
  },
];

export const Lesson5Quest: React.FC<Lesson5QuestProps> = ({
  questBestScore,
  onCompleteQuest,
}) => {
  const [arenaOpen, setArenaOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Editorial Mission Briefing Hero */}
      <section
        className="animate-stagger-1 text-[#FFFFFF] rounded-[24px] p-8 sm:p-11 text-center border-[1.5px] border-[#263D12]/20 editorial-card-shadow"
        style={{ background: 'linear-gradient(140deg, #628B2A 0%, #7EA63C 100%)' }}
      >
        <span className="inline-flex items-center bg-[#EFF8D2]/14 border border-[#EFF8D2]/32 text-[#FFA900] px-3 py-1 rounded-full text-[11px] font-mono-num uppercase tracking-[0.14em]">
          Lesson 05 / 05 • Interactive 2D Boss Battle
        </span>
        <h1 className="font-editorial text-[32px] sm:text-[46px] font-bold leading-[1.06] mt-3.5 mb-3 max-w-[18ch] mx-auto">
          Options Quest: Tame the <em className="italic font-semibold text-[#FFA900]">3 Beasts</em>{' '}
          &amp; Defeat the Dragon
        </h1>
        <p className="max-w-[58ch] mx-auto text-[#EAF9C4] text-[15.5px] leading-relaxed mb-7">
          Think you've mastered Netflix (NFLX) options? Put your skills to the test! Crack 6 real
          payoff and risk challenges in the blocky meadow to recruit Bully, Berry &amp; Pip,
          upgrade to full Golden Knight armor, and dodge dragon fire to defeat the Expiry Storm
          Dragon before your 3 hearts run out.
        </p>
        <button
          type="button"
          onClick={() => setArenaOpen(true)}
          className="inline-flex items-center justify-center gap-2.5 border-0 bg-[#FFA900] text-[#263D12] font-ui font-extrabold text-[16px] sm:text-[17px] px-8 py-4 rounded-[16px] cursor-pointer animate-pulse-glow hover:-translate-y-0.5 transition-transform"
        >
          <Swords className="w-5 h-5" aria-hidden="true" />
          <span>START MISSION — ENTER FULLSCREEN ARENA</span>
        </button>
        <p className="mt-4 text-[12.5px] font-mono-num text-[#E4F4B3]">
          WASD / Arrows · Tap to walk · Spacebar to Dash-Slash
        </p>
      </section>

      {/* 6-Round Roadmap + Lecturer Review Accordion */}
      <section className="animate-stagger-2 bg-[#FFFFFF] border editorial-hairline rounded-[22px] p-5 sm:p-7 editorial-card-shadow">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-5 border-b editorial-hairline">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
              Quest Progression
            </div>
            <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold text-[#263D12] mt-0.5">
              6 Rounds • <em className="italic text-[#628B2A]">Every Answer</em> Explained
            </h2>
          </div>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-mono-num font-bold bg-[#FFF3D1] border border-[#FFA900] text-[#8A5200]">
            {questBestScore === null
              ? 'Best Score: Not played yet'
              : `Best Score: ${questBestScore}/6 First-Try`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {ROADMAP.map((card) => (
            <div
              key={card.title}
              className={`rounded-[16px] p-4 text-center border transition-transform hover:-translate-y-0.5 flex flex-col items-center ${
                card.boss
                  ? 'border-[#D84F2A] bg-[#FCEAE4]'
                  : 'border-[#628B2A]/18 bg-[#FAFDF2]'
              }`}
            >
              <div
                className={`text-[10.5px] font-mono-num font-bold uppercase tracking-[0.08em] ${
                  card.boss ? 'text-[#D84F2A]' : 'text-[#8FB547]'
                }`}
              >
                {card.stage}
              </div>
              <div className="my-2.5 w-16 h-16 rounded-[14px] bg-[#FFFFFF] border border-[#D8E7B4] grid place-items-center">
                <RoadmapBadgeSvg kind={card.kind} className="w-14 h-14" />
              </div>
              <h4
                className={`font-editorial text-[16px] font-bold ${
                  card.boss ? 'text-[#D84F2A]' : 'text-[#263D12]'
                }`}
              >
                {card.title}
              </h4>
              <p className="text-[12.5px] text-[#536A39] mt-1 leading-snug">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t editorial-hairline flex flex-wrap justify-between items-center gap-3">
          <span className="text-[13px] text-[#536A39]">{MANDATORY_DISCLAIMER}</span>
          <button
            type="button"
            onClick={() => setArenaOpen(true)}
            className="inline-flex items-center gap-2 border-0 bg-[#628B2A] text-[#EFF8D2] font-ui font-bold text-[14.5px] px-5 py-3 rounded-[14px] cursor-pointer shadow-[0_8px_20px_rgba(98, 139, 42,0.22)] hover:-translate-y-0.5 transition-all"
          >
            <Swords className="w-4 h-4" aria-hidden="true" />
            <span>Launch Fullscreen Options Quest</span>
          </button>
        </div>
      </section>

      <QuestArena
        isOpen={arenaOpen}
        onClose={() => setArenaOpen(false)}
        onVictory={onCompleteQuest}
      />
    </div>
  );
};
