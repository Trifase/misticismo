export type ElementType = 'fuoco' | 'terra' | 'aria' | 'acqua';
export type ModalityType = 'cardinale' | 'fisso' | 'mutevole';

export interface ZodiacSignInfo {
  index: number;
  id: string;
  name: string;
  latin: string;
  element: ElementType;
  modality: ModalityType;
  ruler: string;
  archetype: string;
  motto: string;
  sunReading: string;
  moonReading: string;
  ascReading: string;
}

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    index: 0,
    id: 'aries',
    name: 'Ariete',
    latin: 'ARIES',
    element: 'fuoco',
    modality: 'cardinale',
    ruler: 'mars',
    archetype: 'L’ARIETE DI OSSIDIANA',
    motto: 'INCEPTIO // SCINTILLA PRIMORDIALE',
    sunReading: 'Nucleo solare forgiato nell’urto iniziale. La tua volontà non negozia con l’inerzia: apre varchi nella roccia viva e trasforma l’istinto in vettore puro.',
    moonReading: 'Emotività ad alta tensione: reagisci in millisecondi, bruci il superfluo e rigeneri il sistema attraverso l’azione diretta e la sfida aperta.',
    ascReading: 'Soglia d’ingresso incandescente. Il mondo ti percepisce come una lama rituale: presenza magnetica, passo deciso, aura di rottura.',
  },
  {
    index: 1,
    id: 'taurus',
    name: 'Toro',
    latin: 'TAURUS',
    element: 'terra',
    modality: 'fisso',
    ruler: 'venus',
    archetype: 'IL MONOLITE DI GIADA',
    motto: 'GRAVITAS // STRUTTURA ETERNA',
    sunReading: 'Identità scolpita nel basalto. Accumuli forza con pazienza geologica, trasformando il desiderio in materia tangibile, bellezza sensoriale e dominio stabile.',
    moonReading: 'Il tuo equilibrio emotivo richiede radici profonde, rituali fisici e territori inviolabili. Quando ti ancori, nessuna tempesta cosmica può spostarti.',
    ascReading: 'Portamento megalitico e magnetismo tattile. Emani calma incrollabile, senso estetico tattile e una gravità che rallenta il caos attorno a te.',
  },
  {
    index: 2,
    id: 'gemini',
    name: 'Gemelli',
    latin: 'GEMINI',
    element: 'aria',
    modality: 'mutevole',
    ruler: 'mercury',
    archetype: 'IL PROTOCOLLO GEMELLO',
    motto: 'DUALITAS // FREQUENZA BINARIA',
    sunReading: 'Coscienza biforcata ad altissima banda. Decodifichi il reale su più canali simultanei, collegando frammenti lontani con ironia tagliente e curiosità inesauribile.',
    moonReading: 'Elabori le emozioni traducendole in segnali, parole e connessioni neurali. Hai bisogno di stimoli continui e aria nuova per non saturare il circuito.',
    ascReading: 'Interfaccia rapida, mutevole, mercuriale. Entri negli spazi come un impulso elettrico che ridisegna subito la conversazione.',
  },
  {
    index: 3,
    id: 'cancer',
    name: 'Cancro',
    latin: 'CANCER',
    element: 'acqua',
    modality: 'cardinale',
    ruler: 'moon',
    archetype: 'LA CRIPTA LUNARE',
    motto: 'MEMORIA // MAREA OCCULTA',
    sunReading: 'Custode delle memorie ancestrali. Dietro la corazza minerale pulsa un oceano percettivo capace di intuire le correnti invisibili prima che emergano.',
    moonReading: 'La Luna è nel suo santuario originario: empatia abissale, radar emotivo millimetrico e un legame sacro con le radici, il rifugio e chi ami.',
    ascReading: 'Aura protettiva e lunare. Filtrando il mondo attraverso l’istinto, accogli solo chi supera la soglia invisibile del tuo tempio.',
  },
  {
    index: 4,
    id: 'leo',
    name: 'Leone',
    latin: 'LEO',
    element: 'fuoco',
    modality: 'fisso',
    ruler: 'sun',
    archetype: 'LA CORONA SOLARE',
    motto: 'IGNIS REX // RADIANZA ASSOLUTA',
    sunReading: 'Il Sole nel proprio trono d’oro. Non sei progettato per l’ombra: la tua essenza irradia creazione, coraggio teatrale e generosità regale.',
    moonReading: 'Cuore fiero e ardente. Hai bisogno di riconoscimento autentico, fedeltà assoluta e spazi dove la tua luce emotiva possa esprimersi senza censura.',
    ascReading: 'Presenza scenica impossibile da ignorare. Entri e il campo gravitazionale della stanza si riallinea attorno alla tua postura.',
  },
  {
    index: 5,
    id: 'virgo',
    name: 'Vergine',
    latin: 'VIRGO',
    element: 'terra',
    modality: 'mutevole',
    ruler: 'mercury',
    archetype: 'L’ALCHIMISTA DEL CODICE',
    motto: 'ORDO // DISTILLAZIONE PURA',
    sunReading: 'Intelligenza chirurgica e sacra. Vedi le micro-fratture nella struttura del mondo e possiedi l’arte pazienti di raffinare il caos in precisione cristallina.',
    moonReading: 'Trovi pace nell’ordine funzionale, nei gesti utili e nell’analisi lucida. Proteggi la tua sensibilità passando ogni emozione al microscopio.',
    ascReading: 'Sguardo selettivo, estetico e analitico. Appari composto, vigile e dotato di una padronanza silenziosa dei dettagli.',
  },
  {
    index: 6,
    id: 'libra',
    name: 'Bilancia',
    latin: 'LIBRA',
    element: 'aria',
    modality: 'cardinale',
    ruler: 'venus',
    archetype: 'LA BILANCIA ASTRALE',
    motto: 'AEQUILIBRIUM // SIMMETRIA SACRA',
    sunReading: 'Architetto di armonie e tensioni calibrate. La tua forza risiede nella diplomazia tagliente, nel culto della proporzione e nell’arte dello specchio relazionale.',
    moonReading: 'Cerchi risonanza estetica e reciprocità emotiva. Il disordine relazionale ti disturba come una nota stonata in un tempio vuoto.',
    ascReading: 'Grazia geometrica e fascino calibrato. Sai modulare la tua frequenza per creare ponti magnetici con chiunque incontri.',
  },
  {
    index: 7,
    id: 'scorpio',
    name: 'Scorpione',
    latin: 'SCORPIUS',
    element: 'acqua',
    modality: 'fisso',
    ruler: 'pluto',
    archetype: 'IL SIGILLO DELL’ABISSO',
    motto: 'TRANSMUTATIO // MORTE E RINASCITA',
    sunReading: 'Potenza sotterranea e sguardo a raggi X. Non temi le zone proibite della psiche: scendi nelle profondità per estrarre verità incandescenti e rinascere più forte.',
    moonReading: 'Emozioni laviche, lealtà totale e istinto difensivo infallibile. Nulla in te è superficiale: ogni legame è un patto inciso nella pietra.',
    ascReading: 'Magnetismo silenzioso e ipnotico. Prima ancora di parlare, chi ti osserva percepisce una profondità impenetrabile.',
  },
  {
    index: 8,
    id: 'sagittarius',
    name: 'Sagittario',
    latin: 'SAGITTARIUS',
    element: 'fuoco',
    modality: 'mutevole',
    ruler: 'jupiter',
    archetype: 'L’ARCO SIDERALE',
    motto: 'HORIZON // VETTORE INFINITO',
    sunReading: 'Esploratore di mappe ignote e visioni filosofiche. La tua freccia punta oltre il confine visibile: vivi per espandere senso, orizzonti e libertà.',
    moonReading: 'Anima nomade che soffoca nelle gabbie. Ritrovi ossigeno nel viaggio, nella conoscenza eretica e nell’ottimismo indomabile.',
    ascReading: 'Energia espansiva e schietta. Trasmetti slancio, ironia cosmica e la promessa di un’avventura fuori scala.',
  },
  {
    index: 9,
    id: 'capricorn',
    name: 'Capricorno',
    latin: 'CAPRICORNUS',
    element: 'terra',
    modality: 'cardinale',
    ruler: 'saturn',
    archetype: 'LA TORRE DI SATURNO',
    motto: 'CULMEN // SOVRANITÀ DEL TEMPO',
    sunReading: 'Stratega del tempo lungo. Costruisci cattedrali dove altri vedono solo roccia nuda, trasformando disciplina, fatica e ambizione in autorità incrollabile.',
    moonReading: 'Contenimento nobile e resistenza estrema. Sotto una superficie stoica custodisci un senso profondo di responsabilità e fedeltà.',
    ascReading: 'Portamento austero, autorevole e magnetico. Il tempo gioca a tuo favore: più avanzi, più diventi essenziale e potente.',
  },
  {
    index: 10,
    id: 'aquarius',
    name: 'Acquario',
    latin: 'AQUARIUS',
    element: 'aria',
    modality: 'fisso',
    ruler: 'uranus',
    archetype: 'IL NODO CYBER-ETERICO',
    motto: 'FUTURUM // FRATTURA DEL CANONE',
    sunReading: 'Antenna sintonizzata sul domani del domani. Rifiuti i dogmi stantii per progettare reti, visioni ribelli e sistemi futuri fuori da ogni schema.',
    moonReading: 'Sensibilità elettrica e indipendente. Ami l’umanità nella sua interezza ma difendi con ferocia lo spazio sacro della tua autonomia mentale.',
    ascReading: 'Aura aliena, elettrica e inclassificabile. Porti subito un’aria di anomalia brillante e lucidità fuori dal tempo.',
  },
  {
    index: 11,
    id: 'pisces',
    name: 'Pesci',
    latin: 'PISCES',
    element: 'acqua',
    modality: 'mutevole',
    ruler: 'neptune',
    archetype: 'L’ORACOLO SOMMERSO',
    motto: 'DISSOLUTIO // ECO DELL’INFINITO',
    sunReading: 'Soglia permeabile tra il visibile e l’onirico. Assorbi simboli, musica e correnti collettive trasformandole in visione mistica e creatività senza argini.',
    moonReading: 'Ricettività oceanica e immaginazione profetica. Senti ciò che non viene detto e guarisci attraverso l’arte, il silenzio e la compassione.',
    ascReading: 'Presenza eterea, cangiante e misteriosa. Ti muovi come un miraggio sull’acqua, sfuggendo a ogni definizione rigida.',
  },
];

export interface PlanetMeta {
  id: string;
  name: string;
  latin: string;
  domain: string;
  color: string;
  isAngle?: boolean;
  retroNote: string;
}

export const PLANET_META: Record<string, PlanetMeta> = {
  sun: {
    id: 'sun',
    name: 'Sole',
    latin: 'SOL INVICTUS',
    domain: 'Identità centrale, volontà sovrana, nucleo vitale e scopo eroico.',
    color: '#E8B84B',
    retroNote: '',
  },
  moon: {
    id: 'moon',
    name: 'Luna',
    latin: 'LUNA OCCULTA',
    domain: 'Inconscio, memoria emotiva, istinto notturno e ritmo interiore.',
    color: '#E4DFD3',
    retroNote: '',
  },
  mercury: {
    id: 'mercury',
    name: 'Mercurio',
    latin: 'MERCURIUS NEXUS',
    domain: 'Architettura mentale, linguaggio, decodifica dei segnali e agilità logica.',
    color: '#6CE8D0',
    retroNote: 'Mercurio Retrogrado: mente criptografica, pensiero laterale e rilettura profonda dei simboli.',
  },
  venus: {
    id: 'venus',
    name: 'Venere',
    latin: 'VENUS AUREA',
    domain: 'Magnetismo, eros, codice estetico, armonia e ciò che attiri a te.',
    color: '#E8956B',
    retroNote: 'Venere Retrograda: estetica eretica, affetti karmici e valori forgiati lontano dalle mode.',
  },
  mars: {
    id: 'mars',
    name: 'Marte',
    latin: 'MARS FERRUM',
    domain: 'Impulso combattivo, desiderio crudo, taglio decisionale e forza cinetica.',
    color: '#E84A3C',
    retroNote: 'Marte Retrogrado: fuoco strategico rivolto all’interno, potenza trattenuta che colpisce con precisione.',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Giove',
    latin: 'IUPPITER MAGNUS',
    domain: 'Espansione, fortuna strutturale, filosofia, abbondanza e visione ampia.',
    color: '#D89E4A',
    retroNote: 'Giove Retrogrado: saggezza autodidatta, espansione spirituale interiore e fortuna anticonvenzionale.',
  },
  saturn: {
    id: 'saturn',
    name: 'Saturno',
    latin: 'SATURNUS CHRONOS',
    domain: 'Tempo, karma, architettura megalitica, limite che tempra e maestria.',
    color: '#A7B2A8',
    retroNote: 'Saturno Retrogrado: autorità costruita dall’interno, riscrittura delle regole paterne e del destino.',
  },
  uranus: {
    id: 'uranus',
    name: 'Urano',
    latin: 'URANUS FULGUR',
    domain: 'Rivoluzione cybernetica, lampo geniale, frattura improvvisa e futuro.',
    color: '#3BF5B0',
    retroNote: 'Urano Retrogrado: ribellione sotterranea, innovazione silenziosa che esplode quando è matura.',
  },
  neptune: {
    id: 'neptune',
    name: 'Nettuno',
    latin: 'NEPTUNUS ABYSSUS',
    domain: 'Misticismo, sogno lucido, dissoluzione dell’ego, estasi e illusione.',
    color: '#5DA9E9',
    retroNote: 'Nettuno Retrogrado: radar spirituale acutissimo, capacità di smascherare gli inganni collettivi.',
  },
  pluto: {
    id: 'pluto',
    name: 'Plutone',
    latin: 'PLUTO NIGER',
    domain: 'Alchimia estrema, potere occulto, rigenerazione atomica e ombra sacra.',
    color: '#C7658A',
    retroNote: 'Plutone Retrogrado: metamorfosi silenziosa e controllo profondo delle proprie correnti sotterranee.',
  },
  northNode: {
    id: 'northNode',
    name: 'Nodo Nord',
    latin: 'CAPUT DRACONIS',
    domain: 'Vettore evolutivo del destino: il territorio ignoto verso cui l’anima accelera.',
    color: '#3BF5B0',
    retroNote: 'Il Nodo Lunare procede naturalmente in moto retrogrado lungo l’eclittica.',
  },
  asc: {
    id: 'asc',
    name: 'Ascendente',
    latin: 'HOROSCOPUS // ASC',
    domain: 'Grado esatto che sorgeva all’orizzonte Est: maschera rituale, corpo e soglia del destino.',
    color: '#3BF5B0',
    isAngle: true,
    retroNote: '',
  },
  mc: {
    id: 'mc',
    name: 'Medio Cielo',
    latin: 'MEDIUM COELI // MC',
    domain: 'Zenit del meridiano: vocazione pubblica, opera megalitica e traccia lasciata nel mondo.',
    color: '#E8B84B',
    isAngle: true,
    retroNote: '',
  },
};

export interface HouseLore {
  number: number;
  roman: string;
  title: string;
  desc: string;
}

export const HOUSES_LORE: HouseLore[] = [
  { number: 1, roman: 'I', title: 'Soglia dell’Io', desc: 'Corpo, presenza immediata, istinto di sopravvivenza e interfaccia col mondo.' },
  { number: 2, roman: 'II', title: 'Camera del Tesoro', desc: 'Risorse materiali, valore personale, radici tangibili e sicurezza.' },
  { number: 3, roman: 'III', title: 'Rete dei Segnali', desc: 'Mente concreta, parola, scrittura, fratelli e spostamenti rapidi.' },
  { number: 4, roman: 'IV', title: 'Cripta delle Origini', desc: 'Radici ancestrali, casa interiore, memoria familiare e fondamenta.' },
  { number: 5, roman: 'V', title: 'Fucina Creativa', desc: 'Gioco, eros, creazione artistica, gioia sovrana e figli.' },
  { number: 6, roman: 'VI', title: 'Officina Rituale', desc: 'Disciplina quotidiana, salute, mestiere, sistemi e alchimia pratica.' },
  { number: 7, roman: 'VII', title: 'Specchio dell’Altro', desc: 'Alleanze, patti sacri, amore elettivo e riflesso relazionale.' },
  { number: 8, roman: 'VIII', title: 'Portale dell’Abisso', desc: 'Trasformazione, mistero, potere condiviso, eredità e rinascita.' },
  { number: 9, roman: 'IX', title: 'Osservatorio Siderale', desc: 'Filosofia, viaggi lontani, visioni superiori e ricerca di senso.' },
  { number: 10, roman: 'X', title: 'Obelisco dello Zenit', desc: 'Destino pubblico, carriera, maestria, reputazione e lascito.' },
  { number: 11, roman: 'XI', title: 'Consiglio del Futuro', desc: 'Reti affini, ideali collettivi, amicizie elettriche e utopie.' },
  { number: 12, roman: 'XII', title: 'Santuario Sommerso', desc: 'Inconscio collettivo, sogni, solitudine fertile e dissoluzione mistica.' },
];

export interface AspectMeta {
  type: 'conjunction' | 'opposition' | 'trine' | 'square' | 'sextile' | 'quincunx';
  name: string;
  angle: number;
  orb: number;
  nature: 'fusione' | 'armonico' | 'teso';
  color: string;
  desc: string;
}

export const ASPECT_DEFS: AspectMeta[] = [
  {
    type: 'conjunction',
    name: 'Congiunzione',
    angle: 0,
    orb: 8,
    nature: 'fusione',
    color: '#E8B84B',
    desc: 'Fusione nucleare di due frequenze planetarie nello stesso punto dell’eclittica.',
  },
  {
    type: 'opposition',
    name: 'Opposizione',
    angle: 180,
    orb: 7.5,
    nature: 'teso',
    color: '#E84A3C',
    desc: 'Polarizzazione assiale a 180°: tensione magnetica che esige integrazione cosciente.',
  },
  {
    type: 'trine',
    name: 'Trigono',
    angle: 120,
    orb: 7,
    nature: 'armonico',
    color: '#3BF5B0',
    desc: 'Circuito superconduttore a 120°: talento innato, flusso organico e grazia strutturale.',
  },
  {
    type: 'square',
    name: 'Quadratura',
    angle: 90,
    orb: 6.5,
    nature: 'teso',
    color: '#E84A3C',
    desc: 'Attrito ortogonale a 90°: motore evolutivo che genera azione, rottura e tempra.',
  },
  {
    type: 'sextile',
    name: 'Sestile',
    angle: 60,
    orb: 5,
    nature: 'armonico',
    color: '#6CE8D0',
    desc: 'Risonanza costruttiva a 60°: finestra di opportunità che si attiva con la volontà.',
  },
  {
    type: 'quincunx',
    name: 'Quinconce',
    angle: 150,
    orb: 3,
    nature: 'teso',
    color: '#C7658A',
    desc: 'Angolo obliquo a 150°: ricalibrazione costante tra due mondi non compatibili.',
  },
];

export const ELEMENT_LABELS: Record<ElementType, { name: string; color: string; motto: string }> = {
  fuoco: { name: 'Fuoco', color: '#E84A3C', motto: 'Volontà · Scintilla · Innesco' },
  terra: { name: 'Terra', color: '#E8B84B', motto: 'Materia · Monolite · Forma' },
  aria: { name: 'Aria', color: '#3BF5B0', motto: 'Segnale · Rete · Intelletto' },
  acqua: { name: 'Acqua', color: '#5DA9E9', motto: 'Abisso · Memoria · Oracolo' },
};

export const MODALITY_LABELS: Record<ModalityType, string> = {
  cardinale: 'Cardinale (Inizio)',
  fisso: 'Fisso (Tenuta)',
  mutevole: 'Mutevole (Transizione)',
};

export function getDignity(planetId: string, signIndex: number): string | null {
  const domicile: Record<string, number[]> = {
    sun: [4],
    moon: [3],
    mercury: [2, 5],
    venus: [1, 6],
    mars: [0, 7],
    jupiter: [8, 11],
    saturn: [9, 10],
    uranus: [10],
    neptune: [11],
    pluto: [7],
  };
  const exaltation: Record<string, number> = {
    sun: 0,
    moon: 1,
    mercury: 5,
    venus: 11,
    mars: 9,
    jupiter: 3,
    saturn: 6,
    uranus: 7,
    neptune: 3,
    pluto: 4,
  };
  const detriment: Record<string, number[]> = {
    sun: [10],
    moon: [9],
    mercury: [8, 11],
    venus: [7, 0],
    mars: [6, 1],
    jupiter: [2, 5],
    saturn: [3, 4],
    uranus: [4],
    neptune: [5],
    pluto: [1],
  };
  const fall: Record<string, number> = {
    sun: 6,
    moon: 7,
    mercury: 11,
    venus: 5,
    mars: 3,
    jupiter: 9,
    saturn: 0,
    uranus: 1,
    neptune: 9,
    pluto: 10,
  };

  if (domicile[planetId]?.includes(signIndex)) return 'DOMICILIO';
  if (exaltation[planetId] === signIndex) return 'ESALTAZIONE';
  if (detriment[planetId]?.includes(signIndex)) return 'ESILIO';
  if (fall[planetId] === signIndex) return 'CADUTA';
  return null;
}

export interface GlossaryEntry {
  title: string;
  subtitle: string;
  body: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  grado: {
    title: 'GRADO ECLITTICO (0° – 29°)',
    subtitle: 'COORDINATA DI PRECISIONE NEL SEGNO',
    body: 'Ogni segno occupa esattamente 30° dello zodiaco (360° totali). I primi 10° formano il 1° Decano (impulso puro), 10°–19° il 2° Decano (consolidamento), 20°–29° il 3° Decano (sintesi matura). Il grado 0° è un portale di innesco primordiale; il grado 29° (anaretico) indica urgenza karmica e maestria estrema.',
  },
  casa: {
    title: 'CASA ASTROLOGICA (I – XII)',
    subtitle: 'CAMPO TERRESTRE D’ESPRESSIONE',
    body: 'Le 12 Case dividono il cielo locale in base all’ora esatta e al luogo di nascita. Mentre il Segno indica “come” un pianeta vibra, la Casa indica “dove” nella vita concreta si manifesta. Le Case Angolari (I, IV, VII, X) sono i quattro pilastri di massima potenza.',
  },
  stato: {
    title: 'DIGNITÀ & MOTO PLANETARIO',
    subtitle: 'FORZA STRUTTURALE DEL PIANETA',
    body: 'Indica quanto il pianeta si trova a proprio agio nel segno occupato (Domicilio, Esaltazione, Esilio, Caduta) e la direzione del suo moto apparente visto dalla Terra (Diretto o Retrogrado R).',
  },
  DOMICILIO: {
    title: 'DOMICILIO · TRONO SOVRANO',
    subtitle: 'MASSIMA RISONANZA ESSENZIALE',
    body: 'Il pianeta abita il segno che governa: dispone di tutte le chiavi del tempio. La sua funzione si esprime in modo limpido, potente, autonomo e senza filtri.',
  },
  ESALTAZIONE: {
    title: 'ESALTAZIONE · OSPITE D’ONORE',
    subtitle: 'ENERGIA AMPLIFICATA E NOBILE',
    body: 'Il pianeta è elevato al grado di ospite sacro: le sue qualità migliori brillano con intensità eroica, ispirazione elevata e magnetismo naturale.',
  },
  ESILIO: {
    title: 'ESILIO · TERRITORIO SPECULARE',
    subtitle: 'TENSIONE CREATIVA E COMPENSAZIONE',
    body: 'Il pianeta si trova nel segno opposto al proprio domicilio. Non è una condanna: genera una frequenza anticonvenzionale, profonda e spesso geniale, forgiata dal superamento del contrasto.',
  },
  CADUTA: {
    title: 'CADUTA · PROVA ALCHEMICA',
    subtitle: 'MAESTRIA CONQUISTATA NELL’ATTRITO',
    body: 'Opposto all’esaltazione: il pianeta opera in terreno impervio. Richiede consapevolezza e lavoro interiore, ma chi integra una Caduta sviluppa un’arma unica e indistruttibile.',
  },
  DIRETTO: {
    title: 'MOTO DIRETTO',
    subtitle: 'FLUSSO ESTROVERSO E LINEARE',
    body: 'Il pianeta avanza naturalmente lungo l’eclittica vista dalla Terra. La sua energia scorre verso l’esterno in modo diretto, visibile e immediato.',
  },
  RETROGRADO: {
    title: 'MOTO RETROGRADO (R)',
    subtitle: 'FREQUENZA CRIPTOGRAFICA E INTERIORE',
    body: 'Per effetto prospettico orbitale, alla tua nascita il pianeta sembrava arretrare nel cielo. La sua forza si ripiega verso l’interno: pensiero laterale, revisione profonda, karma irrisolto e originalità fuori dal coro.',
  },
  jd: {
    title: 'GIORNO GIULIANO (JD)',
    subtitle: 'Orologio Astronomico Continuo',
    body: 'Conteggio continuo dei giorni e frazioni di giorno trascorsi dal mezzogiorno UTC del 1° gennaio 4713 a.C. È il riferimento temporale assoluto usato dalle effemeridi VSOP87 per posizionare i pianeti al secondo d’arco.',
  },
  lst: {
    title: 'TEMPO SIDERALE LOCALE (LST)',
    subtitle: 'ANGOLO DEL MERIDIANO STELLARE',
    body: 'Indica quale Ascensione Retta sta culminando esattamente sul meridiano del tuo luogo di nascita. Determina con precisione chirurgica il Medio Cielo (MC), l’Ascendente (ASC) e tutte le 12 Case.',
  },
  fuoco: {
    title: 'ELEMENTO FUOCO',
    subtitle: 'VOLONTÀ · SCINTILLA · VISIONE',
    body: 'Energia irradiante, coraggio, slancio creativo e istinto eroico. Segni: Ariete, Leone, Sagittario. Il Fuoco accende il destino e rifiuta la mediocrità.',
  },
  terra: {
    title: 'ELEMENTO TERRA',
    subtitle: 'MONOLITE · MATERIA · COSTRUZIONE',
    body: 'Solidità, pragmatismo, resistenza geologica e capacità di trasformare le visioni in opere tangibili. Segni: Toro, Vergine, Capricorno.',
  },
  aria: {
    title: 'ELEMENTO ARIA',
    subtitle: 'SEGNALE · RETE · INTELLETTO',
    body: 'Astrazione, connessione, comunicazione ad alta banda e lucidità prospettica. Segni: Gemelli, Bilancia, Acquario.',
  },
  acqua: {
    title: 'ELEMENTO ACQUA',
    subtitle: 'ABISSO · MEMORIA · INTUIZIONE',
    body: 'Profondità emotiva, radar psichico, empatia magnetica e alchimia trasformativa. Segni: Cancro, Scorpione, Pesci.',
  },
  cardinale: {
    title: 'MODALITÀ CARDINALE',
    subtitle: 'FORZA DI INNESCO E LEADERSHIP',
    body: 'Segni che aprono le stagioni (Ariete, Cancro, Bilancia, Capricorno). Energia iniziatrice: apre strade, lancia cicli e rompe l’inerzia.',
  },
  fisso: {
    title: 'MODALITÀ FISSA',
    subtitle: 'TENUTA MEGALITICA E CONCENTRAZIONE',
    body: 'Segni nel cuore delle stagioni (Toro, Leone, Scorpione, Acquario). Energia di resistenza estrema, determinazione incrollabile e fedeltà alla propria rotta.',
  },
  mutevole: {
    title: 'MODALITÀ MUTEVOLE',
    subtitle: 'ADATTAMENTO, SINTESI E TRANSIZIONE',
    body: 'Segni che chiudono le stagioni (Gemelli, Vergine, Sagittario, Pesci). Energia fluida, poliedrica e mediatrice capace di mutare forma tra due mondi.',
  },
};

export const ELEMENT_ALCHEMY: Record<ElementType, { dominant: string; shadow: string }> = {
  fuoco: {
    dominant:
      'Il tuo tema brucia di combustione propria: hai un motore d’innesco potente, carisma immediato e la necessità vitale di creare, sfidare e aprire nuovi varchi.',
    shadow:
      'Il Fuoco è la tua frequenza più rara: tendi a riflettere o costruire prima di buttarti. Coltivare atti spontanei e rischio creativo riaccende il circuito.',
  },
  terra: {
    dominant:
      'Architettura megalitica: possiedi gravità, senso concreto della realtà e la capacità rara di trasformare intuizioni astratte in sistemi duraturi e tangibili.',
    shadow:
      'La Terra è la tua soglia d’ombra: vivi più nello spirito, nella mente o nelle correnti emotive che nella routine. Rituali fisici e ancore materiali ti potenziano.',
  },
  aria: {
    dominant:
      'Processore siderale ad alta banda: leggi schemi invisibili, connetti mondi distanti e governi il caos attraverso lucidità analitica, linguaggio e visione futura.',
    shadow:
      'L’Aria è la frequenza più silenziosa del tuo cielo: agisci più per istinto, cuore o materia che per distacco teorico. Fermarti a osservare dall’alto amplifica la tua lucidità.',
  },
  acqua: {
    dominant:
      'Sonar abissale attivo: percepisci le correnti sotterranee di persone e ambienti prima che diventino parole. La tua vera forza è l’intuizione alchemica.',
    shadow:
      'L’Acqua è l’elemento più sottile nel tuo tema: proteggi l’equilibrio affidandoti a logica, azione o struttura. Ascoltare i segnali silenziosi del corpo sblocca nuove profondità.',
  },
};

export const MODALITY_DIAGNOSIS: Record<ModalityType, string> = {
  cardinale: 'Ritmo Cardinale dominante: sei un iniziatore di cicli — la tua forza esplode quando tracci la prima linea e guidi il cambiamento.',
  fisso: 'Ritmo Fisso dominante: sei un custode del nucleo — quando scegli una direzione, la tua tenacia geologica piega il tempo.',
  mutevole: 'Ritmo Mutevole dominante: sei un ponte tra mondi — eccelli nella sintesi, nell’adattamento rapido e nella decodifica di sistemi complessi.',
};

export function getSignatureSign(el: ElementType, mod: ModalityType): ZodiacSignInfo {
  return (
    ZODIAC_SIGNS.find((s) => s.element === el && s.modality === mod) || ZODIAC_SIGNS[0]
  );
}

export function getDegreeLore(deg: number): string {
  if (deg === 0) return 'Grado 0° (Portale d’Innesco): energia pura, vergine e dirompente.';
  if (deg === 29) return 'Grado 29° (Anaretico): soglia di massima intensità, sintesi e maestria karmica.';
  if (deg < 10) return '1° Decano (0°–9°): espressione immediata, istintiva e diretta del segno.';
  if (deg < 20) return '2° Decano (10°–19°): fase di radicamento, potenza stabile e maturazione.';
  return '3° Decano (20°–29°): fase di distillazione, visione ampia e preparazione al passaggio.';
}

export function getPlanetSynthesis(
  planetId: string,
  signIndex: number,
  houseNum: number,
  dignity: string | null,
  retrograde: boolean
): string {
  const p = PLANET_META[planetId];
  const s = ZODIAC_SIGNS[signIndex];
  const h = HOUSES_LORE[houseNum - 1];
  if (!p || !s || !h) return '';

  const dignityClause = dignity
    ? ` In stato di ${dignity}, la sua frequenza è marcatamente amplificata sul piano strutturale.`
    : '';
  const retroClause = retrograde && p.retroNote ? ` ${p.retroNote}` : '';

  return `${p.name} incide la matrice in ${s.name} (${s.archetype}), proiettando il proprio vettore nella Casa ${h.roman} — ${h.title}. Qui ${p.domain.toLowerCase()} Si manifesta attraverso il codice ${s.element.toUpperCase()} (${s.modality}), operando nel campo di: ${h.desc.toLowerCase()}${dignityClause}${retroClause}`;
}
