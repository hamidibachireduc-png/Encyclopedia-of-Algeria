import {useMemo, useState} from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  MapPin,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ALGERIA_BORDER_POLYGON,
  MAP_BOUNDS,
  MEDITERRANEAN_COAST_EAST,
  MEDITERRANEAN_COAST_WEST,
  PHYSICAL_REGIONS,
  pointsToSvgPath,
  projectGeo,
} from '../data/algeriaGeography';
import {HISTORICAL_ERAS} from '../data/historicalEras';
import {EraId, HistoricalEra, MapMarker, MarkerKind} from '../types/history';
import {HeritageImage} from './HeritageImage';

interface HistoricalAtlasProps {
  activeEraId: EraId;
  selectedMarkerId: string | null;
  exploredMarkers: string[];
  onSelectEra: (eraId: EraId) => void;
  onSelectMarker: (markerId: string) => void;
  onOpenLessonForEra: (eraId: EraId) => void;
}

const MARKER_KIND_LABELS: Record<MarkerKind, string> = {
  capital: 'عاصمة / مقر حكم',
  battle: 'معركة / مقاومة',
  city: 'حاضرة / ميناء',
  monument: 'معلم أثري',
  congress: 'مؤتمر / حدث مفصلي',
};

const MARKER_KIND_COLORS: Record<MarkerKind, string> = {
  capital: '#115E46',
  battle: '#8B261D',
  city: '#1D4E78',
  monument: '#9A6B2F',
  congress: '#161A18',
};

const LAT_GRATICULES = [20, 25, 30, 35];
const LNG_GRATICULES = [-5, 0, 5, 10];

export function HistoricalAtlas({
  activeEraId,
  selectedMarkerId,
  exploredMarkers,
  onSelectEra,
  onSelectMarker,
  onOpenLessonForEra,
}: HistoricalAtlasProps) {
  const [showTerritories, setShowTerritories] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRelief, setShowRelief] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [focusNorth, setFocusNorth] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [highlightedTerritoryId, setHighlightedTerritoryId] = useState<string | null>(null);

  const activeEraIndex = HISTORICAL_ERAS.findIndex((e) => e.id === activeEraId);
  const activeEra: HistoricalEra =
    HISTORICAL_ERAS[activeEraIndex >= 0 ? activeEraIndex : 0];

  const activeMarker: MapMarker = useMemo(() => {
    const found = activeEra.markers.find((m) => m.id === selectedMarkerId);
    return found ?? activeEra.markers[0];
  }, [activeEra, selectedMarkerId]);

  const algeriaPath = useMemo(() => pointsToSvgPath(ALGERIA_BORDER_POLYGON, true), []);
  const westCoastPath = useMemo(
    () => pointsToSvgPath(MEDITERRANEAN_COAST_WEST, false),
    []
  );
  const eastCoastPath = useMemo(
    () => pointsToSvgPath(MEDITERRANEAN_COAST_EAST, false),
    []
  );

  // Dynamic SVG viewBox supports clean zoom and North-focus framing without layout shift
  const computedViewBox = useMemo(() => {
    if (focusNorth) {
      // Focus on Northern Algeria & High Plateaus (lat 32.5 - 38.0)
      const baseW = 540 / zoomLevel;
      const baseH = 290 / zoomLevel;
      const cx = 425;
      const cy = 155;
      return `${cx - baseW / 2} ${cy - baseH / 2} ${baseW} ${baseH}`;
    }
    const baseW = MAP_BOUNDS.width / zoomLevel;
    const baseH = MAP_BOUNDS.height / zoomLevel;
    const cx = MAP_BOUNDS.width / 2;
    const cy = MAP_BOUNDS.height / 2 - 10;
    return `${cx - baseW / 2} ${cy - baseH / 2} ${baseW} ${baseH}`;
  }, [focusNorth, zoomLevel]);

  const handleStepEra = (delta: number) => {
    const nextIdx =
      (activeEraIndex + delta + HISTORICAL_ERAS.length) % HISTORICAL_ERAS.length;
    onSelectEra(HISTORICAL_ERAS[nextIdx].id);
    setHighlightedTerritoryId(null);
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(1.9, Number((z + 0.25).toFixed(2))));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
  const handleResetView = () => {
    setZoomLevel(1);
    setFocusNorth(false);
    setHighlightedTerritoryId(null);
  };

  return (
    <section id="atlas" className="border-b-2 border-[#006233] bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Section Heading & Step Controls */}
        <div className="flex flex-col gap-4 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              الأطلس الجغرافي التاريخي
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              خرائط بإحداثيات موثّقة
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              استكشف تحولات الخريطة الجزائرية عبر الست حقب
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStepEra(-1)}
              className="inline-flex items-center gap-1.5 border border-[#DFDFD7] bg-[#F7F7F4] px-3.5 py-2 text-xs font-medium text-[#161A18] transition-colors hover:border-[#115E46] whitespace-nowrap cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>الحقبة السابقة</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepEra(1)}
              className="inline-flex items-center gap-1.5 border border-[#DFDFD7] bg-[#F7F7F4] px-3.5 py-2 text-xs font-medium text-[#161A18] transition-colors hover:border-[#115E46] whitespace-nowrap cursor-pointer"
            >
              <span>الحقبة التالية</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Era Selector Strip */}
        <div
          role="tablist"
          aria-label="اختيار الحقبة التاريخية"
          className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {HISTORICAL_ERAS.map((era) => {
            const isActive = era.id === activeEra.id;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  onSelectEra(era.id);
                  setHighlightedTerritoryId(null);
                }}
                className={`flex flex-col items-start border-2 p-3 text-right transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006233] ${
                  isActive
                    ? 'border-[#006233] border-t-[#D21034] bg-[#006233] text-white'
                    : 'border-[#006233]/25 bg-[#F5FAF7] text-[#161A18] hover:border-[#006233]'
                }`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-white/85' : 'text-[#D21034]'
                  }`}
                >
                  {era.indexNumber} / {era.period}
                </span>
                <span className="mt-1 text-xs font-semibold leading-snug line-clamp-1">
                  {era.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Two-Zone Sandbox: Map Stage (63%) + Dossier Deck (37%) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-[#F8FAF8]">
            {/* Map Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFDFD7] bg-[#EFEFEA] px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#161A18] ml-1">
                  <Layers className="h-3.5 w-3.5 text-[#115E46]" />
                  <span>الطبقات:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowTerritories((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showTerritories
                      ? 'border-[#115E46] bg-white text-[#115E46]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  النطاقات التاريخية
                </button>
                <button
                  type="button"
                  onClick={() => setShowRoutes((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showRoutes
                      ? 'border-[#115E46] bg-white text-[#115E46]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  المسارات والمحاور
                </button>
                <button
                  type="button"
                  onClick={() => setShowRelief((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showRelief
                      ? 'border-[#115E46] bg-white text-[#115E46]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  التضاريس
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrid((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showGrid
                      ? 'border-[#115E46] bg-white text-[#115E46]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  الشبكة
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFocusNorth((v) => !v)}
                  className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    focusNorth
                      ? 'border-[#115E46] bg-[#115E46] text-white'
                      : 'border-[#DFDFD7] bg-white text-[#161A18] hover:border-[#115E46]'
                  }`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>{focusNorth ? 'كامل التراب' : 'تكبير الشمال'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="تكبير الخريطة"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#DFDFD7] bg-white text-[#161A18] hover:border-[#115E46] cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="تصغير الخريطة"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#DFDFD7] bg-white text-[#161A18] hover:border-[#115E46] cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="إعادة ضبط العرض"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#DFDFD7] bg-white text-[#161A18] hover:border-[#115E46] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* SVG Cartographic Viewport */}
            <div className="relative overflow-hidden bg-[#E5EEF1] atlas-grid-pattern">
              <svg
                viewBox={computedViewBox}
                className="h-[460px] w-full sm:h-[560px] lg:h-[620px]"
                role="img"
                aria-label={`خريطة تاريخية تفاعلية لحقبة ${activeEra.title}`}
              >
                {/* Mediterranean Sea Label */}
                <text
                  x={projectGeo(37.65, 3.2).x}
                  y={projectGeo(37.65, 3.2).y}
                  textAnchor="middle"
                  fill="#1D4E78"
                  fillOpacity="0.65"
                  fontSize={focusNorth ? '8' : '11'}
                  fontWeight="600"
                >
                  البحر الأبيض المتوسط
                </text>

                {/* Coordinate Graticule */}
                {showGrid && (
                  <g stroke="#161A18" strokeOpacity="0.09" strokeWidth="0.75">
                    {LAT_GRATICULES.map((lat) => {
                      const p1 = projectGeo(lat, MAP_BOUNDS.minLng);
                      const p2 = projectGeo(lat, MAP_BOUNDS.maxLng);
                      return (
                        <g key={`lat-${lat}`}>
                          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} strokeDasharray="3 4" />
                          <text
                            x={p1.x + 8}
                            y={p1.y - 4}
                            fill="#555C57"
                            fillOpacity="0.7"
                            fontSize={focusNorth ? '6' : '8.5'}
                            stroke="none"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {lat}°N
                          </text>
                        </g>
                      );
                    })}
                    {LNG_GRATICULES.map((lng) => {
                      const p1 = projectGeo(MAP_BOUNDS.maxLat, lng);
                      const p2 = projectGeo(MAP_BOUNDS.minLat, lng);
                      return (
                        <g key={`lng-${lng}`}>
                          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} strokeDasharray="3 4" />
                          <text
                            x={p1.x + 4}
                            y={p2.y - 8}
                            fill="#555C57"
                            fillOpacity="0.7"
                            fontSize={focusNorth ? '6' : '8.5'}
                            stroke="none"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {lng === 0 ? '0°' : lng > 0 ? `${lng}°E` : `${Math.abs(lng)}°W`}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Surrounding Landmass & Maghreb Coastline Context */}
                <path
                  d={westCoastPath}
                  fill="none"
                  stroke="#9AA39C"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <path
                  d={eastCoastPath}
                  fill="none"
                  stroke="#9AA39C"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Base Algeria Territory Silhouette */}
                <path
                  d={algeriaPath}
                  fill="#F7F6F0"
                  stroke="#7D857E"
                  strokeWidth={focusNorth ? '1.1' : '1.4'}
                />

                {/* Era Historical Territory Polygons */}
                {showTerritories &&
                  activeEra.territories.map((territory) => {
                    const isHighlighted = highlightedTerritoryId === territory.id;
                    return (
                      <path
                        key={territory.id}
                        d={pointsToSvgPath(territory.points, true)}
                        fill={territory.fillColor}
                        fillOpacity={
                          highlightedTerritoryId && !isHighlighted ? 0.35 : 0.92
                        }
                        stroke={territory.strokeColor}
                        strokeWidth={isHighlighted ? (focusNorth ? 2 : 2.6) : focusNorth ? 1.1 : 1.5}
                        onMouseEnter={() => setHighlightedTerritoryId(territory.id)}
                        onMouseLeave={() => setHighlightedTerritoryId(null)}
                        className="transition-opacity duration-200 cursor-pointer"
                      />
                    );
                  })}

                {/* Physical Geography Labels */}
                {showRelief &&
                  PHYSICAL_REGIONS.map((region) => {
                    const {x, y} = projectGeo(region.lat, region.lng);
                    return (
                      <text
                        key={region.id}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        fill="#555C57"
                        fillOpacity="0.6"
                        fontSize={focusNorth ? '6.5' : '9'}
                        fontStyle="italic"
                        pointerEvents="none"
                      >
                        {region.name}
                      </text>
                    );
                  })}

                {/* Historical Routes & Axes */}
                {showRoutes &&
                  activeEra.routes.map((route) => (
                    <path
                      key={route.id}
                      d={pointsToSvgPath(route.points, false)}
                      fill="none"
                      stroke={route.color}
                      strokeWidth={focusNorth ? '1.6' : '2.2'}
                      strokeDasharray={route.dashed ? '5 4' : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}

                {/* Interactive Historical Markers */}
                {activeEra.markers.map((marker) => {
                  const {x, y} = projectGeo(marker.lat, marker.lng);
                  const isSelected = activeMarker.id === marker.id;
                  const color = MARKER_KIND_COLORS[marker.kind];
                  const scale = focusNorth ? 0.68 : 1;

                  return (
                    <g
                      key={marker.id}
                      transform={`translate(${x}, ${y}) scale(${scale})`}
                      onClick={() => onSelectMarker(marker.id)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={`${marker.name} — ${marker.year}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectMarker(marker.id);
                        }
                      }}
                    >
                      {/* Selection halo */}
                      {isSelected && (
                        <circle
                          r="15"
                          fill={color}
                          fillOpacity="0.16"
                          stroke={color}
                          strokeWidth="1.2"
                        />
                      )}

                      {/* Distinct symbol geometry by marker type */}
                      {marker.kind === 'capital' && (
                        <g>
                          <rect
                            x="-6.5"
                            y="-6.5"
                            width="13"
                            height="13"
                            fill="#FFFFFF"
                            stroke={color}
                            strokeWidth="2.2"
                          />
                          <rect x="-2.5" y="-2.5" width="5" height="5" fill={color} />
                        </g>
                      )}

                      {marker.kind === 'battle' && (
                        <polygon
                          points="0,-8 7,0 0,8 -7,0"
                          fill={isSelected ? color : '#FFFFFF'}
                          stroke={color}
                          strokeWidth="2.2"
                        />
                      )}

                      {marker.kind === 'congress' && (
                        <polygon
                          points="-4,-7 4,-7 8,0 4,7 -4,7 -8,0"
                          fill={isSelected ? color : '#FFFFFF'}
                          stroke={color}
                          strokeWidth="2"
                        />
                      )}

                      {marker.kind === 'monument' && (
                        <g>
                          <polygon
                            points="0,-8 7,5 -7,5"
                            fill={isSelected ? color : '#FFFFFF'}
                            stroke={color}
                            strokeWidth="2"
                          />
                        </g>
                      )}

                      {marker.kind === 'city' && (
                        <circle
                          r="6"
                          fill={isSelected ? color : '#FFFFFF'}
                          stroke={color}
                          strokeWidth="2.2"
                        />
                      )}

                      {/* Crisp readable marker label with halo */}
                      <text
                        y="-13"
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight={isSelected ? '700' : '600'}
                        fill="#161A18"
                        stroke="#F7F7F4"
                        strokeWidth="3.2"
                        paintOrder="stroke"
                      >
                        {marker.name}
                      </text>
                    </g>
                  );
                })}

                {/* Compass Rose Indicator */}
                {!focusNorth && (
                  <g transform="translate(692, 650)" aria-hidden="true">
                    <circle r="19" fill="#FFFFFF" fillOpacity="0.88" stroke="#DFDFD7" strokeWidth="1" />
                    <path d="M0 -13 L3.5 -3 L0 -5 L-3.5 -3 Z" fill="#115E46" />
                    <path d="M0 13 L3.5 3 L0 5 L-3.5 3 Z" fill="#9AA39C" />
                    <text
                      y="-15"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fill="#161A18"
                    >
                      ش
                    </text>
                  </g>
                )}
              </svg>

              {/* Map Bottom Scale & Symbol Key */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDFD7] bg-white px-4 py-2.5 text-[11px] text-[#555C57]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border-2 border-[#115E46] bg-white" />
                    <span>عاصمة</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rotate-45 border-2 border-[#8B261D] bg-white" />
                    <span>معركة / مقاومة</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#1D4E78] bg-white" />
                    <span>حاضرة / ميناء</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-0 w-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-[#9A6B2F]" />
                    <span>معلم أثري</span>
                  </span>
                </div>
                <span className="font-mono tabular-nums">
                  المقياس النسبي: الجزائر (2.38 مليون كلم²)
                </span>
              </div>
            </div>

            {/* Cartographic Note Below Map */}
            <div className="border-t border-[#DFDFD7] bg-[#F7F7F4] px-4 py-3 text-xs leading-relaxed text-[#555C57]">
              <strong className="font-semibold text-[#161A18]">ملاحظة كارتوغرافية: </strong>
              {activeEra.cartographicNote}
            </div>
          </div>

          {/* Right Dossier & Control Deck */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
            {/* Active Site / Marker Dossier Card */}
            <div className="border-2 border-[#006233]/40 border-t-4 border-t-[#D21034] bg-[#F5FAF7] p-5">
              <div className="flex items-center justify-between gap-3 border-b border-[#006233]/20 pb-3">
                <div className="flex items-center gap-2 text-xs text-[#555C57]">
                  <MapPin className="h-3.5 w-3.5 text-[#D21034]" />
                  <span>{MARKER_KIND_LABELS[activeMarker.kind]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeMarker.year}</span>
                </div>
                <span className="font-mono text-[11px] text-[#555C57] tabular-nums" dir="ltr">
                  {activeMarker.lat.toFixed(2)}°N, {activeMarker.lng.toFixed(2)}°E
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-[#006233]">
                {activeMarker.name}
              </h3>
              {activeMarker.historicalName && (
                <p className="mt-0.5 text-xs font-medium text-[#D21034]">
                  التسمية التاريخية: {activeMarker.historicalName}
                </p>
              )}

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#161A18]">
                {activeMarker.summary}
              </p>
              <p className="mt-2.5 text-sm leading-[1.75] text-[#3F4541]">
                {activeMarker.details}
              </p>

              <div className="mt-4 border-t border-[#006233]/20 pt-3 text-xs leading-relaxed text-[#555C57]">
                <span className="font-semibold text-[#006233]">التوثيق المصدري: </span>
                {activeMarker.sourceCitation}
              </div>

              {/* Quick Marker Chips Selector within current era */}
              <div className="mt-4 border-t border-[#006233]/20 pt-3">
                <p className="mb-2 text-xs font-medium text-[#555C57]">
                  مواقع الحقبة ({activeEra.markers.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeEra.markers.map((m) => {
                    const isCurrent = m.id === activeMarker.id;
                    const isExplored = exploredMarkers.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelectMarker(m.id)}
                        className={`border px-2.5 py-1 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                          isCurrent
                            ? 'border-[#006233] bg-[#006233] text-white'
                            : isExplored
                            ? 'border-[#006233]/40 bg-white text-[#006233] hover:border-[#006233]'
                            : 'border-[#DFDFD7] bg-white text-[#161A18] hover:border-[#006233]'
                        }`}
                      >
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Era Context & Territories Legend */}
            <div className="border-2 border-[#006233]/35 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#D21034]">
                  ملف الحقبة {activeEra.indexNumber}
                </span>
                <span className="font-mono text-xs text-[#006233] tabular-nums">
                  {activeEra.period}
                </span>
              </div>

              <h3 className="mt-2 font-display text-xl font-bold text-[#006233]">
                {activeEra.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3F4541]">
                {activeEra.overview}
              </p>

              {/* Territory Legend Items */}
              <div className="mt-4 space-y-2 border-t border-[#DFDFD7] pt-3">
                <p className="text-xs font-medium text-[#555C57]">
                  النطاقات الإقليمية (مرر المؤشر للتمييز على الخريطة):
                </p>
                {activeEra.territories.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onMouseEnter={() => setHighlightedTerritoryId(t.id)}
                    onMouseLeave={() => setHighlightedTerritoryId(null)}
                    onClick={() =>
                      setHighlightedTerritoryId((prev) => (prev === t.id ? null : t.id))
                    }
                    className={`flex w-full items-start gap-2.5 border p-2.5 text-right transition-colors cursor-pointer ${
                      highlightedTerritoryId === t.id
                        ? 'border-[#115E46] bg-[#F7F7F4]'
                        : 'border-[#DFDFD7]/70 bg-white hover:bg-[#F7F7F4]'
                    }`}
                  >
                    <span
                      className="mt-1 h-3 w-3 shrink-0 border"
                      style={{backgroundColor: t.fillColor, borderColor: t.strokeColor}}
                      aria-hidden="true"
                    />
                    <span className="text-xs leading-relaxed text-[#161A18]">
                      <strong className="block font-semibold">{t.label}</strong>
                      <span className="text-[#555C57]">{t.description}</span>
                    </span>
                  </button>
                ))}
              </div>

              {/* Era Visual Asset */}
              <div className="mt-4 border-t border-[#DFDFD7] pt-4">
                <HeritageImage
                  src={activeEra.imageUrl}
                  alt={activeEra.title}
                  caption={activeEra.imageCaption}
                  variant={activeEra.id === 'liberation-revolution' ? 'revolution' : 'default'}
                  imgClassName="aspect-[4/3]"
                />
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onOpenLessonForEra(activeEra.id)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#115E46] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0D4A37] cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>الانتقال إلى الدرس التفاعلي لهذه الحقبة</span>
                </button>
                <p className="text-[11px] leading-relaxed text-[#555C57]">
                  <Compass className="inline h-3 w-3 ml-1 text-[#9A6B2F]" />
                  المراجع: {activeEra.primarySourceReference}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
