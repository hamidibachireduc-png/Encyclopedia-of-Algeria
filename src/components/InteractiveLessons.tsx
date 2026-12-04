import {useEffect, useMemo, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  ListOrdered,
  MapPin,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {HISTORICAL_BOOKS} from '../data/booksData';
import {INTERACTIVE_LESSONS} from '../data/lessonsData';
import {ChronologyItem, EraId, InteractiveLesson} from '../types/history';

interface InteractiveLessonsProps {
  activeLessonId: string;
  completedLessons: string[];
  quizScores: Record<string, number>;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string, scorePercent: number) => void;
  onInspectOnMap: (eraId: EraId, markerId: string) => void;
  onOpenBookReference: (bookId: string) => void;
}

type LessonTab = 'stages' | 'source' | 'chronology' | 'quiz';

export function InteractiveLessons({
  activeLessonId,
  completedLessons,
  quizScores,
  onSelectLesson,
  onCompleteLesson,
  onInspectOnMap,
  onOpenBookReference,
}: InteractiveLessonsProps) {
  const activeLesson: InteractiveLesson = useMemo(
    () => INTERACTIVE_LESSONS.find((l) => l.id === activeLessonId) ?? INTERACTIVE_LESSONS[0],
    [activeLessonId]
  );

  const [activeTab, setActiveTab] = useState<LessonTab>('stages');
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedClauseId, setSelectedClauseId] = useState<string>(
    activeLesson.primaryDocument.clauses[0]?.id ?? ''
  );

  const [orderedChronology, setOrderedChronology] = useState<ChronologyItem[]>([]);
  const [chronologyChecked, setChronologyChecked] = useState(false);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setStageIndex(0);
    setSelectedClauseId(activeLesson.primaryDocument.clauses[0]?.id ?? '');
    const items = [...activeLesson.chronologyChallenge.items];
    if (items.length === 3) {
      setOrderedChronology([items[1], items[2], items[0]]);
    } else {
      setOrderedChronology(items.reverse());
    }
    setChronologyChecked(false);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }, [activeLesson]);

  const moveChronologyItem = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= orderedChronology.length) return;
    const copy = [...orderedChronology];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setOrderedChronology(copy);
    setChronologyChecked(false);
  };

  const isChronologyCorrect = useMemo(() => {
    for (let i = 1; i < orderedChronology.length; i++) {
      if (orderedChronology[i].year < orderedChronology[i - 1].year) {
        return false;
      }
    }
    return orderedChronology.length > 0;
  }, [orderedChronology]);

  const handleSelectQuizOption = (questionId: string, optionIdx: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({...prev, [questionId]: optionIdx}));
  };

  const handleSubmitQuiz = () => {
    const total = activeLesson.quiz.length;
    const correctCount = activeLesson.quiz.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const scorePercent = Math.round((correctCount / total) * 100);
    setQuizSubmitted(true);
    onCompleteLesson(activeLesson.id, scorePercent);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const allQuestionsAnswered =
    activeLesson.quiz.every((q) => typeof selectedAnswers[q.id] === 'number');

  const quizCorrectCount = activeLesson.quiz.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const selectedClause =
    activeLesson.primaryDocument.clauses.find((c) => c.id === selectedClauseId) ??
    activeLesson.primaryDocument.clauses[0];

  const currentStage = activeLesson.stages[stageIndex] ?? activeLesson.stages[0];

  const referencedBooks = useMemo(
    () =>
      activeLesson.referencedBookIds
        .map((id) => HISTORICAL_BOOKS.find((b) => b.id === id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
    [activeLesson.referencedBookIds]
  );

  const stageCitationBook = HISTORICAL_BOOKS.find(
    (b) => b.id === currentStage.bookCitation.bookId
  );

  return (
    <section
      id="lessons"
      className="border-b-2 border-[#006233] bg-gradient-to-b from-[#FFFFFF] to-[#F5FAF7]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              الدروس النظرية المعمّقة والمبنية على المراجع
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              تحليل وثائق ومفاهيم واختبارات
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              الدروس النظرية والتفاعلية في تاريخ الجزائر
            </h2>
          </div>

          <div className="text-xs text-[#555C57] tabular-nums">
            الوحدات المنجزة:{' '}
            <strong className="font-mono text-sm text-[#006233]">
              {completedLessons.length} / {INTERACTIVE_LESSONS.length}
            </strong>
          </div>
        </div>

        {/* Layout: Curriculum Rail (4 cols) + Active Interactive Workspace (8 cols) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Curriculum Index */}
          <aside className="lg:col-span-4 space-y-2.5" aria-label="قائمة الدروس">
            {INTERACTIVE_LESSONS.map((lesson) => {
              const isSelected = lesson.id === activeLesson.id;
              const isCompleted = completedLessons.includes(lesson.id);
              const score = quizScores[lesson.id];

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className={`flex w-full flex-col border-2 p-4 text-right transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006233] ${
                    isSelected
                      ? 'border-[#006233] border-t-[3px] border-t-[#D21034] bg-white'
                      : 'border-[#006233]/20 bg-white/75 hover:border-[#006233]/55 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#555C57]">
                    <span className="font-mono font-semibold text-[#D21034] tabular-nums">
                      الدرس النظري {lesson.indexNumber}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#006233]" />
                          <span className="font-medium text-[#006233]">
                            منجز ({score ?? 100}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          <span>{lesson.durationMinutes} دقيقة</span>
                        </>
                      )}
                    </span>
                  </div>

                  <span
                    className={`mt-1.5 font-display text-lg font-bold leading-snug ${
                      isSelected ? 'text-[#006233]' : 'text-[#161A18]'
                    }`}
                  >
                    {lesson.title}
                  </span>

                  <span className="mt-1.5 text-[11px] text-[#555C57]">
                    مبني على {lesson.referencedBookIds.length} مصادر من المكتبة المرجعية
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Active Lesson Workspace */}
          <div className="lg:col-span-8 border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-white">
            {/* Lesson Banner */}
            <div className="border-b border-[#006233]/20 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#555C57]">
                  <span className="font-semibold text-[#D21034]">
                    الوحدة النظرية {activeLesson.indexNumber}
                  </span>
                  <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {activeLesson.durationMinutes} دقيقة دراسة متعمقة
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onInspectOnMap(activeLesson.eraId, activeLesson.featuredMapMarkerId)
                  }
                  className="inline-flex items-center gap-1.5 border border-[#006233]/40 bg-[#F5FAF7] px-3 py-1.5 text-xs font-medium text-[#006233] transition-colors hover:bg-[#006233] hover:text-white whitespace-nowrap cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>عرض الموقع على الخريطة</span>
                </button>
              </div>

              <h3 className="mt-3 font-display text-2xl font-bold text-[#006233] sm:text-3xl">
                {activeLesson.title}
              </h3>

              {/* Theoretical Framing Overview */}
              <p className="mt-3 text-sm leading-[1.85] text-[#292E2B]">
                {activeLesson.theoreticalOverview}
              </p>

              {/* Referenced Books Links */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#006233]/15 pt-3.5">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006233]">
                  <BookMarked className="h-3.5 w-3.5 text-[#D21034]" />
                  <span>المراجع المعتمدة في هذا الدرس:</span>
                </span>
                {referencedBooks.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onOpenBookReference(book.id)}
                    className="border border-[#006233]/30 bg-[#F5FAF7] px-2.5 py-1 text-xs font-medium text-[#006233] hover:border-[#D21034] hover:text-[#D21034] transition-colors cursor-pointer"
                  >
                    {book.indexNumber}. {book.title}
                  </button>
                ))}
              </div>

              {/* Learning Objectives */}
              <div className="mt-4 border-t border-[#006233]/15 pt-4">
                <p className="text-xs font-semibold text-[#555C57]">الأهداف المعرفية والمنهجية:</p>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 text-sm text-[#3F4541]">
                  {activeLesson.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-[#D21034] mt-1 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Module Tabs */}
            <div
              role="tablist"
              aria-label="أقسام الدرس التفاعلي"
              className="grid grid-cols-2 border-b border-[#006233]/20 bg-[#F5FAF7] sm:grid-cols-4"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'stages'}
                onClick={() => setActiveTab('stages')}
                className={`flex items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'stages'
                    ? 'border-[#D21034] bg-white text-[#006233]'
                    : 'border-transparent text-[#555C57] hover:text-[#006233]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>الشرح النظري المعمّق</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'source'}
                onClick={() => setActiveTab('source')}
                className={`flex items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'source'
                    ? 'border-[#D21034] bg-white text-[#006233]'
                    : 'border-transparent text-[#555C57] hover:text-[#006233]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>تحليل الوثيقة</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chronology'}
                onClick={() => setActiveTab('chronology')}
                className={`flex items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'chronology'
                    ? 'border-[#D21034] bg-white text-[#006233]'
                    : 'border-transparent text-[#555C57] hover:text-[#006233]'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5" />
                <span>الترتيب الزمني</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'quiz'}
                onClick={() => setActiveTab('quiz')}
                className={`flex items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'border-[#D21034] bg-white text-[#006233]'
                    : 'border-transparent text-[#555C57] hover:text-[#006233]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>اختبار التحقق</span>
              </button>
            </div>

            {/* Tab Panel Body */}
            <div className="p-6">
              {/* TAB 1: Deep Theoretical Stages */}
              {activeTab === 'stages' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#006233]/15">
                    <span className="font-mono text-xs font-semibold text-[#D21034] tabular-nums">
                      المحور النظري {stageIndex + 1} من {activeLesson.stages.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {activeLesson.stages.map((st, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setStageIndex(i)}
                          aria-label={st.title}
                          className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                            i === stageIndex
                              ? 'border-[#006233] bg-[#006233] text-white'
                              : 'border-[#006233]/25 bg-[#F5FAF7] text-[#006233] hover:border-[#006233]'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h4 className="font-display text-2xl font-bold text-[#006233]">
                      {currentStage.title}
                    </h4>

                    {/* In-Depth Multi-Paragraph Lecture Content */}
                    <div className="mt-4 space-y-4 max-w-prose">
                      {currentStage.paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[15.5px] leading-[1.9] text-[#222624]"
                        >
                          {para}
                        </p>
                      ))}
                    </div>

                    {/* Key Historical Concepts & Terminology */}
                    {currentStage.keyConcepts.length > 0 && (
                      <div className="mt-6 border-t border-[#006233]/15 pt-5">
                        <p className="text-xs font-semibold text-[#D21034]">
                          المفاهيم والمصطلحات التاريخية الأساسية
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {currentStage.keyConcepts.map((concept, cIdx) => (
                            <div
                              key={cIdx}
                              className="border border-[#006233]/25 bg-[#F5FAF7] p-4"
                            >
                              <h5 className="text-sm font-bold text-[#006233]">
                                {concept.term}
                              </h5>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#3F4541]">
                                {concept.definition}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Direct Reference Book Citation */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#006233]/30 bg-white p-4">
                      <div className="text-xs leading-relaxed text-[#3F4541]">
                        <span className="font-semibold text-[#006233]">الإحالة المرجعية: </span>
                        <span>{currentStage.bookCitation.referenceNote}</span>
                      </div>
                      {stageCitationBook && (
                        <button
                          type="button"
                          onClick={() => onOpenBookReference(stageCitationBook.id)}
                          className="inline-flex items-center gap-1.5 border border-[#D21034] px-3 py-1.5 text-xs font-semibold text-[#D21034] hover:bg-[#D21034] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookMarked className="h-3.5 w-3.5" />
                          <span>فتح بطاقة الكتاب ({stageCitationBook.indexNumber})</span>
                        </button>
                      )}
                    </div>

                    {/* Synthesis Takeaway */}
                    <div className="mt-4 border border-[#006233]/30 border-t-[3px] border-t-[#006233] bg-[#F5FAF7] p-4">
                      <p className="text-xs font-semibold text-[#006233]">الخلاصة النظرية للمحور</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#161A18]">
                        {currentStage.keyTakeaway}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#006233]/20 pt-5">
                    <button
                      type="button"
                      disabled={stageIndex === 0}
                      onClick={() => setStageIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1.5 border border-[#006233]/35 bg-white px-4 py-2 text-xs font-medium text-[#006233] disabled:opacity-40 hover:border-[#006233] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span>المحور السابق</span>
                    </button>

                    {stageIndex < activeLesson.stages.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setStageIndex((i) =>
                            Math.min(activeLesson.stages.length - 1, i + 1)
                          )
                        }
                        className="inline-flex items-center gap-1.5 bg-[#006233] px-4 py-2 text-xs font-medium text-white hover:bg-[#004D28] cursor-pointer"
                      >
                        <span>المحور التالي</span>
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('source')}
                        className="inline-flex items-center gap-1.5 bg-[#006233] px-4 py-2 text-xs font-medium text-white hover:bg-[#004D28] cursor-pointer"
                      >
                        <span>انتقل إلى تحليل الوثيقة</span>
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: Interactive Primary Document Analyzer */}
              {activeTab === 'source' && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#006233]/20 pb-3">
                    <h4 className="font-display text-xl font-bold text-[#006233]">
                      {activeLesson.primaryDocument.title}
                    </h4>
                    <span className="font-mono text-xs font-semibold text-[#D21034] tabular-nums">
                      {activeLesson.primaryDocument.year}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#555C57]">
                    المصدر: {activeLesson.primaryDocument.attribution}
                  </p>
                  <p className="mt-4 text-sm text-[#3F4541]">
                    {activeLesson.primaryDocument.introText}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
                    <div className="md:col-span-6 space-y-2.5">
                      {activeLesson.primaryDocument.clauses.map((clause) => {
                        const isActive = clause.id === selectedClause?.id;
                        return (
                          <button
                            key={clause.id}
                            type="button"
                            onClick={() => setSelectedClauseId(clause.id)}
                            className={`w-full border-2 p-4 text-right font-display text-lg leading-relaxed transition-colors cursor-pointer ${
                              isActive
                                ? 'border-[#006233] border-t-[3px] border-t-[#D21034] bg-[#F5FAF7] text-[#161A18]'
                                : 'border-[#006233]/20 bg-white text-[#3F4541] hover:border-[#006233]/50'
                            }`}
                          >
                            {clause.phrase}
                          </button>
                        );
                      })}
                    </div>

                    {selectedClause && (
                      <div className="md:col-span-6 border-2 border-[#006233]/30 bg-[#F5FAF7] p-5">
                        <p className="text-xs font-semibold text-[#D21034]">
                          الدلالة التاريخية والقانونية
                        </p>
                        <h5 className="mt-2 text-base font-bold text-[#006233]">
                          {selectedClause.explanation}
                        </h5>
                        <p className="mt-3 text-sm leading-[1.85] text-[#292E2B]">
                          {selectedClause.historicalContext}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex justify-end border-t border-[#006233]/20 pt-5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('chronology')}
                      className="inline-flex items-center gap-1.5 bg-[#006233] px-4 py-2 text-xs font-medium text-white hover:bg-[#004D28] cursor-pointer"
                    >
                      <span>انتقل إلى تمرين الترتيب الزمني</span>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: Interactive Chronology Challenge */}
              {activeTab === 'chronology' && (
                <div>
                  <h4 className="font-display text-xl font-bold text-[#006233]">
                    {activeLesson.chronologyChallenge.prompt}
                  </h4>
                  <p className="mt-1 text-xs text-[#555C57]">
                    استخدم أزرار التقديم والتأخير لترتيب الأحداث من الأقدم (الأول) إلى الأحدث (الأخير).
                  </p>

                  <div className="mt-5 space-y-2.5">
                    {orderedChronology.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 border border-[#006233]/30 bg-[#F5FAF7] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-[#D21034] tabular-nums">
                            {idx + 1}.
                          </span>
                          <div>
                            <p className="text-sm font-medium text-[#161A18]">
                              {item.event}
                            </p>
                            {chronologyChecked && (
                              <span className="mt-1 inline-block font-mono text-xs font-semibold text-[#006233] tabular-nums">
                                التاريخ الموثق: {item.displayYear}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveChronologyItem(idx, -1)}
                            aria-label="تقديم للأعلى"
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#006233]/30 bg-white text-[#006233] disabled:opacity-40 hover:border-[#006233] cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === orderedChronology.length - 1}
                            onClick={() => moveChronologyItem(idx, 1)}
                            aria-label="تأخير للأسفل"
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#006233]/30 bg-white text-[#006233] disabled:opacity-40 hover:border-[#006233] cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {chronologyChecked && (
                    <div
                      className={`mt-4 flex items-center gap-2.5 border-2 p-4 text-sm ${
                        isChronologyCorrect
                          ? 'border-[#006233] bg-[#F5FAF7] text-[#006233]'
                          : 'border-[#D21034] bg-[#FDF6F7] text-[#D21034]'
                      }`}
                    >
                      {isChronologyCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>
                            ترتيب زمني صحيح! التسلسل التاريخي متطابق مع التواريخ الموثقة أعلاه.
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 shrink-0" />
                          <span>
                            الترتيب غير مكتمل بعد؛ راجع التواريخ الموثقة الظاهرة وأعد ترتيب البطاقات.
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#006233]/20 pt-5">
                    <button
                      type="button"
                      onClick={() => setChronologyChecked(true)}
                      className="border-2 border-[#006233] bg-white px-5 py-2 text-xs font-semibold text-[#006233] hover:bg-[#006233] hover:text-white transition-colors cursor-pointer"
                    >
                      تحقق من الترتيب
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('quiz')}
                      className="inline-flex items-center gap-1.5 bg-[#006233] px-4 py-2 text-xs font-medium text-white hover:bg-[#004D28] cursor-pointer"
                    >
                      <span>انتقل إلى اختبار التحقق</span>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: Documented Verification Quiz */}
              {activeTab === 'quiz' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#006233]/20 pb-3">
                    <h4 className="font-display text-xl font-bold text-[#006233]">
                      اختبار التحقق المعرفي
                    </h4>
                    {quizSubmitted && (
                      <span className="font-mono text-xs font-bold text-[#006233] tabular-nums">
                        النتيجة: {quizCorrectCount} من {activeLesson.quiz.length} (
                        {Math.round((quizCorrectCount / activeLesson.quiz.length) * 100)}%)
                      </span>
                    )}
                  </div>

                  <div className="mt-5 space-y-6">
                    {activeLesson.quiz.map((q, qIndex) => {
                      const chosen = selectedAnswers[q.id];
                      const isRight = chosen === q.correctIndex;

                      return (
                        <div key={q.id} className="border border-[#006233]/30 bg-[#F5FAF7] p-5">
                          <p className="text-sm font-semibold text-[#161A18]">
                            <span className="font-mono text-xs font-bold text-[#D21034] ml-2 tabular-nums">
                              0{qIndex + 1}.
                            </span>
                            {q.question}
                          </p>

                          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {q.options.map((opt, optIdx) => {
                              const isOptionSelected = chosen === optIdx;
                              const isCorrectOpt = q.correctIndex === optIdx;

                              let optionStyle =
                                'border-[#006233]/25 bg-white text-[#161A18] hover:border-[#006233]';
                              if (!quizSubmitted && isOptionSelected) {
                                optionStyle =
                                  'border-[#006233] bg-[#006233] text-white';
                              } else if (quizSubmitted && isCorrectOpt) {
                                optionStyle =
                                  'border-[#006233] bg-[#006233]/10 text-[#006233] font-semibold';
                              } else if (quizSubmitted && isOptionSelected && !isCorrectOpt) {
                                optionStyle =
                                  'border-[#D21034] bg-[#D21034]/10 text-[#D21034]';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={quizSubmitted}
                                  onClick={() => handleSelectQuizOption(q.id, optIdx)}
                                  className={`border px-3.5 py-2.5 text-right text-xs transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          {quizSubmitted && (
                            <div className="mt-3 border-t border-[#006233]/20 pt-3 text-xs leading-relaxed">
                              <div
                                className={`flex items-center gap-1.5 font-semibold ${
                                  isRight ? 'text-[#006233]' : 'text-[#D21034]'
                                }`}
                              >
                                {isRight ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>إجابة صحيحة</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-3.5 w-3.5" />
                                    <span>إجابة غير دقيقة</span>
                                  </>
                                )}
                              </div>
                              <p className="mt-1 text-[#3F4541]">{q.explanation}</p>
                              <p className="mt-1 text-[#555C57]">المرجع: {q.sourceRef}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#006233]/20 pt-5">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        disabled={!allQuestionsAnswered}
                        onClick={handleSubmitQuiz}
                        className="bg-[#006233] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#004D28] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        اعتماد الإجابات وحساب النتيجة
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="inline-flex items-center gap-1.5 border border-[#006233]/35 bg-white px-4 py-2 text-xs font-medium text-[#006233] hover:border-[#006233] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>إعادة المحاولة</span>
                      </button>
                    )}

                    <span className="text-xs text-[#555C57]">
                      تُحفظ نتائج الوحدات المنجزة محلياً في متصفحك.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
