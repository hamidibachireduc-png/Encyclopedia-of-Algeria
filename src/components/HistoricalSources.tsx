import {useEffect, useMemo, useState} from 'react';
import {
  BookMarked,
  BookOpen,
  FileUp,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {HISTORICAL_BOOKS, HistoricalBook} from '../data/booksData';
import {EraId} from '../types/history';

interface HistoricalSourcesProps {
  externalSelectedBookId?: string | null;
  onClearExternalBook?: () => void;
  onLocateEraOnMap: (eraId: EraId) => void;
  onOpenEraLesson: (eraId: EraId) => void;
}

export function HistoricalSources({
  externalSelectedBookId,
  onClearExternalBook,
  onLocateEraOnMap,
  onOpenEraLesson,
}: HistoricalSourcesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBook, setSelectedBook] = useState<HistoricalBook | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<
    Record<string, {name: string; url: string}>
  >({});

  useEffect(() => {
    if (!externalSelectedBookId) return;
    const match = HISTORICAL_BOOKS.find((b) => b.id === externalSelectedBookId);
    if (match) {
      setSelectedBook(match);
    }
  }, [externalSelectedBookId]);

  const handleCloseBookModal = () => {
    setSelectedBook(null);
    onClearExternalBook?.();
  };

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return HISTORICAL_BOOKS;
    return HISTORICAL_BOOKS.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.eraLabel.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  const handleAttachBookFile = (bookId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    const objectUrl = URL.createObjectURL(file);
    setAttachedFiles((prev) => ({
      ...prev,
      [bookId]: {name: file.name, url: objectUrl},
    }));
  };

  return (
    <section
      id="sources"
      className="border-b-2 border-[#006233] bg-[#F5FAF7]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Section Header Styled with Algerian Flag Accent Colors */}
        <div className="flex flex-col gap-4 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              المكتبة المرجعية الموثّقة
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              الكتب العشرة المعتمدة
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              قسم المصادر التاريخية (10 كتب مرجعية)
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#006233]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالعنوان أو المؤلف..."
              aria-label="البحث في الكتب العشرة"
              className="w-full border-2 border-[#006233]/35 bg-white py-2 pr-9 pl-3 text-sm text-[#161A18] placeholder:text-[#555C57] focus:border-[#006233] focus:outline-none"
            />
          </div>
        </div>

        {/* 10 Books Catalog Grid */}
        {filteredBooks.length === 0 ? (
          <div className="mt-8 border-2 border-[#006233]/30 bg-white p-8 text-center">
            <p className="font-display text-xl font-bold text-[#006233]">
              لم يُعثر على كتاب مطابق لبحثك
            </p>
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="mt-3 border border-[#006233] px-4 py-2 text-xs font-semibold text-[#006233] hover:bg-[#006233] hover:text-white cursor-pointer"
            >
              عرض جميع الكتب العشرة
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredBooks.map((book) => {
              const attached = attachedFiles[book.id];
              return (
                <article
                  key={book.id}
                  className="flex flex-col justify-between border border-[#006233]/35 border-t-[3px] border-t-[#D21034] bg-white p-5 transition-colors hover:border-[#006233]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#555C57]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#D21034] tabular-nums">
                          كتاب {book.indexNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#006233]">{book.volumes}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{book.publicationYear}</span>
                      </div>
                      <BookMarked className="h-4 w-4 text-[#006233] shrink-0" />
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold leading-snug text-[#006233]">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#161A18]">
                      تأليف: {book.author}
                      <span className="mx-2 text-[#D21034]" aria-hidden="true">·</span>
                      <span className="font-normal text-[#555C57]">{book.eraLabel}</span>
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#3F4541]">
                      {book.summary}
                    </p>

                    <div className="mt-3 text-xs text-[#555C57]">
                      <span className="font-semibold text-[#161A18]">المحاور: </span>
                      {book.keyTopics.join(' · ')}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#006233]/15 pt-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedBook(book)}
                        className="inline-flex items-center gap-1.5 bg-[#006233] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#004D28] cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>معاينة البطاقة والمقتبس</span>
                      </button>

                      {attached ? (
                        <a
                          href={attached.url}
                          download={attached.name}
                          className="inline-flex items-center gap-1 border border-[#D21034] bg-[#FDF6F7] px-3 py-1.5 text-xs font-medium text-[#D21034] hover:bg-[#D21034] hover:text-white transition-colors"
                        >
                          <span>فتح الملف المرفق ({attached.name})</span>
                        </a>
                      ) : (
                        <label className="inline-flex items-center gap-1.5 border border-[#006233]/40 bg-[#F5FAF7] px-3 py-1.5 text-xs font-medium text-[#006233] hover:border-[#006233] cursor-pointer">
                          <FileUp className="h-3.5 w-3.5" />
                          <span>إرفاق نسخة PDF</span>
                          <input
                            type="file"
                            accept=".pdf,.txt,.doc,.docx"
                            className="sr-only"
                            onChange={(e) => handleAttachBookFile(book.id, e.target.files)}
                          />
                        </label>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onLocateEraOnMap(book.eraFocus)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#555C57] hover:text-[#D21034] cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>الخريطة</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Book Bibliographic Detail Modal */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-book-title"
          onClick={handleCloseBookModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-white p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#006233]/20 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#D21034] tabular-nums">
                  المصدر {selectedBook.indexNumber} · {selectedBook.volumes}
                </p>
                <h3
                  id="modal-book-title"
                  className="mt-1.5 font-display text-2xl font-bold text-[#006233]"
                >
                  {selectedBook.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCloseBookModal}
                aria-label="إغلاق البطاقة"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#006233]/35 text-[#006233] hover:bg-[#006233] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-5 divide-y divide-[#006233]/15 border-t border-b border-[#006233]/20 text-sm">
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-semibold text-[#006233]">المؤلف</dt>
                <dd className="col-span-2 text-[#161A18]">{selectedBook.author}</dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-semibold text-[#006233]">سنة الصدور</dt>
                <dd className="col-span-2 font-mono text-[#161A18] tabular-nums">
                  {selectedBook.publicationYear}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-semibold text-[#006233]">النشر والتوثيق</dt>
                <dd className="col-span-2 text-[#161A18]">{selectedBook.publisherContext}</dd>
              </div>
              <div className="grid grid-cols-3 py-2.5">
                <dt className="font-semibold text-[#006233]">النطاق الزمني</dt>
                <dd className="col-span-2 text-[#161A18]">{selectedBook.eraLabel}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <p className="text-sm leading-[1.85] text-[#161A18]">
                {selectedBook.summary}
              </p>

              <blockquote className="mt-4 border border-[#006233]/30 bg-[#F5FAF7] p-4 font-display text-lg leading-relaxed text-[#063B22]">
                {selectedBook.documentedExcerpt}
              </blockquote>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#006233]/20 pt-4">
              <button
                type="button"
                onClick={() => {
                  const era = selectedBook.eraFocus;
                  handleCloseBookModal();
                  onOpenEraLesson(era);
                }}
                className="inline-flex items-center gap-1.5 border border-[#D21034] bg-white px-4 py-2 text-xs font-semibold text-[#D21034] hover:bg-[#D21034] hover:text-white transition-colors cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>الدرس المرتبط بالكتاب</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const era = selectedBook.eraFocus;
                  handleCloseBookModal();
                  onLocateEraOnMap(era);
                }}
                className="inline-flex items-center gap-1.5 bg-[#006233] px-5 py-2 text-xs font-medium text-white hover:bg-[#004D28] cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>معاينة الحقبة على الخريطة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
