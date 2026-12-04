import {useState} from 'react';
import {Landmark} from 'lucide-react';

interface HeritageImageProps {
  src?: string;
  alt: string;
  caption?: string;
  figureNumber?: string;
  className?: string;
  imgClassName?: string;
  variant?: 'default' | 'revolution';
}

export function HeritageImage({
  src,
  alt,
  caption,
  figureNumber,
  className = '',
  imgClassName = '',
  variant = 'default',
}: HeritageImageProps) {
  const [hasError, setHasError] = useState(false);

  const showFallback = !src || hasError;

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className="relative overflow-hidden border border-[#DFDFD7] bg-[#EFEFEA]">
        {!showFallback ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`w-full object-cover ${imgClassName}`}
          />
        ) : (
          <div
            className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#ECECE5] p-8 text-center ${imgClassName}`}
          >
            {variant === 'revolution' ? (
              <svg
                viewBox="0 0 320 200"
                className="h-44 w-full max-w-[280px] text-[#115E46]"
                fill="none"
                aria-hidden="true"
              >
                <rect x="16" y="16" width="288" height="168" stroke="#DFDFD7" strokeWidth="1" />
                <line x1="16" y1="158" x2="304" y2="158" stroke="#9A6B2F" strokeWidth="1.2" />
                {/* Stylized Maqam Echahid 3-palm monument */}
                <path
                  d="M160 36 C152 72, 144 114, 134 158 L148 158 C154 122, 158 92, 160 66 Z"
                  fill="currentColor"
                  fillOpacity="0.85"
                />
                <path
                  d="M160 36 C168 72, 176 114, 186 158 L172 158 C166 122, 162 92, 160 66 Z"
                  fill="currentColor"
                  fillOpacity="0.65"
                />
                <path
                  d="M160 36 C160 76, 160 116, 160 158"
                  stroke="#9A6B2F"
                  strokeWidth="2.5"
                />
                <circle cx="160" cy="84" r="42" stroke="#9A6B2F" strokeWidth="0.75" strokeDasharray="3 3" />
                <text
                  x="160"
                  y="175"
                  textAnchor="middle"
                  fill="#161A18"
                  fontSize="10"
                  fontFamily="IBM Plex Sans Arabic, sans-serif"
                >
                  الولايات الست التاريخية · 1954 — 1962
                </text>
              </svg>
            ) : (
              <div className="flex flex-col items-center gap-3 py-6 text-[#555C57]">
                <Landmark className="h-8 w-8 stroke-[1.25] text-[#115E46]" />
                <span className="font-display text-base font-bold text-[#161A18]">{alt}</span>
              </div>
            )}
          </div>
        )}
      </div>
      {(caption || figureNumber) && (
        <figcaption className="mt-2.5 flex items-baseline gap-2 text-xs leading-relaxed text-[#555C57]">
          {figureNumber && (
            <span className="font-mono text-[11px] font-medium text-[#115E46] shrink-0">
              {figureNumber}
            </span>
          )}
          {caption && <span>{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
