import React, { useState, useEffect, useCallback } from 'react';
import { LessonId, STRATEGY_SPECS, UnitMode } from './data/optionsData';
import { calculateTotalXp } from './utils/optionsMath';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { Lesson1Basics } from './components/Lesson1Basics';
import { StrategyLesson } from './components/StrategyLesson';
import { Lesson5Quest } from './components/Lesson5Quest';

const STORAGE_KEY = 'options-unpacked-progress-v2';

interface SavedProgress {
  completedLessons: LessonId[];
  questXp: number;
  questBestScore: number | null;
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLessons: [], questXp: 0, questBestScore: null };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const completed = Array.isArray(parsed.completedLessons)
      ? parsed.completedLessons.filter((n): n is LessonId => [1, 2, 3, 4, 5].includes(n))
      : [];
    const questXp =
      typeof parsed.questXp === 'number' ? Math.max(0, Math.min(300, parsed.questXp)) : 0;
    const questBestScore =
      typeof parsed.questBestScore === 'number'
        ? Math.max(0, Math.min(6, parsed.questBestScore))
        : null;
    return { completedLessons: completed, questXp, questBestScore };
  } catch {
    return { completedLessons: [], questXp: 0, questBestScore: null };
  }
}

export default function App() {
  const [activeLesson, setActiveLesson] = useState<LessonId>(1);
  const [unitByStrategy, setUnitByStrategy] = useState<Record<'bull-call' | 'bear-put' | 'butterfly', UnitMode>>({
    'bull-call': 'share',
    'bear-put': 'share',
    butterfly: 'share',
  });
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [progress, setProgress] = useState<SavedProgress>(() => loadSavedProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleSelectLesson = useCallback((lesson: LessonId) => {
    setActiveLesson(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCompleteAndContinue = useCallback(
    (lesson: LessonId) => {
      setProgress((prev) => ({
        ...prev,
        completedLessons: prev.completedLessons.includes(lesson)
          ? prev.completedLessons
          : [...prev.completedLessons, lesson],
      }));
      if (lesson < 5) {
        handleSelectLesson((lesson + 1) as LessonId);
      }
    },
    [handleSelectLesson]
  );

  const handleCompleteQuest = useCallback((firstTryScore: number) => {
    setProgress((prev) => ({
      completedLessons: prev.completedLessons.includes(5)
        ? prev.completedLessons
        : [...prev.completedLessons, 5],
      questXp: 300,
      questBestScore:
        prev.questBestScore === null
          ? firstTryScore
          : Math.max(prev.questBestScore, firstTryScore),
    }));
  }, []);

  const totalXp = calculateTotalXp(progress.completedLessons, progress.questXp);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFDF2] text-[#263D12]">
      <Header
        activeLesson={activeLesson}
        completedLessons={progress.completedLessons}
        totalXp={totalXp}
        onSelectLesson={handleSelectLesson}
        onOpenGlossary={() => setGlossaryOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-5 pt-5 pb-12">
        {activeLesson === 1 && (
          <Lesson1Basics
            isCompleted={progress.completedLessons.includes(1)}
            onCompleteAndContinue={() => handleCompleteAndContinue(1)}
          />
        )}

        {activeLesson === 2 && (
          <StrategyLesson
            strategy={STRATEGY_SPECS['bull-call']}
            unit={unitByStrategy['bull-call']}
            onChangeUnit={(u) => setUnitByStrategy((p) => ({ ...p, 'bull-call': u }))}
            isCompleted={progress.completedLessons.includes(2)}
            onCompleteAndContinue={() => handleCompleteAndContinue(2)}
            nextLabel="Bear Put Spread"
          />
        )}

        {activeLesson === 3 && (
          <StrategyLesson
            strategy={STRATEGY_SPECS['bear-put']}
            unit={unitByStrategy['bear-put']}
            onChangeUnit={(u) => setUnitByStrategy((p) => ({ ...p, 'bear-put': u }))}
            isCompleted={progress.completedLessons.includes(3)}
            onCompleteAndContinue={() => handleCompleteAndContinue(3)}
            nextLabel="Long Call Butterfly"
          />
        )}

        {activeLesson === 4 && (
          <StrategyLesson
            strategy={STRATEGY_SPECS.butterfly}
            unit={unitByStrategy.butterfly}
            onChangeUnit={(u) => setUnitByStrategy((p) => ({ ...p, butterfly: u }))}
            isCompleted={progress.completedLessons.includes(4)}
            onCompleteAndContinue={() => handleCompleteAndContinue(4)}
            nextLabel="Lesson 5: Options Quest"
          />
        )}

        {activeLesson === 5 && (
          <Lesson5Quest
            questBestScore={progress.questBestScore}
            onCompleteQuest={handleCompleteQuest}
          />
        )}
      </main>

      <Footer />

      <GlossaryDrawer isOpen={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}
