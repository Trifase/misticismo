import './styles.css';
import {
  HEXAGRAMS,
  TRIGRAMS,
  getHexagramByBits,
  type Hexagram,
  type Trigram,
} from './iching/hexagrams';
import { OraculumSynth } from './pixel/audio';
import { IChingBackdrop } from './pixel/backdrop';
import {
  IChingCanvasEngine,
  drawIChingBrandSigil,
  type LineValue,
  type StageMode,
} from './pixel/ichingCanvas';

const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const ichingCanvas = document.getElementById('iching-canvas') as HTMLCanvasElement;
const whisperEl = document.getElementById('stage-whisper')!;
const dossierEl = document.getElementById('dossier-content')!;
const hexMatrixEl = document.getElementById('hex-matrix')!;
const questionInput = document.getElementById('input-question') as HTMLInputElement;

const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;
const btnCastOne = document.getElementById('btn-cast-one') as HTMLButtonElement;
const btnCastAll = document.getElementById('btn-cast-all') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const btnToggleMutated = document.getElementById('btn-toggle-mutated') as HTMLButtonElement;

const backdrop = new IChingBackdrop(backdropCanvas);
const synth = new OraculumSynth();
drawIChingBrandSigil(brandSigilCanvas, '#4cc9f0');

let castLines: LineValue[] = [];
let showMutated = false;
let currentMode: StageMode = 'oracle';

function setLiveChroma(hex: string) {
  document.documentElement.style.setProperty('--active-chroma', hex);
  backdrop.setChroma(hex);
  drawIChingBrandSigil(brandSigilCanvas, hex);
}

const engine = new IChingCanvasEngine(ichingCanvas, {
  onSelectTrigram: (tri: Trigram) => {
    setLiveChroma(tri.color);
    backdrop.triggerShockwave();
    synth.playGuqinPluck(293.66 + tri.id * 35, 0.07, true);
    renderTrigramDossier(tri);
  },
});

function renderTrigramDossier(tri: Trigram) {
  dossierEl.innerHTML = `
    <div class="d-top">
      <span class="d-tag">TRIGRAMMA BAGUA · ${tri.direction.toUpperCase()}</span>
      <span class="d-hanzi">${tri.hanzi}</span>
    </div>
    <h2 class="d-title">${tri.glyph} ${tri.nameIt}</h2>
    <div class="d-sub">${tri.pinyin.toUpperCase()} · ${tri.nature.toUpperCase()}</div>
    <div class="d-meta">
      <div><strong>ATTRIBUTO:</strong> ${tri.attribute}</div>
      <div><strong>CODICE BINARIO (3-BIT):</strong> ${tri.bits.join('')}</div>
    </div>
    <p class="d-body">${tri.lore}</p>
  `;
}

function renderHexagramDossier(
  primary: Hexagram,
  mutated: Hexagram | null,
  movingIndices: number[],
  question: string
) {
  const up = TRIGRAMS[primary.upper];
  const lo = TRIGRAMS[primary.lower];
  const activeHex = showMutated && mutated ? mutated : primary;

  const movingNote =
    movingIndices.length > 0
      ? `<div class="moving-box">
          <strong>LINEE MOBILI ATTIVE (${movingIndices.map((i) => i + 1).join(', ')})</strong>
          <p>Il mutamento trasforma l'esagramma <strong>#${primary.num} ${primary.nameIt}</strong> in <strong>#${mutated?.num} ${mutated?.nameIt} (${mutated?.hanzi})</strong>.</p>
        </div>`
      : `<div class="stable-note">Esagramma stabile — nessuna linea mobile. La risposta risiede interamente nell'istante presente.</div>`;

  dossierEl.innerHTML = `
    <div class="d-top">
      <span class="d-tag">${showMutated && mutated ? 'ESAGRAMMA MUTATO (FUTURO)' : 'ESAGRAMMA PRIMARIO'} · #${activeHex.num}</span>
      <span class="d-hanzi">${activeHex.hanzi}</span>
    </div>
    <h2 class="d-title">${activeHex.num}. ${activeHex.nameIt}</h2>
    <div class="d-sub">${activeHex.pinyin.toUpperCase()} · BINARIO ${activeHex.bits}</div>
    ${question ? `<div class="q-echo">DOMANDA: «${question.replace(/</g, '&lt;')}»</div>` : ''}
    <div class="d-meta">
      <div><strong>IMMAGINE:</strong> ${activeHex.image}</div>
      <div><strong>TRIGRAMMI:</strong> ${up.glyph} ${up.nameIt} (Sopra) · ${lo.glyph} ${lo.nameIt} (Sotto)</div>
    </div>
    <blockquote class="d-judgment">«${activeHex.judgment}»</blockquote>
    <p class="d-body">${activeHex.counsel}</p>
    ${movingNote}
  `;

  hexMatrixEl.querySelectorAll<HTMLElement>('.hex-tile').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.num) === activeHex.num);
  });
}

function updateOracleState(announceReveal = false) {
  const remaining = 6 - castLines.length;
  btnCastOne.textContent =
    remaining > 0 ? `LANCIA MONETE (${castLines.length}/6)` : 'NUOVO LANCIO (6/6)';

  if (castLines.length < 6) {
    btnToggleMutated.hidden = true;
    showMutated = false;
    engine.setLines(castLines, false);
    whisperEl.textContent =
      castLines.length === 0
        ? "LANCIA LE III MONETE SEI VOLTE DAL BASSO VERSO L'ALTO PER COSTRUIRE L'ESAGRAMMA"
        : `LINEA ${castLines.length}/6 INCISA — MANCANO ${remaining} LANCI`;

    if (castLines.length === 0) {
      renderHexagramDossier(HEXAGRAMS[0], null, [], '');
    }
    return;
  }

  const primaryBits = castLines.map((v) => (v === 7 || v === 9 ? '1' : '0')).join('');
  const movingIndices: number[] = [];
  const mutatedBits = castLines
    .map((v, i) => {
      if (v === 6) {
        movingIndices.push(i);
        return '1';
      }
      if (v === 9) {
        movingIndices.push(i);
        return '0';
      }
      return v === 7 ? '1' : '0';
    })
    .join('');

  const primary = getHexagramByBits(primaryBits);
  const mutated = movingIndices.length > 0 ? getHexagramByBits(mutatedBits) : null;

  btnToggleMutated.hidden = !mutated;
  btnToggleMutated.textContent = showMutated
    ? 'TORNA A ESAGRAMMA PRIMARIO ⇄'
    : 'MOSTRA ESAGRAMMA MUTATO ⇄';

  engine.setLines(castLines, showMutated);
  setLiveChroma(movingIndices.length > 0 ? '#e84a3c' : '#4cc9f0');
  renderHexagramDossier(primary, mutated, movingIndices, questionInput.value.trim());

  whisperEl.textContent = mutated
    ? `ESAGRAMMA #${primary.num} ${primary.nameIt.toUpperCase()} → MUTA IN #${mutated.num} ${mutated.nameIt.toUpperCase()}`
    : `ESAGRAMMA #${primary.num} ${primary.nameIt.toUpperCase()} · RISPOSTA STABILE`;

  if (announceReveal) {
    backdrop.triggerShockwave();
    synth.playHexagramReveal();
  }
}

function throwOneLine() {
  if (currentMode !== 'oracle') switchMode('oracle');
  if (castLines.length >= 6) {
    castLines = [];
    showMutated = false;
  }
  const c1 = Math.random() < 0.5;
  const c2 = Math.random() < 0.5;
  const c3 = Math.random() < 0.5;
  const val = ((c1 ? 3 : 2) + (c2 ? 3 : 2) + (c3 ? 3 : 2)) as LineValue;

  castLines.push(val);
  engine.triggerCoinThrow([c1, c2, c3], val);
  backdrop.triggerShockwave();
  synth.playCoinCast(val);
  updateOracleState(castLines.length === 6);
}

function castAllInstant() {
  if (currentMode !== 'oracle') switchMode('oracle');
  castLines = [];
  showMutated = false;
  let step = 0;
  const next = () => {
    throwOneLine();
    step++;
    if (step < 6) window.setTimeout(next, 145);
  };
  next();
}

function loadHexagramDirect(hex: Hexagram) {
  if (currentMode !== 'oracle') switchMode('oracle');
  castLines = hex.bits.split('').map((b) => (b === '1' ? 7 : 8)) as LineValue[];
  showMutated = false;
  engine.triggerImpact(170, 140, '#4cc9f0');
  updateOracleState(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchMode(mode: StageMode) {
  currentMode = mode;
  document.querySelectorAll<HTMLButtonElement>('.mode-pill').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  engine.setMode(mode);
  if (mode === 'bagua') {
    btnToggleMutated.hidden = true;
    whisperEl.textContent = 'CLICCA UNO DEGLI VIII TRIGRAMMI SULLA RUOTA BAGUA PER ISPEZIONARLO';
    renderTrigramDossier(TRIGRAMS[0]);
  } else {
    updateOracleState(false);
  }
}

// Populate 64-Hexagram Binary Codex Matrix
HEXAGRAMS.forEach((hex) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hex-tile';
  btn.dataset.num = String(hex.num);
  btn.innerHTML = `
    <span class="ht-num">${String(hex.num).padStart(2, '0')}</span>
    <span class="ht-hanzi">${hex.hanzi}</span>
    <span class="ht-name">${hex.nameIt}</span>
  `;
  btn.addEventListener('click', () => loadHexagramDirect(hex));
  hexMatrixEl.appendChild(btn);
});

// Controls
btnCastOne.addEventListener('click', throwOneLine);
btnCastAll.addEventListener('click', castAllInstant);
btnReset.addEventListener('click', () => {
  castLines = [];
  showMutated = false;
  setLiveChroma('#4cc9f0');
  synth.playTick(329.63, 0.06);
  updateOracleState(false);
});

btnToggleMutated.addEventListener('click', () => {
  showMutated = !showMutated;
  synth.playTick(showMutated ? 587.33 : 440, 0.06);
  updateOracleState(false);
});

document.querySelectorAll<HTMLButtonElement>('.mode-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    synth.playTick(440, 0.05);
    switchMode(btn.dataset.mode as StageMode);
  });
});

btnAudio.addEventListener('click', () => {
  const on = synth.toggle();
  btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  btnAudio.setAttribute('aria-pressed', String(on));
  btnAudio.classList.toggle('azure-active', on);
});

btnCrt.addEventListener('click', () => {
  const isOff = document.body.classList.toggle('crt-off');
  const on = !isOff;
  btnCrt.textContent = on ? 'CRT: ON' : 'CRT: OFF';
  btnCrt.setAttribute('aria-pressed', String(on));
  synth.playTick(on ? 523.25 : 329.63, 0.05);
});

// Initial welcome state
updateOracleState(false);
