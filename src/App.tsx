/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {ArchiveCatalog} from './components/ArchiveCatalog';
import {HeaderNav} from './components/HeaderNav';
import {HeroSection} from './components/HeroSection';
import {HistoricalAtlas} from './components/HistoricalAtlas';
import {HistoricalSources} from './components/HistoricalSources';
import {InteractiveLessons} from './components/InteractiveLessons';
import {TimelineSection} from './components/TimelineSection';
import {HISTORICAL_ERAS} from './data/historicalEras';
import {INTERACTIVE_LESSONS} from './data/lessonsData';
import {EraId, LearnerProgress} from './types/history';

const STORAGE_KEY = 'algeria_history_atlas_progress_v1';

const DEFAULT_PROGRESS: LearnerProgress = {
  completedLessons: [],
  quizScores: {},
  bookmarkedArchiveIds: [],
  exploredMarkers: ['cirta-numidia'],
};

function loadProgress(): LearnerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
      bookmarkedArchiveIds: Array.isArray(parsed.bookmarkedArchiveIds)
        ? parsed.bookmarkedArchiveIds
        : [],
      exploredMarkers: Array.isArray(parsed.exploredMarkers)
        ? parsed.exploredMarkers
        : ['cirta-numidia'],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeEraId, setActiveEraId] = useState<EraId>('numidia');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>('cirta-numidia');
  const [activeLessonId, setActiveLessonId] = useState<string>('lesson-numidia');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [progress, setProgress] = useState<LearnerProgress>(() => loadProgress());
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleSelectEra = (eraId: EraId) => {
    setActiveEraId(eraId);
    const era = HISTORICAL_ERAS.find((e) => e.id === eraId);
    if (era && era.markers.length > 0) {
      const firstMarkerId = era.markers[0].id;
      setSelectedMarkerId(firstMarkerId);
      setProgress((prev) =>
        prev.exploredMarkers.includes(firstMarkerId)
          ? prev
          : {...prev, exploredMarkers: [...prev.exploredMarkers, firstMarkerId]}
      );
    }
  };

  const handleSelectMarker = (markerId: string) => {
    setSelectedMarkerId(markerId);
    setProgress((prev) =>
      prev.exploredMarkers.includes(markerId)
        ? prev
        : {...prev, exploredMarkers: [...prev.exploredMarkers, markerId]}
    );
  };

  const handleOpenLessonForEra = (eraId: EraId) => {
    const matchingLesson = INTERACTIVE_LESSONS.find((l) => l.eraId === eraId);
    if (matchingLesson) {
      setActiveLessonId(matchingLesson.id);
    }
    scrollToSection('lessons');
  };

  const handleOpenBookReference = (bookId: string) => {
    setActiveBookId(bookId);
    scrollToSection('sources');
  };

  const handleInspectOnMap = (eraId: EraId, markerId?: string) => {
    setActiveEraId(eraId);
    const era = HISTORICAL_ERAS.find((e) => e.id === eraId);
    const targetMarker =
      markerId && era?.markers.some((m) => m.id === markerId)
        ? markerId
        : era?.markers[0]?.id ?? null;

    if (targetMarker) {
      setSelectedMarkerId(targetMarker);
      setProgress((prev) =>
        prev.exploredMarkers.includes(targetMarker)
          ? prev
          : {...prev, exploredMarkers: [...prev.exploredMarkers, targetMarker]}
      );
    }
    scrollToSection('atlas');
  };

  const handleCompleteLesson = (lessonId: string, scorePercent: number) => {
    setProgress((prev) => {
      const nextCompleted = prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId];
      const prevBest = prev.quizScores[lessonId] ?? 0;
      return {
        ...prev,
        completedLessons: nextCompleted,
        quizScores: {
          ...prev.quizScores,
          [lessonId]: Math.max(prevBest, scorePercent),
        },
      };
    });
  };

  const handleToggleBookmark = (archiveId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedArchiveIds.includes(archiveId);
      return {
        ...prev,
        bookmarkedArchiveIds: exists
          ? prev.bookmarkedArchiveIds.filter((id) => id !== archiveId)
          : [...prev.bookmarkedArchiveIds, archiveId],
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#161A18]">
      {quotaExceeded && (
        <div
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
          dir="ltr"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <HeaderNav onStartLearning={() => scrollToSection('lessons')} />

      <main>
        <HeroSection
          completedCount={progress.completedLessons.length}
          totalLessons={INTERACTIVE_LESSONS.length}
          exploredMarkersCount={progress.exploredMarkers.length}
          onExploreAtlas={() => scrollToSection('atlas')}
          onJumpToLessons={() => scrollToSection('lessons')}
          onInspectLandmark={handleInspectOnMap}
        />

        <TimelineSection
          onInspectOnMap={handleInspectOnMap}
          onOpenEraLesson={handleOpenLessonForEra}
        />

        <HistoricalAtlas
          activeEraId={activeEraId}
          selectedMarkerId={selectedMarkerId}
          exploredMarkers={progress.exploredMarkers}
          onSelectEra={handleSelectEra}
          onSelectMarker={handleSelectMarker}
          onOpenLessonForEra={handleOpenLessonForEra}
        />

        <InteractiveLessons
          activeLessonId={activeLessonId}
          completedLessons={progress.completedLessons}
          quizScores={progress.quizScores}
          onSelectLesson={setActiveLessonId}
          onCompleteLesson={handleCompleteLesson}
          onInspectOnMap={handleInspectOnMap}
          onOpenBookReference={handleOpenBookReference}
        />

        <HistoricalSources
          externalSelectedBookId={activeBookId}
          onClearExternalBook={() => setActiveBookId(null)}
          onLocateEraOnMap={(eraId) => handleInspectOnMap(eraId)}
          onOpenEraLesson={handleOpenLessonForEra}
        />

        <ArchiveCatalog
          bookmarkedIds={progress.bookmarkedArchiveIds}
          onToggleBookmark={handleToggleBookmark}
          onLocateOnMap={handleInspectOnMap}
        />
      </main>

      <footer className="border-t-2 border-[#006233] bg-[#F5FAF7]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-8 text-xs text-[#555C57] sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <span className="font-display text-lg font-extrabold text-[#006233]">
              أطلس الجزائر
            </span>
            <span className="mx-2 text-[#D21034]" aria-hidden="true">·</span>
            <span className="font-medium text-[#161A18]">
              من تصميم الاستاذ حميدي البشير · نوفمبر 2026
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#timeline" className="hover:text-[#006233]">
              المسار الزمني
            </a>
            <a href="#atlas" className="hover:text-[#006233]">
              الأطلس التاريخي
            </a>
            <a href="#lessons" className="hover:text-[#006233]">
              الدروس النظرية
            </a>
            <a href="#sources" className="hover:text-[#006233]">
              المصادر التاريخية
            </a>
            <a href="#archive" className="hover:text-[#006233]">
              الأرشيف
            </a>
            <button
              type="button"
              onClick={handleResetProgress}
              className="text-[#D21034] underline underline-offset-4 hover:text-[#006233] cursor-pointer"
            >
              إعادة ضبط التقدم المحفوظ
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
