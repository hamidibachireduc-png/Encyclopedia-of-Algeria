import {useMemo, useState} from 'react';
import {Bookmark, MapPin, Search, X} from 'lucide-react';
import {ARCHIVE_ITEMS} from '../data/archiveData';
import {ArchiveCategory, ArchiveItem, EraId} from '../types/history';
import {HeritageImage} from './HeritageImage';

interface ArchiveCatalogProps {
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onLocateOnMap: (eraId: EraId, markerId?: string) => void;
}

const CATEGORY_FILTERS: {id: 'all' | ArchiveCategory; label: string}[] = [
  {id: 'all', label: 'جميع الوثائق'},
  {id: 'treaty', label: 'معاهدات وبيانات'},
  {id: 'monument', label: 'معالم أثرية'},
  {id: 'historiography', label: 'مصادر ومؤلفات'},
];

export function ArchiveCatalog({
  bookmarkedIds,
  onToggleBookmark,
  onLocateOnMap,
}: ArchiveCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ArchiveCategory>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ArchiveItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARCHIVE_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.eraLabel.toLowerCase().includes(q) ||
        item.provenance.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.accessionCode.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, bookmarkedIds, onlyBookmarked, searchQuery]);

  return (
    <section id="archive" className="bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              فهرس الأرشيف والتوثيق
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              مقتنيات ونصوص مرجعية
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              الأرشيف التاريخي والمعالم الموثّقة
            </h2>
          </div>

          <div className="text-xs text-[#555C57] tabular-nums">
            المحفوظات المفضلة:{' '}
            <strong className="font-mono text-sm text-[#D21034]">
              {bookmarkedIds.length}
            </strong>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصنيف الأرشيف">
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-[#115E46] bg-[#115E46] text-white'
                      : 'border-[#DFDFD7] bg-[#F7F7F4] text-[#161A18] hover:border-[#115E46]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                onlyBookmarked
                  ? 'border-[#9A6B2F] bg-[#9A6B2F] text-white'
                  : 'border-[#DFDFD7] bg-white text-[#555C57] hover:border-[#9A6B2F]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>المحفوظة فقط</span>
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555C57]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالوثيقة، المعلم، أو الحقبة..."
              aria-label="البحث في الأرشيف التاريخي"
              className="w-full border border-[#DFDFD7] bg-[#F7F7F4] py-2 pr-9 pl-3 text-sm text-[#161A18] placeholder:text-[#555C57] focus:border-[#115E46] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 border border-[#DFDFD7] bg-[#F7F7F4] p-10 text-center">
            <p className="font-display text-xl font-bold text-[#161A18]">
              لا توجد وثائق مطابقة لخيارات البحث الحالية
            </p>
            <p className="mt-2 text-sm text-[#555C57]">
              جرّب إزالة مرشح المحفوظات أو البحث بكلمة أخرى مثل «تلمسان» أو «الصومام».
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
                setOnlyBookmarked(false);
              }}
              className="mt-4 border border-[#115E46] bg-white px-4 py-2 text-xs font-medium text-[#115E46] cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isBookmarked = bookmarkedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border border-[#006233]/35 border-t-[3px] border-t-[#D21034] bg-[#F8FAF8] p-5 transition-colors hover:border-[#006233]"
                >
                  <div>
                    {/* Unboxed Metadata Line */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#555C57]">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-mono text-[11px] font-semibold text-[#D21034]">
                          {item.accessionCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.categoryLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
                        className={`p-1.5 transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-[#D21034]'
                            : 'text-[#555C57] hover:text-[#006233]'
                        }`}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold leading-snug text-[#006233]">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-[#006233]">
                      {item.eraLabel}
                      <span className="mx-1.5 text-[#555C57]" aria-hidden="true">·</span>
                      <span className="font-mono text-[#555C57] tabular-nums">{item.dateLabel}</span>
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#3F4541]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DFDFD7] pt-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-xs font-semibold text-[#115E46] hover:underline cursor-pointer"
                    >
                      قراءة البطاقة التوثيقية
                    </button>

                    {item.linkedMarkerId && (
                      <button
                        type="button"
                        onClick={() => onLocateOnMap(item.eraId, item.linkedMarkerId)}
                        className="inline-flex items-center gap-1 text-xs text-[#555C57] hover:text-[#161A18] cursor-pointer"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>الموقع</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Museum Accession Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-accession-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#DFDFD7] bg-white p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DFDFD7] pb-4">
              <div>
                <p className="font-mono text-xs text-[#555C57]">
                  {selectedItem.accessionCode} · {selectedItem.categoryLabel}
                </p>
                <h3
                  id="modal-accession-title"
                  className="mt-1.5 font-display text-2xl font-bold text-[#161A18]"
                >
                  {selectedItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="إغلاق النافذة"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#DFDFD7] text-[#161A18] hover:border-[#115E46] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedItem.imageUrl && (
              <div className="mt-5">
                <HeritageImage
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  imgClassName="aspect-[16/9]"
                />
              </div>
            )}

            {/* Museum Accession Metadata Grid */}
            <dl className="mt-5 divide-y divide-[#DFDFD7] border-t border-b border-[#DFDFD7] text-sm">
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#555C57]">الحقبة التاريخية</dt>
                <dd className="col-span-2 text-[#161A18]">{selectedItem.eraLabel}</dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#555C57]">التاريخ الموثق</dt>
                <dd className="col-span-2 font-mono text-[#161A18] tabular-nums">
                  {selectedItem.dateLabel}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-medium text-[#555C57]">المصدر / الموقع</dt>
                <dd className="col-span-2 text-[#161A18]">{selectedItem.provenance}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <p className="text-sm leading-[1.8] text-[#161A18]">{selectedItem.summary}</p>
              <blockquote className="mt-4 border border-[#DFDFD7] bg-[#F7F7F4] p-4 font-display text-lg leading-relaxed text-[#161A18]">
                {selectedItem.excerpt}
              </blockquote>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDFD7] pt-4">
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedItem.id)}
                className="inline-flex items-center gap-1.5 border border-[#DFDFD7] bg-[#F7F7F4] px-4 py-2 text-xs font-medium text-[#161A18] hover:border-[#9A6B2F] cursor-pointer"
              >
                <Bookmark
                  className="h-3.5 w-3.5 text-[#9A6B2F]"
                  fill={bookmarkedIds.includes(selectedItem.id) ? 'currentColor' : 'none'}
                />
                <span>
                  {bookmarkedIds.includes(selectedItem.id) ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
                </span>
              </button>

              {selectedItem.linkedMarkerId && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedItem;
                    setSelectedItem(null);
                    onLocateOnMap(target.eraId, target.linkedMarkerId);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#115E46] px-5 py-2 text-xs font-medium text-white hover:bg-[#0D4A37] cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>عرض الموقع على الخريطة التاريخية</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
