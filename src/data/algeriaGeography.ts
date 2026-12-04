import {GeoPoint} from '../types/history';

export const MAP_BOUNDS = {
  minLng: -9.8,
  maxLng: 12.8,
  minLat: 18.2,
  maxLat: 38.2,
  width: 760,
  height: 720,
  padX: 40,
  padY: 40,
};

export function projectGeo(lat: number, lng: number): {x: number; y: number} {
  const usableW = MAP_BOUNDS.width - MAP_BOUNDS.padX * 2;
  const usableH = MAP_BOUNDS.height - MAP_BOUNDS.padY * 2;
  const x =
    ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * usableW +
    MAP_BOUNDS.padX;
  const y =
    ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * usableH +
    MAP_BOUNDS.padY;
  return {x: Number(x.toFixed(1)), y: Number(y.toFixed(1))};
}

export function pointsToSvgPath(points: GeoPoint[], closed = true): string {
  if (points.length === 0) return '';
  const cmds = points.map((pt, i) => {
    const {x, y} = projectGeo(pt.lat, pt.lng);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  });
  return closed ? `${cmds.join(' ')} Z` : cmds.join(' ');
}

// Accurate calibrated geographic outline of Algeria (clockwise from NW coast near Marsa Ben M'Hidi)
export const ALGERIA_BORDER_POLYGON: GeoPoint[] = [
  {lat: 35.08, lng: -2.21}, // Marsa Ben M'Hidi
  {lat: 35.30, lng: -1.45}, // Beni Saf
  {lat: 35.72, lng: -0.65}, // Oran
  {lat: 35.95, lng: 0.08},  // Mostaganem
  {lat: 36.52, lng: 1.32},  // Tenes
  {lat: 36.76, lng: 3.06},  // Algiers
  {lat: 36.91, lng: 4.15},  // Dellys / Azzefoun
  {lat: 36.75, lng: 5.06},  // Bejaia
  {lat: 36.82, lng: 5.77},  // Jijel
  {lat: 37.07, lng: 6.48},  // Collo
  {lat: 36.90, lng: 7.75},  // Annaba
  {lat: 36.92, lng: 8.64},  // El Kala / Tunisian border coast
  {lat: 36.48, lng: 8.38},  // Souk Ahras border
  {lat: 35.42, lng: 8.34},  // Tebessa border
  {lat: 34.48, lng: 7.80},  // Negrine
  {lat: 33.42, lng: 7.62},  // El Oued east
  {lat: 32.15, lng: 8.95},  // Borj El Khadra north
  {lat: 30.24, lng: 9.54},  // Ghadames tri-point
  {lat: 28.10, lng: 9.85},  // Illizi east
  {lat: 26.25, lng: 9.60},  // Serouenout
  {lat: 24.45, lng: 10.35}, // Ghat / Djanet border
  {lat: 23.52, lng: 11.98}, // Salvador Pass (easternmost tip)
  {lat: 21.85, lng: 10.20}, // Niger border east
  {lat: 20.42, lng: 7.65},  // Niger border central
  {lat: 19.12, lng: 5.78},  // In Guezzam (southernmost tip)
  {lat: 20.15, lng: 3.15},  // Tin Zaouatine
  {lat: 21.25, lng: 1.05},  // Bordj Badji Mokhtar
  {lat: 24.98, lng: -4.85}, // Chenachane / Mali-Mauritania line
  {lat: 27.30, lng: -8.67}, // Tindouf westernmost corner
  {lat: 28.72, lng: -8.67}, // Draa / West Tindouf
  {lat: 29.65, lng: -5.95}, // Oued Draa / Tabelbala
  {lat: 31.12, lng: -3.72}, // Bechar / Taghit west
  {lat: 32.15, lng: -1.65}, // Figuig / Beni Ounif
  {lat: 33.65, lng: -1.60}, // Mecheria west
  {lat: 34.68, lng: -1.75}, // Maghnia
];

// Surrounding North African continental landmass so Algeria never floats as an isolated island
export const SURROUNDING_CONTINENT_POLYGON: GeoPoint[] = [
  {lat: 35.85, lng: -5.40}, // Tangier
  {lat: 35.25, lng: -3.90}, // Al Hoceima
  {lat: 35.15, lng: -2.95}, // Nador
  {lat: 35.08, lng: -2.21}, // Marsa Ben M'Hidi
  {lat: 36.92, lng: 8.64},  // El Kala
  {lat: 37.28, lng: 9.87},  // Bizerte
  {lat: 36.85, lng: 10.32}, // Tunis / Carthage
  {lat: 35.82, lng: 10.64}, // Sousse
  {lat: 34.74, lng: 10.76}, // Sfax
  {lat: 33.88, lng: 10.10}, // Gabes
  {lat: 32.90, lng: 12.10}, // Tripolitania coast
  {lat: 32.60, lng: 13.50}, // East Libya extension
  {lat: 17.50, lng: 13.50}, // Southeast frame
  {lat: 17.50, lng: -10.50}, // Southwest frame
  {lat: 32.00, lng: -10.50}, // Atlantic coast Morocco
  {lat: 34.00, lng: -6.85}, // Rabat
];

// Neighbor border lines for realistic geopolitical context
export const NEIGHBOR_BORDERS: GeoPoint[][] = [
  // Tunisia - Libya border
  [
    {lat: 33.17, lng: 11.55},
    {lat: 32.15, lng: 10.70},
    {lat: 30.24, lng: 9.54},
  ],
  // Libya - Niger border
  [
    {lat: 23.52, lng: 11.98},
    {lat: 22.80, lng: 13.50},
  ],
  // Niger - Mali border
  [
    {lat: 19.12, lng: 4.20},
    {lat: 17.50, lng: 4.20},
  ],
  // Mauritania - Mali border
  [
    {lat: 25.00, lng: -4.85},
    {lat: 25.00, lng: -6.40},
    {lat: 17.50, lng: -6.40},
  ],
  // Morocco - Mauritania/Western border
  [
    {lat: 27.67, lng: -8.67},
    {lat: 27.67, lng: -10.50},
  ],
];

export interface NeighborLabel {
  name: string;
  lat: number;
  lng: number;
}

export const NEIGHBOR_LABELS: NeighborLabel[] = [
  {name: 'تونس', lat: 34.5, lng: 9.6},
  {name: 'ليبيا', lat: 27.8, lng: 11.6},
  {name: 'النيجر', lat: 19.3, lng: 9.8},
  {name: 'مالي', lat: 19.6, lng: -1.4},
  {name: 'موريتانيا', lat: 22.4, lng: -7.8},
  {name: 'المغرب', lat: 32.8, lng: -5.4},
];

// Topographic Relief Biomes clipped inside Algeria
export const TELL_BELT_POLYGON: GeoPoint[] = [
  {lat: 35.15, lng: -2.25},
  {lat: 37.20, lng: 8.70},
  {lat: 35.70, lng: 8.50},
  {lat: 35.30, lng: 4.50},
  {lat: 34.90, lng: 0.50},
  {lat: 34.40, lng: -1.90},
];

export const HIGH_PLATEAUS_POLYGON: GeoPoint[] = [
  {lat: 34.90, lng: -1.90},
  {lat: 35.40, lng: 4.50},
  {lat: 35.70, lng: 8.50},
  {lat: 34.00, lng: 8.00},
  {lat: 33.40, lng: 2.50},
  {lat: 33.10, lng: -1.70},
];

export const GRAND_ERG_OCCIDENTAL_POLYGON: GeoPoint[] = [
  {lat: 32.00, lng: -1.20},
  {lat: 31.80, lng: 2.20},
  {lat: 29.60, lng: 2.40},
  {lat: 29.30, lng: -0.90},
  {lat: 30.80, lng: -2.10},
];

export const GRAND_ERG_ORIENTAL_POLYGON: GeoPoint[] = [
  {lat: 33.20, lng: 5.50},
  {lat: 32.80, lng: 8.80},
  {lat: 29.80, lng: 9.40},
  {lat: 29.20, lng: 6.20},
  {lat: 31.40, lng: 4.90},
];

export const HOGGAR_MASSIF_POLYGON: GeoPoint[] = [
  {lat: 24.80, lng: 4.20},
  {lat: 24.40, lng: 7.40},
  {lat: 22.10, lng: 7.50},
  {lat: 21.80, lng: 4.30},
  {lat: 23.20, lng: 3.60},
];

export const TASSILI_MASSIF_POLYGON: GeoPoint[] = [
  {lat: 26.80, lng: 7.40},
  {lat: 26.30, lng: 9.90},
  {lat: 23.60, lng: 11.60},
  {lat: 23.40, lng: 8.80},
  {lat: 25.10, lng: 7.10},
];

// Major historical rivers & wadis
export const ALGERIA_RIVERS: {id: string; name: string; points: GeoPoint[]}[] = [
  {
    id: 'chelif',
    name: 'وادي الشلف',
    points: [
      {lat: 34.80, lng: 2.30},
      {lat: 35.60, lng: 2.60},
      {lat: 36.25, lng: 2.00},
      {lat: 36.15, lng: 0.90},
      {lat: 36.04, lng: 0.13},
    ],
  },
  {
    id: 'tafna',
    name: 'وادي التافنة',
    points: [
      {lat: 34.72, lng: -1.45},
      {lat: 35.02, lng: -1.42},
      {lat: 35.30, lng: -1.45},
    ],
  },
  {
    id: 'soummam',
    name: 'وادي الصومام',
    points: [
      {lat: 36.25, lng: 4.20},
      {lat: 36.50, lng: 4.58},
      {lat: 36.74, lng: 5.06},
    ],
  },
  {
    id: 'rhumel',
    name: 'وادي الرمال',
    points: [
      {lat: 36.05, lng: 6.20},
      {lat: 36.36, lng: 6.61},
      {lat: 36.82, lng: 6.30},
    ],
  },
  {
    id: 'saoura',
    name: 'وادي الساورة',
    points: [
      {lat: 31.60, lng: -2.20},
      {lat: 30.12, lng: -2.17},
      {lat: 28.80, lng: -1.30},
      {lat: 27.50, lng: -0.50},
    ],
  },
];

// Mountain ridge chains for topographic relief linework
export const MOUNTAIN_RIDGES: GeoPoint[][] = [
  // Tell Atlas West-Center
  [
    {lat: 35.10, lng: -1.20},
    {lat: 35.85, lng: 1.50},
    {lat: 36.45, lng: 3.10},
    {lat: 36.55, lng: 4.70},
    {lat: 36.40, lng: 6.80},
  ],
  // Saharan Atlas & Aures
  [
    {lat: 32.80, lng: -1.00},
    {lat: 33.75, lng: 1.20},
    {lat: 34.45, lng: 3.50},
    {lat: 35.25, lng: 6.10},
    {lat: 35.45, lng: 7.70},
  ],
];

export const MEDITERRANEAN_COAST_WEST: GeoPoint[] = [
  {lat: 35.85, lng: -5.35},
  {lat: 35.25, lng: -3.90},
  {lat: 35.15, lng: -2.95},
  {lat: 35.08, lng: -2.21},
];

export const MEDITERRANEAN_COAST_EAST: GeoPoint[] = [
  {lat: 36.92, lng: 8.64},
  {lat: 37.28, lng: 9.87},
  {lat: 36.85, lng: 10.32},
  {lat: 35.82, lng: 10.64},
  {lat: 34.74, lng: 10.76},
  {lat: 33.88, lng: 10.10},
  {lat: 32.90, lng: 12.10},
];

export interface PhysicalRegion {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const PHYSICAL_REGIONS: PhysicalRegion[] = [
  {id: 'tell-atlas', name: 'الأطلس التلي', lat: 36.22, lng: 2.35},
  {id: 'high-plateaus', name: 'الهضاب العليا', lat: 34.75, lng: 2.85},
  {id: 'saharan-atlas', name: 'الأطلس الصحراوي', lat: 33.70, lng: 1.60},
  {id: 'aures', name: 'جبال الأوراس', lat: 35.15, lng: 6.55},
  {id: 'erg-occidental', name: 'العرق الغربي الكبير', lat: 30.40, lng: 0.45},
  {id: 'erg-oriental', name: 'العرق الشرقي الكبير', lat: 31.10, lng: 7.40},
  {id: 'tassili', name: 'هضبة طاسيلي ناجر', lat: 25.45, lng: 8.60},
  {id: 'hoggar', name: 'جبال الهقار', lat: 23.25, lng: 5.75},
];
