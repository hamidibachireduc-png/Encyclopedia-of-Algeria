import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Layers,
  MapPin,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {ALGERIA_BORDER_POLYGON} from '../data/algeriaGeography';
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

type AtlasMapStyleType = 'hybrid' | 'terrain' | 'roadmap' | 'satellite';

const MAP_STYLE_OPTIONS: {id: AtlasMapStyleType; label: string}[] = [
  {id: 'hybrid', label: 'هجين (فضائي + حدود)'},
  {id: 'terrain', label: 'تضاريس وجبال'},
  {id: 'roadmap', label: 'خريطة طرق'},
  {id: 'satellite', label: 'قمر صناعي'},
];

const MARKER_KIND_LABELS: Record<MarkerKind, string> = {
  capital: 'عاصمة / مقر حكم',
  battle: 'معركة / مقاومة',
  city: 'حاضرة / ميناء',
  monument: 'معلم أثري',
  congress: 'مؤتمر / حدث مفصلي',
};

const MARKER_KIND_COLORS: Record<MarkerKind, string> = {
  capital: '#006233',
  battle: '#D21034',
  city: '#1D4E78',
  monument: '#9A6B2F',
  congress: '#161A18',
};

const ALGERIA_FULL_CENTER: [number, number] = [28.4, 2.6];
const ALGERIA_FULL_ZOOM = 5;
const ALGERIA_NORTH_CENTER: [number, number] = [35.45, 3.1];
const ALGERIA_NORTH_ZOOM = 7;

function parseRgbaToHexAndOpacity(colorStr: string): {hex: string; opacity: number} {
  const rgbaMatch = colorStr.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/i
  );
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]).toString(16).padStart(2, '0');
    const g = Number(rgbaMatch[2]).toString(16).padStart(2, '0');
    const b = Number(rgbaMatch[3]).toString(16).padStart(2, '0');
    const alpha = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 0.25;
    return {hex: `#${r}${g}${b}`, opacity: Number.isFinite(alpha) ? alpha : 0.25};
  }
  if (colorStr.startsWith('#') && (colorStr.length === 7 || colorStr.length === 4)) {
    return {hex: colorStr, opacity: 0.28};
  }
  return {hex: '#006233', opacity: 0.24};
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMarkerHtml(marker: MapMarker, isSelected: boolean): string {
  const color = MARKER_KIND_COLORS[marker.kind];
  const shapeClass =
    marker.kind === 'battle'
      ? 'rotate-45'
      : marker.kind === 'city'
      ? 'rounded-full'
      : '';
  const containerClasses = isSelected
    ? 'border-2 border-white text-white ring-2 ring-[#D21034] scale-110 shadow-lg'
    : 'border border-[#161A18]/30 bg-white/95 text-[#161A18] hover:scale-105 shadow-md';

  const bgAttr = isSelected ? `style="background-color:${color}"` : '';
  const dotBg = isSelected ? '#FFFFFF' : color;

  return `
    <div dir="rtl" ${bgAttr} class="inline-flex items-center gap-1.5 px-2 py-1 whitespace-nowrap select-none cursor-pointer transition-transform duration-150 ${containerClasses}">
      <span class="inline-block h-2.5 w-2.5 shrink-0 ${shapeClass}" style="background-color:${dotBg}"></span>
      <span class="font-sans text-[11px] font-bold leading-none">${escapeHtml(marker.name)}</span>
    </div>
  `;
}

function buildPopupHtml(marker: MapMarker): string {
  return `
    <div dir="rtl" class="min-w-[200px] max-w-[260px] p-0.5 text-right font-sans">
      <div class="text-[11px] font-semibold text-[#D21034]">
        ${escapeHtml(MARKER_KIND_LABELS[marker.kind])} · ${escapeHtml(marker.year)}
      </div>
      <h4 class="mt-0.5 text-sm font-bold text-[#006233]">
        ${escapeHtml(marker.name)}
      </h4>
      ${
        marker.historicalName
          ? `<p class="text-[11px] text-[#555C57]">${escapeHtml(marker.historicalName)}</p>`
          : ''
      }
      <p class="mt-1.5 text-xs leading-relaxed text-[#292E2B]">
        ${escapeHtml(marker.summary)}
      </p>
    </div>
  `;
}

interface AtlasLeafletStageProps {
  activeEra: HistoricalEra;
  activeMarker: MapMarker;
  mapStyle: AtlasMapStyleType;
  showTerritories: boolean;
  showRoutes: boolean;
  showAlgeriaBorder: boolean;
  highlightedTerritoryId: string | null;
  focusNorth: boolean;
  zoomCommandSeq: number;
  zoomDelta: number;
  resetSeq: number;
  panSeq: number;
  infoWindowOpen: boolean;
  onHighlightTerritory: (id: string | null) => void;
  onSelectMarkerFromMap: (markerId: string) => void;
  onCloseInfoWindow: () => void;
}

function AtlasLeafletStage({
  activeEra,
  activeMarker,
  mapStyle,
  showTerritories,
  showRoutes,
  showAlgeriaBorder,
  highlightedTerritoryId,
  focusNorth,
  zoomCommandSeq,
  zoomDelta,
  resetSeq,
  panSeq,
  infoWindowOpen,
  onHighlightTerritory,
  onSelectMarkerFromMap,
  onCloseInfoWindow,
}: AtlasLeafletStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const borderLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const territoriesLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const routesLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerInstancesRef = useRef<Record<string, L.Marker>>({});

  const onHighlightRef = useRef(onHighlightTerritory);
  const onSelectMarkerRef = useRef(onSelectMarkerFromMap);
  const onCloseInfoRef = useRef(onCloseInfoWindow);
  onHighlightRef.current = onHighlightTerritory;
  onSelectMarkerRef.current = onSelectMarkerFromMap;
  onCloseInfoRef.current = onCloseInfoWindow;

  const isInitialNorthRef = useRef(true);
  const lastZoomSeqRef = useRef(zoomCommandSeq);
  const lastResetSeqRef = useRef(resetSeq);
  const lastPanSeqRef = useRef(panSeq);

  // Initialize Leaflet Map once (zero API keys required)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: ALGERIA_FULL_CENTER,
      zoom: ALGERIA_FULL_ZOOM,
      minZoom: 4,
      maxZoom: 16,
      zoomControl: false,
      attributionControl: true,
    });

    const baseGroup = L.layerGroup().addTo(map);
    const borderGroup = L.layerGroup().addTo(map);
    const territoriesGroup = L.layerGroup().addTo(map);
    const routesGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    map.on('popupclose', () => {
      onCloseInfoRef.current();
    });

    mapRef.current = map;
    baseLayerGroupRef.current = baseGroup;
    borderLayerGroupRef.current = borderGroup;
    territoriesLayerGroupRef.current = territoriesGroup;
    routesLayerGroupRef.current = routesGroup;
    markersLayerGroupRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      baseLayerGroupRef.current = null;
      borderLayerGroupRef.current = null;
      territoriesLayerGroupRef.current = null;
      routesLayerGroupRef.current = null;
      markersLayerGroupRef.current = null;
      markerInstancesRef.current = {};
    };
  }, []);

  // Switch Base Tile Layer freely (public HTTPS tiles, no API keys)
  useEffect(() => {
    const baseGroup = baseLayerGroupRef.current;
    if (!baseGroup) return;

    baseGroup.clearLayers();

    if (mapStyle === 'hybrid') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri World Imagery',
          maxZoom: 17,
        }
      ).addTo(baseGroup);

      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri Boundaries & Places',
          maxZoom: 17,
          opacity: 0.9,
        }
      ).addTo(baseGroup);
    } else if (mapStyle === 'satellite') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri World Imagery',
          maxZoom: 17,
        }
      ).addTo(baseGroup);
    } else if (mapStyle === 'terrain') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri World Topographic',
          maxZoom: 17,
        }
      ).addTo(baseGroup);
    } else {
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          subdomains: 'abcd',
          attribution: '© OpenStreetMap · CARTO',
          maxZoom: 18,
        }
      ).addTo(baseGroup);
    }
  }, [mapStyle]);

  // Algeria Modern Border Layer
  useEffect(() => {
    const borderGroup = borderLayerGroupRef.current;
    if (!borderGroup) return;
    borderGroup.clearLayers();

    if (showAlgeriaBorder) {
      const closedLoop = [...ALGERIA_BORDER_POLYGON, ALGERIA_BORDER_POLYGON[0]].map(
        (p): [number, number] => [p.lat, p.lng]
      );
      L.polyline(closedLoop, {
        color: '#006233',
        weight: 2.5,
        opacity: 0.9,
      }).addTo(borderGroup);
    }
  }, [showAlgeriaBorder]);

  // Historical Era Territories Polygons
  useEffect(() => {
    const territoriesGroup = territoriesLayerGroupRef.current;
    if (!territoriesGroup) return;
    territoriesGroup.clearLayers();

    if (!showTerritories) return;

    activeEra.territories.forEach((territory) => {
      const isHighlighted = highlightedTerritoryId === territory.id;
      const {hex, opacity} = parseRgbaToHexAndOpacity(territory.fillColor);
      const resolvedFillOpacity = highlightedTerritoryId
        ? isHighlighted
          ? Math.min(0.5, opacity + 0.22)
          : 0.1
        : Math.min(0.38, opacity + 0.12);

      const latLngs = territory.points.map((p): [number, number] => [p.lat, p.lng]);
      const poly = L.polygon(latLngs, {
        color: territory.strokeColor,
        opacity: isHighlighted ? 1 : 0.88,
        weight: isHighlighted ? 3.2 : 2,
        fillColor: hex,
        fillOpacity: resolvedFillOpacity,
      });

      poly.on('mouseover', () => onHighlightRef.current(territory.id));
      poly.on('mouseout', () => onHighlightRef.current(null));
      poly.on('click', () =>
        onHighlightRef.current(isHighlighted ? null : territory.id)
      );

      poly.addTo(territoriesGroup);
    });
  }, [activeEra, showTerritories, highlightedTerritoryId]);

  // Historical Routes & Axes
  useEffect(() => {
    const routesGroup = routesLayerGroupRef.current;
    if (!routesGroup) return;
    routesGroup.clearLayers();

    if (!showRoutes) return;

    activeEra.routes.forEach((route) => {
      const latLngs = route.points.map((p): [number, number] => [p.lat, p.lng]);
      L.polyline(latLngs, {
        color: route.color,
        weight: route.dashed ? 2.6 : 3.2,
        opacity: 0.92,
        dashArray: route.dashed ? '8 8' : undefined,
      }).addTo(routesGroup);
    });
  }, [activeEra, showRoutes]);

  // Interactive Era Site Markers & Popups
  useEffect(() => {
    const markersGroup = markersLayerGroupRef.current;
    if (!markersGroup) return;
    markersGroup.clearLayers();
    markerInstancesRef.current = {};

    activeEra.markers.forEach((marker) => {
      const isSelected = activeMarker.id === marker.id;
      const icon = L.divIcon({
        className: 'bg-transparent border-0',
        html: buildMarkerHtml(marker, isSelected),
        iconSize: [0, 0],
        iconAnchor: [0, 12],
      });

      const leafletMarker = L.marker([marker.lat, marker.lng], {
        icon,
        zIndexOffset: isSelected ? 600 : 100,
        title: `${marker.name} — ${marker.year}`,
      });

      leafletMarker.bindPopup(buildPopupHtml(marker), {
        maxWidth: 270,
        closeButton: true,
        offset: [0, -10],
      });

      leafletMarker.on('click', () => {
        onSelectMarkerRef.current(marker.id);
      });

      leafletMarker.addTo(markersGroup);
      markerInstancesRef.current[marker.id] = leafletMarker;

      if (isSelected && infoWindowOpen) {
        leafletMarker.openPopup();
      }
    });
  }, [activeEra, activeMarker.id, infoWindowOpen]);

  // Camera Sync: Focus North vs Full Algeria
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (isInitialNorthRef.current) {
      isInitialNorthRef.current = false;
      return;
    }
    if (focusNorth) {
      map.flyTo(ALGERIA_NORTH_CENTER, ALGERIA_NORTH_ZOOM, {duration: 0.65});
    } else {
      map.flyTo(ALGERIA_FULL_CENTER, ALGERIA_FULL_ZOOM, {duration: 0.65});
    }
  }, [focusNorth]);

  // Camera Sync: Zoom In / Out Buttons
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (zoomCommandSeq === lastZoomSeqRef.current) return;
    lastZoomSeqRef.current = zoomCommandSeq;
    const currentZoom = map.getZoom();
    const nextZoom = Math.max(4, Math.min(16, currentZoom + zoomDelta));
    map.setZoom(nextZoom);
  }, [zoomCommandSeq, zoomDelta]);

  // Camera Sync: Reset View
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (resetSeq === lastResetSeqRef.current) return;
    lastResetSeqRef.current = resetSeq;
    map.closePopup();
    map.flyTo(ALGERIA_FULL_CENTER, ALGERIA_FULL_ZOOM, {duration: 0.65});
  }, [resetSeq]);

  // Camera Sync: Pan to Selected Site Chip / Timeline Link
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (panSeq === lastPanSeqRef.current) return;
    lastPanSeqRef.current = panSeq;
    const targetZoom = Math.max(map.getZoom(), 7);
    map.flyTo([activeMarker.lat, activeMarker.lng], targetZoom, {duration: 0.65});
    const inst = markerInstancesRef.current[activeMarker.id];
    if (inst && infoWindowOpen) {
      inst.openPopup();
    }
  }, [panSeq, activeMarker.id, activeMarker.lat, activeMarker.lng, infoWindowOpen]);

  return (
    <div className="relative isolate z-0 h-[480px] w-full bg-[#DCEAF0] sm:h-[560px] lg:h-[620px]">
      <div
        ref={containerRef}
        dir="ltr"
        className="h-full w-full"
        aria-label="خريطة الجزائر التاريخية التفاعلية"
      />
    </div>
  );
}

export function HistoricalAtlas({
  activeEraId,
  selectedMarkerId,
  exploredMarkers,
  onSelectEra,
  onSelectMarker,
  onOpenLessonForEra,
}: HistoricalAtlasProps) {
  const [mapStyle, setMapStyle] = useState<AtlasMapStyleType>('hybrid');
  const [showTerritories, setShowTerritories] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAlgeriaBorder, setShowAlgeriaBorder] = useState(true);
  const [focusNorth, setFocusNorth] = useState(false);
  const [highlightedTerritoryId, setHighlightedTerritoryId] = useState<string | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(false);

  const [zoomCommandSeq, setZoomCommandSeq] = useState(0);
  const [zoomDelta, setZoomDelta] = useState(0);
  const [resetSeq, setResetSeq] = useState(0);
  const [panSeq, setPanSeq] = useState(0);

  const activeEraIndex = HISTORICAL_ERAS.findIndex((e) => e.id === activeEraId);
  const activeEra: HistoricalEra =
    HISTORICAL_ERAS[activeEraIndex >= 0 ? activeEraIndex : 0];

  const activeMarker: MapMarker = useMemo(() => {
    const found = activeEra.markers.find((m) => m.id === selectedMarkerId);
    return found ?? activeEra.markers[0];
  }, [activeEra, selectedMarkerId]);

  const handleStepEra = (delta: number) => {
    const nextIdx =
      (activeEraIndex + delta + HISTORICAL_ERAS.length) % HISTORICAL_ERAS.length;
    onSelectEra(HISTORICAL_ERAS[nextIdx].id);
    setHighlightedTerritoryId(null);
    setInfoWindowOpen(false);
  };

  const handleZoomIn = () => {
    setZoomDelta(1);
    setZoomCommandSeq((s) => s + 1);
  };

  const handleZoomOut = () => {
    setZoomDelta(-1);
    setZoomCommandSeq((s) => s + 1);
  };

  const handleResetView = () => {
    setFocusNorth(false);
    setHighlightedTerritoryId(null);
    setInfoWindowOpen(false);
    setResetSeq((s) => s + 1);
  };

  const handleSelectMarkerFromMap = useCallback(
    (markerId: string) => {
      onSelectMarker(markerId);
      setInfoWindowOpen(true);
    },
    [onSelectMarker]
  );

  const handleSelectMarkerChip = (markerId: string) => {
    onSelectMarker(markerId);
    setInfoWindowOpen(true);
    setPanSeq((s) => s + 1);
  };

  const handleFocusActiveMarker = () => {
    setInfoWindowOpen(true);
    setPanSeq((s) => s + 1);
  };

  return (
    <section id="atlas" className="border-b-2 border-[#006233] bg-white">
      <div className="mx-auto max-w-[1320px] px-5 py-12 lg:px-8 lg:py-16">
        {/* Section Heading & Step Controls */}
        <div className="flex flex-col gap-4 border-b-2 border-[#006233] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#D21034]">
              الأطلس الجغرافي التاريخي التفاعلي
              <span className="mx-2 text-[#006233]" aria-hidden="true">·</span>
              خرائط فضائية وتضاريس حقيقية بدون مفاتيح
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#006233] text-balance sm:text-4xl">
              استكشف تحولات الخريطة الجزائرية عبر الست حقب
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStepEra(-1)}
              className="inline-flex items-center gap-1.5 border border-[#006233]/30 bg-[#F5FAF7] px-3.5 py-2 text-xs font-medium text-[#006233] transition-colors hover:border-[#006233] hover:bg-[#006233] hover:text-white whitespace-nowrap cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>الحقبة السابقة</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepEra(1)}
              className="inline-flex items-center gap-1.5 border border-[#006233]/30 bg-[#F5FAF7] px-3.5 py-2 text-xs font-medium text-[#006233] transition-colors hover:border-[#006233] hover:bg-[#006233] hover:text-white whitespace-nowrap cursor-pointer"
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
                  setInfoWindowOpen(false);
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
          {/* Interactive Keyless Leaflet Map Canvas */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-2 border-[#006233] border-t-4 border-t-[#D21034] bg-[#F8FAF8]">
            {/* Map Controls & Style Toolbar */}
            <div className="flex flex-col gap-3 border-b border-[#006233]/25 bg-[#F5FAF7] px-4 py-3">
              {/* Row 1: Map Base Type Selector + Zoom/Focus Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#006233] ml-1">
                    نمط الخريطة:
                  </span>
                  {MAP_STYLE_OPTIONS.map((styleOpt) => {
                    const active = mapStyle === styleOpt.id;
                    return (
                      <button
                        key={styleOpt.id}
                        type="button"
                        onClick={() => setMapStyle(styleOpt.id)}
                        className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#006233] bg-[#006233] text-white'
                            : 'border-[#006233]/25 bg-white text-[#161A18] hover:border-[#006233]'
                        }`}
                      >
                        {styleOpt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFocusNorth((v) => !v)}
                    className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      focusNorth
                        ? 'border-[#D21034] bg-[#D21034] text-white'
                        : 'border-[#006233]/35 bg-white text-[#006233] hover:border-[#006233]'
                    }`}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>{focusNorth ? 'كامل الجزائر' : 'تكبير الشمال'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    aria-label="تكبير الخريطة"
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#006233]/30 bg-white text-[#006233] hover:border-[#006233] cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    aria-label="تصغير الخريطة"
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#006233]/30 bg-white text-[#006233] hover:border-[#006233] cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="إعادة ضبط العرض"
                    className="inline-flex h-8 w-8 items-center justify-center border border-[#006233]/30 bg-white text-[#006233] hover:border-[#006233] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Row 2: Historical Layers Toggles */}
              <div className="flex flex-wrap items-center gap-2 border-t border-[#006233]/15 pt-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006233] ml-1">
                  <Layers className="h-3.5 w-3.5 text-[#D21034]" />
                  <span>الطبقات التاريخية:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowTerritories((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showTerritories
                      ? 'border-[#006233] bg-white text-[#006233]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  النطاقات الإقليمية
                </button>
                <button
                  type="button"
                  onClick={() => setShowRoutes((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showRoutes
                      ? 'border-[#006233] bg-white text-[#006233]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  المسارات والمحاور
                </button>
                <button
                  type="button"
                  onClick={() => setShowAlgeriaBorder((v) => !v)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showAlgeriaBorder
                      ? 'border-[#006233] bg-white text-[#006233]'
                      : 'border-[#DFDFD7] bg-transparent text-[#555C57]'
                  }`}
                >
                  الحدود الجزائرية الحالية
                </button>
              </div>
            </div>

            {/* Keyless Realistic Interactive Map Viewport */}
            <AtlasLeafletStage
              activeEra={activeEra}
              activeMarker={activeMarker}
              mapStyle={mapStyle}
              showTerritories={showTerritories}
              showRoutes={showRoutes}
              showAlgeriaBorder={showAlgeriaBorder}
              highlightedTerritoryId={highlightedTerritoryId}
              focusNorth={focusNorth}
              zoomCommandSeq={zoomCommandSeq}
              zoomDelta={zoomDelta}
              resetSeq={resetSeq}
              panSeq={panSeq}
              infoWindowOpen={infoWindowOpen}
              onHighlightTerritory={setHighlightedTerritoryId}
              onSelectMarkerFromMap={handleSelectMarkerFromMap}
              onCloseInfoWindow={() => setInfoWindowOpen(false)}
            />

            {/* Map Bottom Scale & Symbol Key */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#006233]/20 bg-white px-4 py-2.5 text-[11px] text-[#555C57]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-[#006233]" />
                  <span>عاصمة</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#D21034]" />
                  <span>معركة / مقاومة</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1D4E78]" />
                  <span>حاضرة / ميناء</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-[#9A6B2F]" />
                  <span>معلم أثري</span>
                </span>
              </div>
              <span className="font-mono tabular-nums">
                مساحة الجزائر: 2.38 مليون كلم² · اسحب أو كبّر الخريطة بحرية
              </span>
            </div>

            {/* Cartographic Note Below Map */}
            <div className="border-t border-[#006233]/20 bg-[#F5FAF7] px-4 py-3 text-xs leading-relaxed text-[#555C57]">
              <strong className="font-semibold text-[#006233]">ملاحظة كارتوغرافية: </strong>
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

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#006233]">
                    {activeMarker.name}
                  </h3>
                  {activeMarker.historicalName && (
                    <p className="mt-0.5 text-xs font-medium text-[#D21034]">
                      التسمية التاريخية: {activeMarker.historicalName}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleFocusActiveMarker}
                  title="تمركز الخريطة على هذا الموقع"
                  className="inline-flex items-center gap-1 border border-[#006233]/35 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#006233] transition-colors hover:bg-[#006233] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>تحديد الموقع</span>
                </button>
              </div>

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
                        onClick={() => handleSelectMarkerChip(m.id)}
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
                        ? 'border-[#006233] bg-[#F5FAF7]'
                        : 'border-[#006233]/20 bg-white hover:bg-[#F5FAF7]'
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
              <div className="mt-4 border-t border-[#006233]/20 pt-4">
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
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#006233] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#004D28] cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>الانتقال إلى الدرس التفاعلي لهذه الحقبة</span>
                </button>
                <p className="text-[11px] leading-relaxed text-[#555C57]">
                  <Compass className="inline h-3 w-3 ml-1 text-[#D21034]" />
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
