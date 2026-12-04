import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Search,
} from 'lucide-react';
import {HISTORICAL_ERAS} from '../data/historicalEras';
import {TIMELINE_EVENTS, TimelineEvent} from '../data/timelineData';
import {EraId} from '../types/history';

interface TimelineSectionProps {
  onInspectOnMap: (eraId: EraId, markerId: string) => void;
  onOpenEraLesson: (eraId: EraId) => void;
}

export function TimelineSection({
  onInspectOnMap,
  onOpenEraLesson,
}: TimelineSectionProps) {
  const [selectedEraFilter, setSelectedEraFilter] = useState<'all' | EraId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeEventId, setActiveEventId] = useState<string>(TIMELINE_EVENTS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);

  const axisRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TIMELINE_EVENTS.filter((ev) => {
      if (selectedEraFilter !== 'all' && ev.eraId !== selectedEraFilter) return false;
      if (!q) return true;
      return (
        ev.dateLabel.toLowerCase().includes(q) ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedEraFilter]);

  const activeIndex = useMemo(() => {
    const idx = filteredEvents.findIndex((ev) => ev.id === activeEventId);
    return idx >= 0 ? idx : 0;
  }, [filteredEvents, activeEventId]);

  const activeEvent: TimelineEvent | null = filteredEvents[activeIndex] ?? null;

  useEffect(() => {
    if (filteredEvents.length > 0 && !filteredEvents.some((e) => e.id === activeEventId)) {
      setActiveEventId(filteredEvents[0].id);
    }
  }, [filteredEvents, activeEventId]);

  useEffect(() => {
    if (!isPlaying || filteredEvents.length <= 1) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setActiveEventId((prevId) => {
        const curIdx = filteredEvents.findIndex((e) => e.id === prevId);
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % filteredEvents.length : 0;
        return filteredEvents[nextIdx].id;
      });
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isPlaying, filteredEvents]);

  useEffect(() => {
    if (!activeEvent) return;
    const node = nodeRefs.current[activeEvent.id];
    if (node) {
      node.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'});
    }
  }, [activeEvent]);

  const handleStep = (delta: number) => {
    if (filteredEvents.length === 0) return;
    setIsPlaying(false);
    const nextIdx =
      (activeIndex + delta + filteredEvents.length) % filteredEvents.length;
    setActiveEventId(filteredEvents[nextIdx].id);
  };

  return (
    <section
      id="timeline"
      className="border-b-2 border-[#006233] bg-white"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Section Header */}
        <div className="flex flex-col gap-4 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              التسلسل التاريخي الموثّق
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              اليوم والحدث في الذاكرة الوطنية
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              المسار الزمني لتاريخ الجزائر
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={filteredEvents.length <= 1}
              className="inline-flex items-center gap-1 border border-[#006233]/35 bg-[#F5FAF7] px-3 py-2 text-xs font-medium text-[#006233] hover:bg-[#006233] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>السابق</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={filteredEvents.length <= 1}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isPlaying
                  ? 'border-[#D21034] bg-[#D21034] text-white'
                  : 'border-[#006233] bg-[#006233] text-white hover:bg-[#004D28]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>إيقاف العرض</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>تشغيل المسار</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={filteredEvents.length <= 1}
              className="inline-flex items-center gap-1 border border-[#006233]/35 bg-[#F5FAF7] px-3 py-2 text-xs font-medium text-[#006233] hover:bg-[#006233] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Era Filters & Date/Event Search */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصفية المسار الزمني حسب الحقبة">
            <button
              type="button"
              onClick={() => {
                setSelectedEraFilter('all');
                setIsPlaying(false);
              }}
              className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedEraFilter === 'all'
                  ? 'border-[#006233] bg-[#006233] text-white'
                  : 'border-[#006233]/25 bg-[#F5FAF7] text-[#161A18] hover:border-[#006233]'
              }`}
            >
              جميع الحقب ({TIMELINE_EVENTS.length})
            </button>
            {HISTORICAL_ERAS.map((era) => {
              const isActive = selectedEraFilter === era.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => {
                    setSelectedEraFilter(era.id);
                    setIsPlaying(false);
                  }}
                  className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-[#006233] bg-[#006233] text-white'
                      : 'border-[#006233]/25 bg-white text-[#161A18] hover:border-[#006233]'
                  }`}
                >
                  {era.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#006233]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsPlaying(false);
              }}
              placeholder="ابحث باليوم أو الشهر أو الحدث..."
              aria-label="البحث في المسار الزمني"
              className="w-full border-2 border-[#006233]/30 bg-[#F8FAF8] py-2 pr-9 pl-3 text-sm text-[#161A18] placeholder:text-[#555C57] focus:border-[#006233] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Horizontal Timeline Axis */}
        {filteredEvents.length === 0 ? (
          <div className="mt-8 border-2 border-[#006233]/30 bg-[#F5FAF7] p-8 text-center">
            <p className="font-display text-lg font-bold text-[#006233]">
              لا يوجد حدث زمني مطابق لبحثك الحالي
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedEraFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 border border-[#006233] bg-white px-4 py-2 text-xs font-semibold text-[#006233] hover:bg-[#006233] hover:text-white cursor-pointer"
            >
              عرض كامل المسار الزمني
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 border-2 border-[#006233]/35 bg-[#F5FAF7] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between text-xs text-[#555C57]">
                <span className="font-semibold text-[#006233]">
                  المحور الزمني التفاعلي — اختر يوماً أو تاريخاً لعرض الحدث المقابل:
                </span>
                <span className="font-mono tabular-nums text-[#D21034]">
                  {activeIndex + 1} / {filteredEvents.length}
                </span>
              </div>

              <div
                ref={axisRef}
                className="relative flex items-stretch gap-3 overflow-x-auto pb-3 pt-2"
                role="listbox"
                aria-label="المحور الزمني لتاريخ الجزائر"
              >
                {filteredEvents.map((ev) => {
                  const isActive = activeEvent?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      ref={(el) => {
                        nodeRefs.current[ev.id] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveEventId(ev.id);
                      }}
                      className={`group relative flex min-w-[168px] max-w-[190px] shrink-0 flex-col justify-between border-2 p-3 text-right transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#006233] ${
                        isActive
                          ? 'border-[#006233] border-t-4 border-t-[#D21034] bg-white'
                          : 'border-[#006233]/25 bg-white/80 hover:border-[#006233]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              isActive ? 'text-[#D21034]' : 'text-[#006233]'
                            }`}
                          >
                            {ev.dateLabel}
                          </span>
                          <span
                            className={`h-2.5 w-2.5 border-2 ${
                              isActive
                                ? 'border-[#D21034] bg-[#D21034]'
                                : 'border-[#006233] bg-white'
                            }`}
                            aria-hidden="true"
                          />
                        </div>

                        <p
                          className={`mt-2 text-xs font-semibold leading-snug line-clamp-2 ${
                            isActive ? 'text-[#006233]' : 'text-[#161A18]'
                          }`}
                        >
                          {ev.title}
                        </p>
                      </div>

                      <span className="mt-2.5 block truncate text-[11px] text-[#555C57]">
                        {ev.location}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day & Event Spotlight Panel */}
            {activeEvent && (
              <div className="mt-6 grid grid-cols-1 border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-white lg:grid-cols-12">
                {/* Day / Date Column */}
                <div className="flex flex-col justify-between border-b border-[#006233]/20 bg-[#F5FAF7] p-6 lg:col-span-4 lg:border-b-0 lg:border-l">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D21034]">
                      <Calendar className="h-4 w-4" />
                      <span>اليوم والتاريخ الموثّق</span>
                    </div>

                    <div className="mt-3 font-display text-3xl font-extrabold text-[#006233] tabular-nums sm:text-4xl">
                      {activeEvent.dateLabel}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#006233]/20 pt-4 text-xs text-[#3F4541]">
                      <div>
                        <span className="font-semibold text-[#006233]">الحقبة: </span>
                        <span>{activeEvent.eraLabel}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#006233]">المكان: </span>
                        <span>{activeEvent.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectOnMap(activeEvent.eraId, activeEvent.linkedMarkerId)
                      }
                      className="inline-flex items-center justify-center gap-2 bg-[#006233] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#004D28] transition-colors cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>عرض الموقع على الخريطة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEraLesson(activeEvent.eraId)}
                      className="inline-flex items-center justify-center gap-2 border border-[#D21034] bg-white px-4 py-2 text-xs font-semibold text-[#D21034] hover:bg-[#D21034] hover:text-white transition-colors cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>فتح الدرس النظري للحقبة</span>
                    </button>
                  </div>
                </div>

                {/* Event Narrative Column */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <p className="text-xs font-semibold text-[#D21034]">
                      الحدث التاريخي المقابل
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-[#006233] sm:text-3xl">
                      {activeEvent.title}
                    </h3>

                    <p className="mt-4 max-w-prose text-base leading-[1.85] text-[#222624]">
                      {activeEvent.summary}
                    </p>

                    <div className="mt-5 border border-[#006233]/25 bg-[#F5FAF7] p-4">
                      <p className="text-xs font-bold text-[#006233]">الأثر والدلالة التاريخية</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#161A18]">
                        {activeEvent.significance}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#006233]/15 pt-3.5 text-xs text-[#555C57]">
                    <span className="font-semibold text-[#006233]">المرجع التاريخي: </span>
                    <span>{activeEvent.sourceCitation}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
