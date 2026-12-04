import {useState} from 'react';
import {Menu, X} from 'lucide-react';

interface HeaderNavProps {
  onStartLearning: () => void;
}

const NAV_LINKS = [
  {href: '#timeline', label: 'المسار الزمني'},
  {href: '#atlas', label: 'الخرائط التاريخية'},
  {href: '#lessons', label: 'الدروس النظرية'},
  {href: '#sources', label: 'المصادر التاريخية'},
  {href: '#archive', label: 'الأرشيف'},
];

export function HeaderNav({onStartLearning}: HeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-t-[3px] border-t-[#D21034] border-b-2 border-b-[#006233] bg-white/95 backdrop-blur-sm">
      <div className="border-b border-[#006233]/20 bg-[#006233] text-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-center px-5 py-1.5 text-center text-xs font-semibold lg:px-8">
          <span>من تصميم الاستاذ حميدي البشير · نوفمبر 2026</span>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-5 py-3.5 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-display text-2xl font-extrabold tracking-tight text-[#006233] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006233]"
        >
          أطلس الجزائر
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3F4541]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#006233] after:absolute after:bottom-0 after:right-0 after:h-[2px] after:w-0 after:bg-[#D21034] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006233]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartLearning}
            className="hidden sm:inline-flex items-center justify-center bg-[#006233] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#004D28] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006233]"
          >
            ابدأ التعلم
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#006233]/35 bg-white text-[#006233] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#006233]/20 bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#161A18]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 border-b border-[#006233]/15 last:border-b-0 hover:text-[#006233]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartLearning();
              }}
              className="mt-2 w-full bg-[#006233] px-4 py-2.5 text-sm font-medium text-white"
            >
              ابدأ التعلم
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
