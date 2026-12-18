export type ElementType = 'fuoco' | 'terra' | 'aria' | 'acqua';

export interface CardSymbol {
  id: string;
  name: string;
  category: string;
  color: string; // Hex accent for live chroma-sampling
  /** Bounding region on the card face in % (0..100) */
  x: number;
  y: number;
  w: number;
  h: number;
  shape: 'circle' | 'rect';
  meaning: string;
  resonance: string;
}

export interface MajorArcana {
  id: number; // 0..21
  roman: string;
  nameIt: string;
  nameFr: string;
  archetype: string;
  element: ElementType;
  chroma: string; // Primary Live Chroma-Sampling hex
  keywords: [string, string, string];
  summary: string;
  light: string;
  shadow: string;
  /** Local override path (user drop-in) */
  localPaths: string[];
  /** Wikimedia Commons Jean Dodal 1701 Marseille high-res fallback */
  remoteUrl: string;
  symbols: CardSymbol[];
}
