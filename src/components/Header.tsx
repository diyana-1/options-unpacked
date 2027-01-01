import React from 'react';
import { BookOpen, Zap } from 'lucide-react';
import { LESSON_TABS, type LessonId } from '../data/optionsData';

interface HeaderProps {
  activeLesson: LessonId;
  completedLessons: LessonId[];
  totalXp: number;
  onSelectLesson: (lesson: LessonId) => void;
  onOpenGlossary: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeLesson,
  completedLessons,
  totalXp,
  onSelectLesson,
  onOpenGlossary,
}) => {
  const completedCount = completedLessons.length;
  const progressPct = Math.max(20, (completedCount / 5) * 100);

  return (
    <>
      {/* Editorial Masthead Bar */}
      <div className="bg-[#628B2A] text-[#EFF8D2] border-b border-[#263D12]/20">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-mono-num uppercase tracking-[0.14em]">
          <span>ISSUE NO. 01 • NETFLIX (NFLX) OPTIONS GUIDE • 5-MIN READS</span>
          <span className="hidden sm:inline text-[#FFA900]">
            S₀ = $61.53 &nbsp;·&nbsp; EXPIRY 19 FEB 2027
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-[rgba(250,253,242,0.97)] border-b editorial-hairline">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Editorial Brand */}
          <button
            type="button"
            onClick={() => onSelectLesson(1)}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:rounded-lg group"
            aria-label="Options Unpacked home"
          >
            <span className="w-[36px] h-[36px] rounded-[11px] bg-[#628B2A] text-[#EFF8D2] grid place-items-center text-[15px] font-extrabold font-editorial italic shadow-[0_4px_10px_rgba(98, 139, 42,0.22)] shrink-0 group-hover:scale-105 transition-transform">
              OU
            </span>
            <div className="leading-none">
              <span className="font-editorial font-bold text-[19px] text-[#263D12] whitespace-nowrap block">
                Options <em className="italic text-[#628B2A]">Unpacked</em>
              </span>
              <span className="hidden sm:block text-[10px] font-mono-num uppercase tracking-[0.12em] text-[#536A39] mt-0.5">
                Modern Visual Field Guide
              </span>
            </div>
          </button>

          {/* HUD Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-semibold bg-[#FFFFFF] border border-[#628B2A]/20 text-[#263D12] font-mono-num whitespace-nowrap"
              aria-label={`Lessons completed ${completedCount} of 5`}
            >
              {completedCount}/5 Done
            </span>
            <span
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-bold bg-[#FFF3D1] border border-[#FFA900] text-[#8A5200] font-mono-num whitespace-nowrap"
              aria-label={`${totalXp} XP earned`}
            >
              <Zap className="w-3.5 h-3.5 fill-[#FFA900] text-[#8A5200]" aria-hidden="true" />
              {totalXp} XP
            </span>
            <button
              type="button"
              onClick={onOpenGlossary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold bg-[#EFF8D2] border border-[#8FB547] text-[#628B2A] hover:bg-[#E6F3C6] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              aria-label="Open Quick Glossary"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quick Glossary</span>
            </button>
          </div>
        </div>

        {/* Gradient progress track */}
        <div className="h-[3px] bg-[#EFF8D2] w-full">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #628B2A, #8FB547, #FFA900)',
            }}
          />
        </div>
      </header>

      {/* 5-Lesson Stepper Tabs */}
      <nav aria-label="Course Lessons" className="w-full max-w-[1120px] mx-auto px-4 sm:px-5 pt-4">
        <div className="w-full grid grid-cols-[repeat(5,minmax(100px,1fr))] sm:grid-cols-5 gap-2 bg-[#EFF8D2]/85 p-1.5 rounded-[16px] border border-[#628B2A]/18 overflow-x-auto no-scrollbar">
          {LESSON_TABS.map((tab) => {
            const isActive = activeLesson === tab.id;
            const isDone = completedLessons.includes(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectLesson(tab.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`border-0 font-ui font-bold text-[13px] py-2.5 px-2.5 rounded-[12px] cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#628B2A] text-[#EFF8D2] shadow-[0_6px_16px_rgba(98, 139, 42,0.24)] -translate-y-[1px]'
                    : 'bg-transparent text-[#536A39] hover:text-[#628B2A] hover:bg-[#FFFFFF]/70'
                }`}
              >
                <span
                  className={`w-[22px] h-[22px] rounded-[7px] grid place-items-center text-[11.5px] font-mono-num shrink-0 ${
                    isActive
                      ? 'bg-[#FFA900] text-[#263D12] font-bold'
                      : 'bg-[#628B2A]/14 text-[#628B2A]'
                  }`}
                >
                  {tab.id}
                </span>
                <span>{tab.shortLabel}</span>
                {isDone && (
                  <span
                    className={`w-[7px] h-[7px] rounded-full shrink-0 ${
                      isActive ? 'bg-[#FFA900]' : 'bg-[#8FB547]'
                    }`}
                    aria-label="completed"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
