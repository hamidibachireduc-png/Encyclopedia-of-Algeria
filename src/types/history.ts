export type EraId =
  | 'numidia'
  | 'islamic-states'
  | 'ottoman-regency'
  | 'emir-abdelkader'
  | 'popular-resistance'
  | 'liberation-revolution';

export type MarkerKind = 'capital' | 'battle' | 'city' | 'monument' | 'congress';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface MapMarker {
  id: string;
  name: string;
  historicalName?: string;
  kind: MarkerKind;
  lat: number;
  lng: number;
  year: string;
  summary: string;
  details: string;
  sourceCitation: string;
}

export interface TerritoryPolygon {
  id: string;
  label: string;
  fillColor: string;
  strokeColor: string;
  points: GeoPoint[];
  description: string;
}

export interface HistoricalRoute {
  id: string;
  label: string;
  color: string;
  dashed?: boolean;
  points: GeoPoint[];
  description: string;
}

export interface HistoricalEra {
  id: EraId;
  indexNumber: string;
  title: string;
  shortTitle: string;
  period: string;
  subtitle: string;
  overview: string;
  keyFigures: string[];
  imageUrl?: string;
  imageCaption: string;
  territories: TerritoryPolygon[];
  routes: HistoricalRoute[];
  markers: MapMarker[];
  cartographicNote: string;
  primarySourceReference: string;
}

export interface AnnotatedClause {
  id: string;
  phrase: string;
  explanation: string;
  historicalContext: string;
}

export interface ChronologyItem {
  id: string;
  year: number;
  displayYear: string;
  event: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceRef: string;
}

export interface LessonStage {
  title: string;
  paragraphs: string[];
  keyConcepts: {
    term: string;
    definition: string;
  }[];
  bookCitation: {
    bookId: string;
    referenceNote: string;
  };
  keyTakeaway: string;
}

export interface InteractiveLesson {
  id: string;
  eraId: EraId;
  indexNumber: string;
  title: string;
  durationMinutes: number;
  theoreticalOverview: string;
  referencedBookIds: string[];
  objectives: string[];
  stages: LessonStage[];
  primaryDocument: {
    title: string;
    attribution: string;
    year: string;
    introText: string;
    clauses: AnnotatedClause[];
  };
  chronologyChallenge: {
    prompt: string;
    items: ChronologyItem[];
  };
  quiz: QuizQuestion[];
  featuredMapMarkerId: string;
}

export type ArchiveCategory = 'treaty' | 'monument' | 'historiography';

export interface ArchiveItem {
  id: string;
  accessionCode: string;
  title: string;
  eraId: EraId;
  eraLabel: string;
  category: ArchiveCategory;
  categoryLabel: string;
  dateLabel: string;
  provenance: string;
  summary: string;
  excerpt: string;
  imageUrl?: string;
  linkedMarkerId?: string;
}

export interface LearnerProgress {
  completedLessons: string[];
  quizScores: Record<string, number>;
  bookmarkedArchiveIds: string[];
  exploredMarkers: string[];
}
