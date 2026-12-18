export interface RealmPortal {
  id: 'thema' | 'arcana' | 'arbor' | 'iching' | 'alchimia';
  vertexIndex: number; // 0=Top (Spirit), 1=Right-Top, 2=Right-Bot, 3=Left-Bot, 4=Left-Top
  roman: string;
  title: string;
  subtitle: string;
  elementLatin: string;
  url: string;
  domain: string;
  color: string;
  secondary: string;
  soundSignature: string;
  summary: string;
  highlights: [string, string, string];
}

export const REALM_PORTALS: RealmPortal[] = [
  {
    id: 'thema',
    vertexIndex: 0,
    roman: 'I',
    title: 'THEMA CAELESTE',
    subtitle: 'Astrologia · Effemeridi Reali VSOP87',
    elementLatin: 'AETHER · SPIRITO',
    url: 'https://megatema.trifase.online',
    domain: 'megatema.trifase.online',
    color: '#3bf5b0',
    secondary: '#e8b84b',
    soundSignature: 'Re Dorico · Campane FM',
    summary:
      'Astrolabio 3D multi-piano con calcolo astronomico reale del Tema Natale, Triade Sovrana, Matrice delle Effemeridi, XII Case, Zoom Doppia Reliquia e Stele PNG.',
    highlights: ['ASTROLABIO 3D', 'VSOP87 REALE', 'STELE PNG'],
  },
  {
    id: 'arcana',
    vertexIndex: 1,
    roman: 'II',
    title: 'ARCANA MAIORA',
    subtitle: 'XXII Arcani Maggiori · Nicolas Conver 1760',
    elementLatin: 'AURUM · LUCE',
    url: 'https://tarocchi.trifase.online',
    domain: 'tarocchi.trifase.online',
    color: '#e8b84b',
    secondary: '#e84a3c',
    soundSignature: 'La Minore · Arpa Notturna',
    summary:
      'Stesa cerimoniale 11+11 con carte storiche ad alta risoluzione (862×1535) dotate di spessore fisico 3D, Cartomante incappucciato e oltre 100 simboli interattivi al cursore.',
    highlights: ['XXII ARCANI HI-RES', 'SPESSORE 3D', 'SIMBOLISMO HOVER'],
  },
  {
    id: 'arbor',
    vertexIndex: 2,
    roman: 'III',
    title: 'ARBOR VITAE',
    subtitle: 'Qabbalah Ermetica · X Sephiroth & XXII Sentieri',
    elementLatin: 'AQUA · SAPIENTIA',
    url: 'https://arbor.trifase.online',
    domain: 'arbor.trifase.online',
    color: '#5da9e9',
    secondary: '#e8b84b',
    soundSignature: 'Do Lidio · Campane Cristallo',
    summary:
      'Albero della Vita 3D navigabile con 11 Reliquie Hi-Res scolpite (inclusa Da’at nascosta), i 22 Sentieri ebraici collegati agli Arcani e i flussi animati Folgore & Serpente.',
    highlights: ['XI RELIQUIE HI-RES', 'FOLGORE & SERPENTE', 'PONTE XXII SENTIERI'],
  },
  {
    id: 'iching',
    vertexIndex: 3,
    roman: 'IV',
    title: 'ORACULUM MUTATIONUM',
    subtitle: 'I Ching · LXIV Esagrammi & Ruota Bagua',
    elementLatin: 'AER · MUTATIO',
    url: 'https://iching.trifase.online',
    domain: 'iching.trifase.online',
    color: '#4cc9f0',
    secondary: '#e84a3c',
    soundSignature: 'Re Pentatonico · Guqin & Bronzo',
    summary:
      'Lancio 3D delle tre monete antiche di bronzo con linee mobili che mutano dal vivo l’esagramma, Ruota Bagua degli VIII Trigrammi e Codice Binario completo dei 64 Esagrammi.',
    highlights: ['III MONETE 3D', 'LINEE MOBILI', 'LXIV ESAGRAMMI'],
  },
  {
    id: 'alchimia',
    vertexIndex: 4,
    roman: 'V',
    title: 'ARS ALCHEMICA',
    subtitle: 'Scrivania Alchemica · Magnum Opus & Kamea',
    elementLatin: 'IGNIS · TRANSMUTATIO',
    url: 'https://alchimia.trifase.online',
    domain: 'alchimia.trifase.online',
    color: '#e84a3c',
    secondary: '#e8964b',
    soundSignature: 'Mi Frigio · Glass Armonica',
    summary:
      'Scrivania alchemica 3D pixel-art con le 7 ampolle dei Metalli Planetari, Athanor a 4 Fasi (Nigredo→Rubedo), Tavola Smeraldina e Forgia di Sigilli Planetari Kamea in PNG.',
    highlights: ['SCRIVANIA 3D', 'MAGNUM OPUS', 'FORGIA SIGILLI PNG'],
  },
];
