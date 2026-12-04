import {useEffect, useState} from 'react';
import {ArrowLeft, ChevronLeft, ChevronRight, Compass, MapPin} from 'lucide-react';
import {ARCHIVE_ITEMS} from '../data/archiveData';
import {HISTORICAL_BOOKS} from '../data/booksData';
import {HISTORICAL_ERAS} from '../data/historicalEras';
import {MEDIA_ASSETS} from '../data/mediaAssets';
import {EraId} from '../types/history';
import {AlgerianZelligeBackdrop} from './AlgerianZelligeBackdrop';
import {HeritageImage} from './HeritageImage';

const TOTAL_MARKERS = HISTORICAL_ERAS.reduce((acc, era) => acc + era.markers.length, 0);

interface CulturalLandmarkSlide {
  id: string;
  title: string;
  location: string;
  eraLabel: string;
  caption: string;
  imageUrl: string;
  eraId: EraId;
  markerId: string;
}

const CULTURAL_LANDMARKS: CulturalLandmarkSlide[] = [
  {
    id: 'cirta',
    title: 'قسنطينة — جسور وصخور سيرتا',
    location: 'قسنطينة',
    eraLabel: 'من نوميديا إلى بايلك الشرق',
    caption:
      'سيرتا وقسنطينة — حاضرة الجسور المعلقة والصخر العتيق، متصلة العمران عبر كل الحقب الجزائرية.',
    imageUrl: MEDIA_ASSETS.heroCirta,
    eraId: 'numidia',
    markerId: 'cirta-numidia',
  },
  {
    id: 'casbah',
    title: 'قصبة الجزائر المحروسة',
    location: 'الجزائر العاصمة',
    eraLabel: 'إيالة الجزائر (القرن 16–18 م)',
    caption:
      'فناء قصر تاريخي في قصبة الجزائر — أنموذج العمارة المدنية والأقواس والزليج الجزائري الأصيل.',
    imageUrl: MEDIA_ASSETS.casbah,
    eraId: 'ottoman-regency',
    markerId: 'algiers-casbah',
  },
  {
    id: 'mansourah',
    title: 'بوابة وصومعة المنصورة بتلمسان',
    location: 'تلمسان',
    eraLabel: 'الدولة الزيانية (القرن 14 م)',
    caption:
      'المشهد العمراني في تلمسان — التقاء الفن المغاربي والأندلسي في حاضرة بني عبد الواد.',
    imageUrl: MEDIA_ASSETS.tlemcen,
    eraId: 'islamic-states',
    markerId: 'tlemcen-zayyanid',
  },
  {
    id: 'medracen',
    title: 'ضريح إيمدغاسن الملكي',
    location: 'باتنة — الأوراس',
    eraLabel: 'نوميديا القديمة (القرن 3 ق.م)',
    caption:
      'أقدم ضريح ملكي أمازيغي محفوظ في شمال إفريقيا، يجسّد العمارة النوميدية المتقنة.',
    imageUrl: MEDIA_ASSETS.medracen,
    eraId: 'numidia',
    markerId: 'medracen-monument',
  },
  {
    id: 'tassili',
    title: 'طاسيلي ناجر — ذاكرة الصحراء',
    location: 'جانت — أقصى الجنوب',
    eraLabel: 'ما قبل التاريخ والعصور القديمة',
    caption:
      'أقواس الحجر الرملي والنقوش الصخرية المصنفة تراثاً عالمياً في قلب الصحراء الجزائرية.',
    imageUrl: MEDIA_ASSETS.tassili,
    eraId: 'numidia',
    markerId: 'tassili-prehistory',
  },
  {
    id: 'aures',
    title: 'جبال الأوراس — مهد ثورة التحرير',
    location: 'باتنة — الأوراس',
    eraLabel: 'ثورة التحرير الكبرى (1954–1962 م)',
    caption:
      'المرتفعات الصخرية والغابية للأوراس حيث انطلقت الرصاصة الأولى لثورة الفاتح من نوفمبر.',
    imageUrl: MEDIA_ASSETS.aures,
    eraId: 'liberation-revolution',
    markerId: 'batna-aures-nov1',
  },
];

interface HeroSectionProps {
  completedCount: number;
  totalLessons: number;
  exploredMarkersCount: number;
  onExploreAtlas: () => void;
  onJumpToLessons: () => void;
  onInspectLandmark: (eraId: EraId, markerId: string) => void;
}

export function HeroSection({
  completedCount,
  totalLessons,
  exploredMarkersCount,
  onExploreAtlas,
  onJumpToLessons,
  onInspectLandmark,
}: HeroSectionProps) {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % CULTURAL_LANDMARKS.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  const currentLandmark = CULTURAL_LANDMARKS[activeSlideIdx];

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b-2 border-[#006233] bg-gradient-to-bl from-[#F5FAF7] via-[#FFFFFF] to-[#FDF6F7]"
    >
      {/* Interactive Algerian Zellige Geometric Background */}
      <AlgerianZelligeBackdrop />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-10 pb-12 lg:px-8 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Editorial Lead Column Framed in Algerian Flag Palette */}
          <div className="flex flex-col justify-between border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-white/94 p-6 backdrop-blur-[2px] sm:p-8 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold text-[#D21034]">
                منصة معرفية موثّقة
                <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
                من نوميديا القديمة إلى الاستقلال
              </p>

              <h1 className="font-display mt-4 text-3xl font-extrabold leading-[1.32] text-[#006233] text-balance sm:text-5xl">
                ذاكرة الجزائر التاريخية عبر الخرائط الموثّقة والدروس التفاعلية
              </h1>

              {/* Required Designer Credit Line Directly Under Title */}
              <p className="mt-3 text-sm font-semibold text-[#D21034]">
                من تصميم الاستاذ حميدي البشير
                <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
                <span className="tabular-nums text-[#006233]">نوفمبر 2026</span>
              </p>

              <p className="mt-5 max-w-prose text-base leading-[1.8] text-[#292E2B]">
                رحلة علمية منهجية تستعرض تشكل الجغرافيا السياسية للجزائر عبر ست حقب رئيسية، مدعومة
                بأطلس تفاعلي متعدد الطبقات، ومكتبة مصادر من عشرة كتب مرجعية، ووحدات تعليمية تفاعلية
                لترسيخ الفهم التاريخي.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreAtlas}
                  className="inline-flex items-center gap-2.5 bg-[#006233] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#004D28] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006233]"
                >
                  <Compass className="h-4 w-4" />
                  <span>استكشف الأطلس التاريخي</span>
                </button>

                <button
                  type="button"
                  onClick={onJumpToLessons}
                  className="inline-flex items-center gap-2 border-2 border-[#D21034] bg-white px-5 py-3 text-sm font-semibold text-[#D21034] transition-colors duration-150 hover:bg-[#D21034] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D21034]"
                >
                  <span>تصفح الدروس التفاعلية</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-8 border-t border-[#006233]/20 pt-4 text-xs leading-relaxed text-[#555C57]">
              المصادر المعتمدة: مبارك الميلي · أبو القاسم سعد الله · عبد الرحمن الجيلالي · مولود
              قاسم نايت بلقاسم · وثائق مؤتمر الصومام 1956.
            </div>
          </div>

          {/* Focal Visual Column: Interactive Gallery of Algerian Cultural Landmarks */}
          <div className="flex flex-col justify-between border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-white/95 p-4 backdrop-blur-[2px] sm:p-5 lg:col-span-6">
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="text-xs text-[#555C57]">
                  <span className="font-bold text-[#006233]">معالم الجزائر الثقافية</span>
                  <span className="mx-2 text-[#D21034]" aria-hidden="true">·</span>
                  <span>{currentLandmark.location}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="المعلم السابق"
                    onClick={() =>
                      setActiveSlideIdx(
                        (prev) => (prev - 1 + CULTURAL_LANDMARKS.length) % CULTURAL_LANDMARKS.length
                      )
                    }
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#006233]/35 bg-[#F5FAF7] text-[#006233] hover:bg-[#006233] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="المعلم التالي"
                    onClick={() =>
                      setActiveSlideIdx((prev) => (prev + 1) % CULTURAL_LANDMARKS.length)
                    }
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#006233]/35 bg-[#F5FAF7] text-[#006233] hover:bg-[#006233] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <HeritageImage
                src={currentLandmark.imageUrl}
                alt={currentLandmark.title}
                figureNumber={`معلم 0${activeSlideIdx + 1}`}
                caption={currentLandmark.caption}
                imgClassName="aspect-[16/10] lg:h-[320px]"
              />
            </div>

            {/* Landmark Thumbnail Selector Strip */}
            <div className="mt-4 border-t border-[#006233]/20 pt-3">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {CULTURAL_LANDMARKS.map((landmark, idx) => {
                  const isActive = idx === activeSlideIdx;
                  return (
                    <button
                      key={landmark.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      aria-label={landmark.title}
                      className={`group relative overflow-hidden border-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#006233] ${
                        isActive
                          ? 'border-[#D21034] ring-1 ring-[#D21034]'
                          : 'border-[#006233]/25 opacity-75 hover:opacity-100 hover:border-[#006233]'
                      }`}
                    >
                      <img
                        src={landmark.imageUrl}
                        alt={landmark.location}
                        referrerPolicy="no-referrer"
                        className="h-12 w-full object-cover sm:h-14"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-[#006233] truncate">
                  {currentLandmark.title}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onInspectLandmark(currentLandmark.eraId, currentLandmark.markerId)
                  }
                  className="inline-flex items-center gap-1 font-semibold text-[#D21034] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>موقعه في الأطلس</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Metrics Strip */}
        <div className="mt-10 grid grid-cols-2 border-2 border-[#006233] bg-white/95 backdrop-blur-[2px] lg:grid-cols-4">
          <div className="border-b border-l border-[#006233]/25 p-5 lg:border-b-0">
            <div className="font-mono text-2xl font-bold text-[#006233] tabular-nums">
              {HISTORICAL_ERAS.length}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#161A18]">حقب تاريخية موثقة</div>
            <div className="mt-0.5 text-xs text-[#555C57] tabular-nums">202 ق.م — 1962 م</div>
          </div>

          <div className="border-b border-[#006233]/25 p-5 lg:border-b-0 lg:border-l">
            <div className="font-mono text-2xl font-bold text-[#D21034] tabular-nums">
              {TOTAL_MARKERS}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#161A18]">معلماً وموقعاً على الخريطة</div>
            <div className="mt-0.5 text-xs text-[#555C57] tabular-nums">
              استكشفت {exploredMarkersCount} مواقع حتى الآن
            </div>
          </div>

          <div className="border-l border-[#006233]/25 p-5">
            <div className="font-mono text-2xl font-bold text-[#006233] tabular-nums">
              {completedCount}/{totalLessons}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#161A18]">دروس منهجية منجزة</div>
            <div className="mt-0.5 text-xs text-[#555C57]">مع تحليل وثائق واختبارات</div>
          </div>

          <div className="p-5">
            <div className="font-mono text-2xl font-bold text-[#D21034] tabular-nums">
              {HISTORICAL_BOOKS.length} + {ARCHIVE_ITEMS.length}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#161A18]">كتاباً ووثيقة أرشيفية</div>
            <div className="mt-0.5 text-xs text-[#555C57]">مصادر تاريخية ومعالم مصنفة</div>
          </div>
        </div>
      </div>
    </section>
  );
}
