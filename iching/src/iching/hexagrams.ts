export interface Trigram {
  id: number; // 0..7
  /** 3 bits from bottom line to top line (1 = Yang solid, 0 = Yin broken) */
  bits: [0 | 1, 0 | 1, 0 | 1];
  glyph: string;
  hanzi: string;
  pinyin: string;
  nameIt: string;
  nature: string;
  attribute: string;
  direction: string;
  color: string;
  lore: string;
}

export interface Hexagram {
  num: number; // 1..64 King Wen sequence
  /** 6 bits from bottom (line 1) to top (line 6): 1 = Yang, 0 = Yin */
  bits: string; // e.g. '111111'
  hanzi: string;
  pinyin: string;
  nameIt: string;
  upper: number; // Trigram id (0..7)
  lower: number; // Trigram id (0..7)
  judgment: string;
  image: string;
  counsel: string;
}

export const TRIGRAMS: Trigram[] = [
  {
    id: 0,
    bits: [1, 1, 1],
    glyph: '☰',
    hanzi: '乾',
    pinyin: 'Qián',
    nameIt: 'Il Cielo',
    nature: 'Cielo · Forza Creatrice',
    attribute: 'Forte, Creativo, Iniziatore',
    direction: 'Nord-Ovest',
    color: '#4cc9f0',
    lore: 'Pura energia Yang senza ostacoli: il moto incessante delle stelle, la volontà lucida che dà avvio a ogni ciclo.',
  },
  {
    id: 1,
    bits: [0, 0, 0],
    glyph: '☷',
    hanzi: '坤',
    pinyin: 'Kūn',
    nameIt: 'La Terra',
    nature: 'Terra · Ricettività',
    attribute: 'Devoto, Accogliente, Nutritivo',
    direction: 'Sud-Ovest',
    color: '#e8b84b',
    lore: 'Pura energia Yin che accoglie il seme del Cielo e lo porta a compimento: pazienza fertile, sostegno silenzioso.',
  },
  {
    id: 2,
    bits: [1, 0, 0],
    glyph: '☳',
    hanzi: '震',
    pinyin: 'Zhèn',
    nameIt: 'Il Tuono',
    nature: 'Tuono · Risveglio',
    attribute: 'Scuotente, Rapido, Nascente',
    direction: 'Est',
    color: '#3bf5b0',
    lore: 'Una linea Yang che irrompe da sotto due linee Yin: il tuono di primavera che risveglia ciò che dormiva sotto terra.',
  },
  {
    id: 3,
    bits: [0, 1, 0],
    glyph: '☵',
    hanzi: '坎',
    pinyin: 'Kǎn',
    nameIt: 'L’Acqua',
    nature: 'Acqua · Abisso',
    attribute: 'Profondo, Fluido, Pericoloso',
    direction: 'Nord',
    color: '#5da9e9',
    lore: 'Cuore fermo circondato dal fluire: l’acqua scende nei luoghi più bassi senza mai perdere la propria natura veritiera.',
  },
  {
    id: 4,
    bits: [0, 0, 1],
    glyph: '☶',
    hanzi: '艮',
    pinyin: 'Gèn',
    nameIt: 'Il Monte',
    nature: 'Monte · Quiete',
    attribute: 'Immobile, Meditativo, Confine',
    direction: 'Nord-Est',
    color: '#b8c2be',
    lore: 'La quiete solida che chiude un ciclo e prepara il successivo: sapere quando fermarsi è la radice della saggezza.',
  },
  {
    id: 5,
    bits: [0, 1, 1],
    glyph: '☴',
    hanzi: '巽',
    pinyin: 'Xùn',
    nameIt: 'Il Vento',
    nature: 'Vento · Legno Penetrante',
    attribute: 'Mite, Penetrante, Costante',
    direction: 'Sud-Est',
    color: '#3bf5b0',
    lore: 'Come il vento e le radici del legno, penetra dolcemente senza violenza fino a trasformare dall’interno ogni struttura.',
  },
  {
    id: 6,
    bits: [1, 0, 1],
    glyph: '☲',
    hanzi: '離',
    pinyin: 'Lí',
    nameIt: 'Il Fuoco',
    nature: 'Fuoco · Chiarezza',
    attribute: 'Luminoso, Aderente, Consapevole',
    direction: 'Sud',
    color: '#e84a3c',
    lore: 'La fiamma che splende aderendo al proprio combustibile: lucidità dello spirito, bellezza e visione nitida.',
  },
  {
    id: 7,
    bits: [1, 1, 0],
    glyph: '☱',
    hanzi: '兌',
    pinyin: 'Duì',
    nameIt: 'Il Lago',
    nature: 'Lago · Gioia Serena',
    attribute: 'Lieto, Aperto, Comunicativo',
    direction: 'Ovest',
    color: '#4cc9f0',
    lore: 'Acqua ferma che riflette il cielo: gioia autentica che nasce dalla fermezza interiore e nutre lo scambio sincero.',
  },
];

// Compact King Wen 64 Hexagrams table: [num, upper, lower, hanzi, pinyin, nameIt, judgment, counsel]
type RawHex = [number, number, number, string, string, string, string, string];

const RAW_HEXAGRAMS: RawHex[] = [
  [1, 0, 0, '乾', 'Qián', 'Il Creativo', 'Sublime riuscita, propizio è perseverare.', 'Agisci con lucidità sovrana e slancio puro: il momento sostiene chi crea senza esitazione.'],
  [2, 1, 1, '坤', 'Kūn', 'Il Ricettivo', 'Riuscita sublime attraverso la devozione paziente.', 'Non forzare la guida: accogli, osserva e lascia maturare la risposta con forza silenziosa.'],
  [3, 3, 2, '屯', 'Zhūn', 'La Difficoltà Iniziale', 'Il germoglio fatica a rompere la crosta, ma è pieno di vita.', 'Ogni grande inizio nasce nel caos: ordina un passo alla volta e cerca alleati fidati.'],
  [4, 4, 3, '蒙', 'Méng', 'La Stoltezza Giovanile', 'Non io cerco il giovane, ma egli cerca me.', 'Accetta di non sapere ancora tutto: poni la domanda una volta sola con mente aperta.'],
  [5, 3, 0, '需', 'Xū', 'L’Attesa', 'Se sei verace hai luce e riuscita: attendere nutre la forza.', 'Non avere fretta: le nubi salgono in cielo e la pioggia cadrà nel momento esatto.'],
  [6, 0, 3, '訟', 'Sòng', 'La Lite', 'Veracità ostacolata: fermarsi a metà porta salute.', 'Evita di spingere il conflitto fino all’estremo: cerca un arbitro saggio e la misura.'],
  [7, 1, 3, '師', 'Shī', 'L’Esercito', 'Disciplina e guida matura portano riuscita senza macchia.', 'Raccogli le tue energie disperse sotto un solo intento chiaro e ordinato.'],
  [8, 3, 1, '比', 'Bǐ', 'La Solidarietà', 'L’unione sincera attorno a un centro saldo porta fortuna.', 'Cerca alleanze vere e non tardare a rispondere a chi ti tende la mano.'],
  [9, 5, 0, '小畜', 'Xiǎo Chù', 'La Forza Domatrice del Piccolo', 'Nubi dense ma non ancora pioggia: avanza con gesti miti.', 'I tempi non sono maturi per un colpo di forza: persuadi con cura e piccoli passi costanti.'],
  [10, 0, 7, '履', 'Lǚ', 'Il Procedere', 'Calpestare la coda della tigre senza esserne morsi.', 'Muoviti con rispetto, tatto e allegria composta: la misura ti protegge anche sul terreno difficile.'],
  [11, 1, 0, '泰', 'Tài', 'La Pace', 'Il piccolo se ne va, il grande viene: Cielo e Terra comunicano.', 'Stagione di armonia rara e feconda: semina ora progetti durevoli e coltiva gratitudine.'],
  [12, 0, 1, '否', 'Pǐ', 'Il Ristagno', 'Cielo e Terra non si incontrano: ritira il tuo valore all’interno.', 'Non sprecare forze contro un muro fermo: conserva la tua integrità finché il vento non gira.'],
  [13, 0, 6, '同人', 'Tóng Rén', 'L’Associazione fra Uomini', 'Comunione all’aperto: chiarezza e visione condivisa.', 'Supera le piccole fazioni e unisciti agli altri attorno a un ideale limpido e comune.'],
  [14, 6, 0, '大有', 'Dà Yǒu', 'Il Possesso Grande', 'Fuoco alto nel cielo: sublime riuscita e abbondanza.', 'Usa la tua ricchezza di mezzi o talento con generosità e misura, senza arroganza.'],
  [15, 1, 4, '謙', 'Qiān', 'La Modestia', 'Un monte nascosto sotto la terra: il nobile porta a compimento.', 'La vera grandezza non ha bisogno di rumore: abbassare l’ego eleva la tua opera.'],
  [16, 2, 1, '豫', 'Yù', 'Il Fervore', 'Il tuono risuona sulla terra: entusiasmo che muove gli animi.', 'Sfrutta l’onda di ispirazione con musica e ritmo, restando però vigile e lucido.'],
  [17, 7, 2, '隨', 'Suí', 'Il Seguire', 'Adattarsi al flusso del tempo porta riuscita senza colpa.', 'Non imporre uno schema rigido: ascolta il momento presente e riposa quando scende la sera.'],
  [18, 4, 5, '蠱', 'Gǔ', 'L’Emendamento delle Cose Guaste', 'Ciò che è decaduto può essere risanato con coraggio.', 'Affronta la radice di un vecchio problema: tre giorni prima rifletti, tre giorni dopo verifica.'],
  [19, 1, 7, '臨', 'Lín', 'L’Avvicinamento', 'La luce cresce e si avvicina: momento propizio all’azione.', 'Fatti avanti con generosità e apertura, ricordando che ogni primavera va custodita.'],
  [20, 5, 1, '觀', 'Guān', 'La Contemplazione', 'Il vento soffia sulla terra: guarda dall’alto prima di agire.', 'Sospendi l’impulso e osserva il disegno complessivo con sguardo distaccato e sincero.'],
  [21, 6, 2, '噬嗑', 'Shì Kè', 'Il Morso che Spezza', 'Tuono e lampo: un ostacolo va reciso con decisione giusta.', 'Chiarisci ciò che blocca il passaggio con fermezza equa, senza vendetta ma senza esitazione.'],
  [22, 4, 6, '賁', 'Bì', 'L’Avvenenza', 'Fuoco ai piedi del monte: la forma adorna, ma non sostituisce la sostanza.', 'Cura la bellezza e lo stile nei piccoli affari, ma nelle scelte grandi resta essenziale.'],
  [23, 4, 1, '剝', 'Bō', 'La Frantumazione', 'Ciò che è vecchio si sgretola: non è tempo di avanzare.', 'Accetta che una struttura esaurita cada; proteggi la tua quiete e attendi il nuovo ciclo.'],
  [24, 1, 2, '復', 'Fù', 'Il Ritorno', 'Dopo il solstizio d’inverno la prima scintilla di luce ritorna.', 'Una svolta dolce è già iniziata: proteggi il nuovo germe senza forzature brusche.'],
  [25, 0, 2, '無妄', 'Wú Wàng', 'L’Innocenza', 'Agire in accordo con la propria natura spontanea e retta.', 'Lascia cadere calcoli tortuosi: la sincerità disarmata è la tua protezione più sicura.'],
  [26, 4, 0, '大畜', 'Dà Chù', 'La Forza Domatrice del Grande', 'Il cielo raccolto nel monte: accumula sapienza ed energia.', 'Nutri la tua forza interiore studiando gli esempi del passato prima del grande salto.'],
  [27, 4, 2, '頤', 'Yí', 'Gli Angoli della Bocca', 'Osserva di che cosa nutri il corpo, la mente e le parole.', 'Scegli con cura ciò che assorbi e ciò che pronunci: il nutrimento puro genera forza.'],
  [28, 7, 5, '大過', 'Dà Guò', 'La Preponderanza del Grande', 'La trave maestro si piega sotto un peso eccezionale.', 'Serve un passo coraggioso e fuori dall’ordinario per ristabilire l’equilibrio prima che ceda.'],
  [29, 3, 3, '坎', 'Kǎn', 'L’Abissale', 'Acqua che scorre senza sosta attraverso gole profonde.', 'Mantieni il cuore saldo e sincero nel mezzo della prova: l’acqua trova sempre la via.'],
  [30, 6, 6, '離', 'Lí', 'L’Aderente', 'Due fiamme che si alimentano: chiarezza raddoppiata.', 'Coltiva discernimento e attaccati solo a ciò che è luminoso, vero e duraturo.'],
  [31, 7, 4, '咸', 'Xián', 'La Domanda (L’Attrazione)', 'Un lago sulla cima del monte: risonanza silenziosa tra cuori.', 'Apri lo spazio interiore senza ego: l’influenza più forte nasce dall’ascolto puro.'],
  [32, 2, 5, '恆', 'Héng', 'La Durata', 'Tuono e vento si sostengono a vicenda nel mutamento.', 'Resta fedele alla tua direzione profonda adattando i mezzi al variare delle stagioni.'],
  [33, 0, 4, '遯', 'Dùn', 'La Ritirata', 'Sapersi ritirare al momento giusto è segno di forza, non di fuga.', 'Prendi distanza con dignità da un terreno sfavorevole per preservare la tua libertà.'],
  [34, 2, 0, '大壯', 'Dà Zhuàng', 'La Potenza del Grande', 'Tuono alto nel cielo: grande energia chiede grande rettitudine.', 'Hai forza in abbondanza, ma non usarla a testa bassa: la potenza vera rispetta la misura.'],
  [35, 6, 1, '晉', 'Jìn', 'Il Progresso', 'Il sole sorge luminoso sopra la terra: avanzamento chiaro.', 'È il momento di emergere con fiducia e far risplendere il frutto del tuo lavoro.'],
  [36, 1, 6, '明夷', 'Míng Yí', 'L’Ottenebramento della Luce', 'La luce scende sotto la terra: vela la tua chiarezza all’esterno.', 'In tempi ostili proteggi la fiamma interiore con discrezione e pazienza incrollabile.'],
  [37, 5, 6, '家人', 'Jiā Rén', 'La Casata', 'Il vento nasce dal fuoco: l’ordine del mondo comincia in casa.', 'Cura le radici, gli affetti vicini e la coerenza tra le tue parole e i tuoi gesti quotidiani.'],
  [38, 6, 7, '睽', 'Kuí', 'La Contrapposizione', 'Fuoco in alto e lago in basso: diversi, ma complementari.', 'Non pretendere uniformità: nelle piccole cose cerca intesa rispettando le differenze.'],
  [39, 3, 4, '蹇', 'Jiǎn', 'L’Impedimento', 'Acqua davanti al monte: fermarsi per rivedere il proprio passo.', 'L’ostacolo ti invita a guardarti dentro e a chiedere consiglio prima di riprendere la marcia.'],
  [40, 2, 3, '解', 'Xiè', 'La Liberazione', 'Tuono e pioggia sciolgono la tensione accumulata.', 'Il nodo si sta sciogliendo: perdona il passato e torna subito a ciò che conta davvero.'],
  [41, 4, 7, '損', 'Sǔn', 'La Diminuzione', 'Togliere il superfluo in basso accresce l’essenziale in alto.', 'Semplifica, elimina distrazioni ed eccessi: anche un’offerta umile fatta col cuore basta.'],
  [42, 5, 2, '益', 'Yì', 'L’Accrescimento', 'Vento e tuono si potenziano: tempo generoso per intraprendere.', 'Condividi ciò che ricevi e agisci con slancio: quando vedi il bene, imitalo subito.'],
  [43, 7, 0, '夬', 'Guài', 'Lo Straripamento', 'Risoluzione limpida: rendi nota la verità con fermezza.', 'Taglia ogni ambiguità in modo aperto e sereno, senza ricorrere alla rabbia o alla forza cieca.'],
  [44, 0, 5, '姤', 'Gòu', 'Il Farsi Incontro', 'Un vento improvviso soffia sotto il cielo: incontro inatteso.', 'Accogli il nuovo con lucidità senza cedere a impulsi che potrebbero travolgerti.'],
  [45, 7, 1, '萃', 'Cuì', 'La Raccolta', 'Le acque si raccolgono nel lago: unione attorno a un centro.', 'Raduna persone e risorse attorno a uno scopo nobile, preparandoti anche agli imprevisti.'],
  [46, 1, 5, '升', 'Shēng', 'L’Ascendere', 'Il legno cresce silenzioso dentro la terra verso la luce.', 'Avanza passo dopo passo con costanza umile: la crescita autentica non salta i gradini.'],
  [47, 7, 3, '困', 'Kùn', 'L’Assillo', 'Il lago è prosciugato: le parole non bastano, conta la tenuta.', 'Nelle fasi aride non disperarti: resta fedele alla tua verità interiore finché torna la sorgente.'],
  [48, 3, 5, '井', 'Jǐng', 'Il Pozzo', 'Le città mutano, ma il pozzo d’acqua viva resta inesauribile.', 'Torna alla tua sorgente profonda e cura la corda e il secchio: la sapienza è già accessibile.'],
  [49, 7, 6, '革', 'Gé', 'Il Sovvertimento', 'Acqua e fuoco nel crogiolo: mutamento radicale e maturo.', 'Quando il vecchio ha compiuto il suo tempo, rinnova con coraggio e chiarezza totale.'],
  [50, 6, 5, '鼎', 'Dǐng', 'Il Crogiolo', 'Legno sotto il fuoco: il vaso sacro trasmuta il grezzo in sublime.', 'Raffina il tuo progetto come un’opera alchemica: nutrimento spirituale e riuscita solida.'],
  [51, 2, 2, '震', 'Zhèn', 'L’Eccitante', 'Il tuono risuona due volte: lo spavento iniziale lascia posto al riso.', 'Non lasciarti paralizzare dallo scossone: resta centrato e non lasciar cadere il calice.'],
  [52, 4, 4, '艮', 'Gèn', 'L’Arresto', 'Due monti immobili: quiete profonda della schiena e della mente.', 'Fermati quando è tempo di fermarsi: nel silenzio presente svanisce l’agitazione dell’ego.'],
  [53, 5, 4, '漸', 'Jiàn', 'Lo Sviluppo Graduale', 'Un albero cresce lento sul monte: radici salde e durata.', 'Rispetta i tempi naturali della maturazione: ciò che cresce con ordine resiste alle tempeste.'],
  [54, 2, 7, '歸妹', 'Guī Mèi', 'La Ragazza che va Sposa', 'Passione impetuosa in una posizione secondaria: serve prudenza.', 'Non farti guidare solo dall’impulso momentaneo: guarda le conseguenze a lungo termine.'],
  [55, 2, 6, '豐', 'Fēng', 'L’Abbondanza', 'Tuono e lampo insieme: pienezza meridiana della luce.', 'Vivi il culmine senza paura del declino futuro: sii come il sole a mezzogiorno.'],
  [56, 6, 4, '旅', 'Lǚ', 'Il Viandante', 'Fuoco sul monte che passa rapido: leggerezza del viaggiatore.', 'Sei di passaggio: resta vigile, modesto e non attaccarti rigidamente al luogo provvisorio.'],
  [57, 5, 5, '巽', 'Xùn', 'Il Mite', 'Vento che segue vento: influenza dolce ma inarrestabile.', 'Scegli un obiettivo chiaro e ripeti il gesto con gentilezza costante finché penetra a fondo.'],
  [58, 7, 7, '兌', 'Duì', 'Il Sereno', 'Due laghi che si nutrono a vicenda: gioia condivisa.', 'Coltiva il dialogo sincero e la leggerezza: la gioia vera apre porte che la forza chiude.'],
  [59, 5, 3, '渙', 'Huàn', 'La Dissoluzione', 'Il vento soffia sulle acque e scioglie il ghiaccio dell’inverno.', 'Sciogli rigidità, rancori e barriere dell’ego per tornare a un orizzonte più vasto.'],
  [60, 3, 7, '節', 'Jié', 'La Delimitazione', 'Acqua contenuta nel lago: il limite giusto dà ritmo e respiro.', 'Datti regole chiare ma non amare: la misura libera l’energia anziché soffocarla.'],
  [61, 5, 7, '中孚', 'Zhōng Fú', 'La Veracità Interiore', 'Vuoto al centro, saldo intorno: sincerità che tocca ogni essere.', 'Abbandona i pregiudizi e parla dal centro autentico: la verità risuona da sola.'],
  [62, 2, 4, '小過', 'Xiǎo Guò', 'La Preponderanza del Piccolo', 'L’uccello in volo non salga troppo in alto: cura i dettagli.', 'Non è tempo di gesti grandiosi, ma di precisione umile, ascolto e cura delle piccole cose.'],
  [63, 3, 6, '既濟', 'Jì Jì', 'Dopo il Compimento', 'Acqua sopra il fuoco: equilibrio perfetto raggiunto.', 'L’opera è compiuta, ma proprio nell’apice resta vigile affinché l’ordine non si allenti.'],
  [64, 6, 3, '未濟', 'Wèi Jì', 'Prima del Compimento', 'La giovane volpe sta per attraversare il fiume ghiacciato.', 'Sei a un passo dalla riva: mantieni lucidità e cautela nell’ultimo tratto per coronare il ciclo.'],
];

export const HEXAGRAMS: Hexagram[] = RAW_HEXAGRAMS.map(
  ([num, upper, lower, hanzi, pinyin, nameIt, judgment, counsel]) => {
    const lo = TRIGRAMS[lower];
    const up = TRIGRAMS[upper];
    const bits = [...lo.bits, ...up.bits].join('');
    return {
      num,
      bits,
      hanzi,
      pinyin,
      nameIt,
      upper,
      lower,
      judgment,
      image: `${up.nameIt} (${up.hanzi}) sopra ${lo.nameIt} (${lo.hanzi})`,
      counsel,
    };
  }
);

export function getHexagramByBits(bits: string): Hexagram {
  return HEXAGRAMS.find((h) => h.bits === bits) ?? HEXAGRAMS[0];
}

export function getHexagramByNum(num: number): Hexagram {
  return HEXAGRAMS.find((h) => h.num === num) ?? HEXAGRAMS[0];
}
