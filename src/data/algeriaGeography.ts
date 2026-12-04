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

// Mediterranean and neighboring Maghreb coastlines for cartographic context
export const MEDITERRANEAN_COAST_WEST: GeoPoint[] = [
  {lat: 35.85, lng: -5.35}, // Tangier/Ceuta
  {lat: 35.25, lng: -3.90}, // Al Hoceima
  {lat: 35.15, lng: -2.95}, // Nador
  {lat: 35.08, lng: -2.21}, // Marsa Ben M'Hidi
];

export const MEDITERRANEAN_COAST_EAST: GeoPoint[] = [
  {lat: 36.92, lng: 8.64},  // El Kala
  {lat: 37.28, lng: 9.87},  // Bizerte
  {lat: 36.85, lng: 10.32}, // Carthage / Tunis
  {lat: 35.82, lng: 10.64}, // Sousse
  {lat: 34.74, lng: 10.76}, // Sfax
  {lat: 33.88, lng: 10.10}, // Gabes
  {lat: 32.90, lng: 12.10}, // Tripolitania coast
];

export interface PhysicalRegion {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const PHYSICAL_REGIONS: PhysicalRegion[] = [
  {id: 'tell-atlas', name: 'سلسلة الأطلس التلي', lat: 36.15, lng: 2.35},
  {id: 'high-plateaus', name: 'الهضاب العليا', lat: 34.80, lng: 2.85},
  {id: 'saharan-atlas', name: 'الأطلس الصحراوي', lat: 33.60, lng: 1.90},
  {id: 'aures', name: 'جبال الأوراس', lat: 35.30, lng: 6.45},
  {id: 'tassili', name: 'هضبة طاسيلي ناجر', lat: 25.40, lng: 8.40},
  {id: 'hoggar', name: 'جبال الهقار', lat: 23.30, lng: 5.80},
  {id: 'erg-occidental', name: 'العرق الغربي الكبير', lat: 30.20, lng: 0.70},
];
