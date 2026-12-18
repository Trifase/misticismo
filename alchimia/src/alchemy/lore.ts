export type ArtifactCategory = 'metallo' | 'opera' | 'testo' | 'principio';

export interface DeskArtifact {
  id: string;
  name: string;
  latin: string;
  symbol: string;
  category: ArtifactCategory;
  planetOrStage: string;
  color: string;
  /** Position on the Alchemist's Desk (0..1 normalized X, Y) */
  x: number;
  y: number;
  w: number;
  h: number;
  motto: string;
  lore: string;
  practice: string;
  correspondence: string;
}

export interface OpusStage {
  id: string;
  name: string;
  italian: string;
  color: string;
  symbol: string;
  desc: string;
}

export const OPUS_STAGES: OpusStage[] = [
  {
    id: 'nigredo',
    name: 'NIGREDO',
    italian: 'Opera al Nero · Putrefazione',
    color: '#6e7b85',
    symbol: 'Corvo · Saturno',
    desc: 'Dissoluzione delle vecchie forme, discesa nella materia prima e confronto con l’ombra. Senza la notte del Nigredo nessun oro può nascere.',
  },
  {
    id: 'albedo',
    name: 'ALBEDO',
    italian: 'Opera al Bianco · Purificazione',
    color: '#e8e3d7',
    symbol: 'Cigno · Luna',
    desc: 'Lavaggio dell’anima dalle scorie: la coscienza si fa limpida come argento lunare, riconciliando le polarità interiori.',
  },
  {
    id: 'citrinitas',
    name: 'CITRINITAS',
    italian: 'Opera al Giallo · Risveglio Solare',
    color: '#e8b84b',
    symbol: 'Aquila · Alba',
    desc: 'La luce lunare si trasmuta in oro dell’aurora: l’intelletto diventa sapienza diretta e chiarezza irradiante.',
  },
  {
    id: 'rubedo',
    name: 'RUBEDO',
    italian: 'Opera al Rosso · Pietra Filosofale',
    color: '#e84a3c',
    symbol: 'Fenice · Sole Rosso',
    desc: 'Compimento supremo della Grande Opera: unione incandescente di spirito e materia, creazione della Pietra Filosofale.',
  },
];

export const DESK_ARTIFACTS: DeskArtifact[] = [
  // --- UPPER APOTHECARY SHELF: THE 7 PLANETARY METALS ---
  {
    id: 'aurum',
    name: 'Oro',
    latin: 'Aurum',
    symbol: '☉',
    category: 'metallo',
    planetOrStage: 'Sole · Cuore dell’Opera',
    color: '#e8b84b',
    x: 0.14,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Aurum nostrum non est aurum vulgi.»',
    lore: 'Il metallo incorruttibile, specchio del Sole sulla terra. Nell’alchimia interiore l’Oro è la coscienza integrata, libera da paura e menzogna.',
    practice: 'Calcinazione solare: portare alla luce ciò che è autentico e immortale.',
    correspondence: 'Domenica · Cuore · Rubedo',
  },
  {
    id: 'argentum',
    name: 'Argento',
    latin: 'Argentum',
    symbol: '☽',
    category: 'metallo',
    planetOrStage: 'Luna · Specchio Astrale',
    color: '#c9d6e2',
    x: 0.26,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Speculum animae in nocte.»',
    lore: 'Metallo freddo e ricettivo governato dalla Luna: riflette la luce senza bruciare, presiedendo ai sogni, alla memoria e alla fase dell’Albedo.',
    practice: 'Distillazione lunare: purificare le emozioni fino alla trasparenza.',
    correspondence: 'Lunedì · Cervello/Inconscio · Albedo',
  },
  {
    id: 'hydrargyrum',
    name: 'Mercurio',
    latin: 'Hydrargyrum',
    symbol: '☿',
    category: 'metallo',
    planetOrStage: 'Mercurio · Argento Vivo',
    color: '#3bf5b0',
    x: 0.38,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Solve et Coagula.»',
    lore: 'Unico metallo liquido a temperatura ambiente: messaggero fluido capace di sciogliere e riunire gli opposti. È lo spirito vitale che anima l’Opera.',
    practice: 'Sublimazione: rendere volatile ciò che è fisso e fisso ciò che è volatile.',
    correspondence: 'Mercoledì · Polmoni/Parola · Tria Prima',
  },
  {
    id: 'cuprum',
    name: 'Rame',
    latin: 'Cuprum',
    symbol: '♀',
    category: 'metallo',
    planetOrStage: 'Venere · Armonia Vitale',
    color: '#e8964b',
    x: 0.5,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Amor vincit materiam.»',
    lore: 'Conduttore caldo di colore rosso-dorato, sacro a Venere e all’isola di Cipro. Incarna la forza d’attrazione, l’arte e la bellezza che unisce.',
    practice: 'Coniunctio: armonizzare forze contrarie attraverso desiderio e grazia.',
    correspondence: 'Venerdì · Reni/Bellezza · Smeraldo',
  },
  {
    id: 'ferrum',
    name: 'Ferro',
    latin: 'Ferrum',
    symbol: '♂',
    category: 'metallo',
    planetOrStage: 'Marte · Volontà Forgiata',
    color: '#e84a3c',
    x: 0.62,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Ignis probat ferrum.»',
    lore: 'Il metallo della spada, del sangue e della tempra nel fuoco. Marte dona il coraggio di tagliare ciò che è marcio e sostenere il calore dell’Athanor.',
    practice: 'Separatio: separare il sottile dallo spesso con decisione chirurgica.',
    correspondence: 'Martedì · Sangue/Forza · Rubedo',
  },
  {
    id: 'stannum',
    name: 'Stagno',
    latin: 'Stannum',
    symbol: '♃',
    category: 'metallo',
    planetOrStage: 'Giove · Espansione Regale',
    color: '#5da9e9',
    x: 0.74,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«Abundantia ordinata.»',
    lore: 'Metallo duttile e sonoro dedicato a Giove: rappresenta la generosità, la visione d’insieme e la capacità di dare architettura nobile all’opera.',
    practice: 'Multiplicatio: accrescere la portata del seme già purificato.',
    correspondence: 'Giovedì · Fegato/Sovranità · Citrinitas',
  },
  {
    id: 'plumbum',
    name: 'Piombo',
    latin: 'Plumbum',
    symbol: '♄',
    category: 'metallo',
    planetOrStage: 'Saturno · Materia Prima',
    color: '#8a99a4',
    x: 0.86,
    y: 0.295,
    w: 0.08,
    h: 0.14,
    motto: '«V.I.T.R.I.O.L. — Visita Interiora Terrae.»',
    lore: 'Il più pesante e oscuro dei metalli, porta d’ingresso della Grande Opera. Nel Piombo grezzo di Saturno si nasconde già il seme dell’Oro Filosofico.',
    practice: 'Putrefactio: accettare il peso del tempo e la disciplina del silenzio.',
    correspondence: 'Sabato · Ossa/Tempo · Nigredo',
  },

  // --- LOWER DESK SURFACE: THE 5 MAJOR INSTRUMENTS ---
  {
    id: 'athanor',
    name: 'L’Athanor',
    latin: 'Magnum Opus · Crogiolo',
    symbol: '🜂',
    category: 'opera',
    planetOrStage: 'Forno Alchemico · IV Fasi',
    color: '#e84a3c',
    x: 0.18,
    y: 0.66,
    w: 0.16,
    h: 0.24,
    motto: '«Ignis natura renovatur integra.»',
    lore: 'Il forno lento e costante in cui la Materia Prima attraversa Nigredo, Albedo, Citrinitas e Rubedo. Clicca il pulsante di trasmutazione nel Grimorio per avanzare la Grande Opera!',
    practice: 'Mantenere un fuoco interiore mite ma inestinguibile senza mai avere fretta.',
    correspondence: 'Fuoco Segreto · Pietra Filosofale',
  },
  {
    id: 'alambicco',
    name: 'L’Alambicco',
    latin: 'Tria Prima · Distillazione',
    symbol: '🜍',
    category: 'principio',
    planetOrStage: 'Zolfo · Mercurio · Sale',
    color: '#e8964b',
    x: 0.36,
    y: 0.66,
    w: 0.13,
    h: 0.22,
    motto: '«Zolfo è l’Anima, Mercurio lo Spirito, Sale il Corpo.»',
    lore: 'Secondo Paracelso ogni cosa vivente nasce dall’equilibrio dei Tria Prima: Zolfo (principio attivo/passione), Mercurio (mediatore fluido/intelletto) e Sale (struttura/corpo).',
    practice: 'Riconoscere quale dei tre principi è in eccesso o in difetto dentro di te.',
    correspondence: 'Paracelso · Spirito, Anima, Corpo',
  },
  {
    id: 'grimorio',
    name: 'Il Grande Grimorio',
    latin: 'Liber Sigillorum · Kamea',
    symbol: '✡',
    category: 'testo',
    planetOrStage: 'Quadrati Magici Planetari',
    color: '#e8b84b',
    x: 0.52,
    y: 0.68,
    w: 0.16,
    h: 0.24,
    motto: '«Nomen est omen · Forma est vis.»',
    lore: 'Il libro aperto al centro della scrivania custodisce i Quadrati Magici Planetari (Kamea). Apri la scheda FORGIA SIGILLI a destra per incidere un sigillo geometrico dalla tua intenzione.',
    practice: 'Condensare un desiderio in un simbolo puro che parla direttamente all’inconscio.',
    correspondence: 'Agrippa · De Occulta Philosophia',
  },
  {
    id: 'tabula',
    name: 'Tavola Smeraldina',
    latin: 'Tabula Smaragdina',
    symbol: '❖',
    category: 'testo',
    planetOrStage: 'Ermete Trismegisto',
    color: '#3bf5b0',
    x: 0.7,
    y: 0.66,
    w: 0.13,
    h: 0.22,
    motto: '«Quod est inferius est sicut quod est superius.»',
    lore: '«È vero senza menzogna, certo e verissimo: ciò che è in basso è come ciò che è in alto, e ciò che è in alto è come ciò che è in basso, per compiere i miracoli della Cosa Unica.»',
    practice: 'Leggere il mondo esterno come specchio esatto del proprio laboratorio interiore.',
    correspondence: 'Ermetismo · Principio di Corrispondenza',
  },
  {
    id: 'elementi',
    name: 'I IV Elementi',
    latin: 'Quattuor Elementa',
    symbol: '⊕',
    category: 'principio',
    planetOrStage: 'Ignis · Aqua · Aer · Terra',
    color: '#e84a3c',
    x: 0.85,
    y: 0.66,
    w: 0.13,
    h: 0.22,
    motto: '«Ex quattuor fit Quintessentia.»',
    lore: 'Fuoco (Caldo+Secco), Aria (Caldo+Umido), Acqua (Freddo+Umido) e Terra (Freddo+Secco) danzano attorno alla Quinta Essenza (Etere) che li trascende e li governa.',
    practice: 'Equilibrare azione (Fuoco), pensiero (Aria), sentire (Acqua) e concretezza (Terra).',
    correspondence: 'Quinta Essenza · Croce Elementale',
  },
];
