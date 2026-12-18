import './styles.css';
import { RitualSynth } from './pixel/audio';
import { MegalithicBackdrop } from './pixel/backdrop';
import { drawTarotBrandSigil } from './pixel/sigil';
import { PixelSwarmOverlay } from './pixel/swarm';
import { MAJOR_ARCANA, getArcanaById } from './tarot/arcana';
import type { ElementType, MajorArcana } from './tarot/types';
import { DeckViewController, type DeckLayout } from './ui/deckView';
import { InspectorViewController } from './ui/inspectorView';

// Core canvases & overlays
const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const swarmCanvas = document.getElementById('swarm-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const chromaFlashEl = document.getElementById('chroma-flash')!;

// Views
const deckViewEl = document.getElementById('deck-view')!;
const inspectorViewEl = document.getElementById('inspector-view')!;
const deckStageEl = document.getElementById('deck-stage')!;
const deckWhisperEl = document.getElementById('deck-whisper')!;
const hudDeckSourceEl = document.getElementById('hud-deck-source')!;

// Buttons
const brandHomeEl = document.getElementById('brand-home')!;
const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;
const btnDrawRandom = document.getElementById('btn-draw-random') as HTMLButtonElement;
const btnBackDeck = document.getElementById('btn-back-deck') as HTMLButtonElement;
const btnPrevCard = document.getElementById('btn-prev-card') as HTMLButtonElement;
const btnNextCard = document.getElementById('btn-next-card') as HTMLButtonElement;
const btnShowAllSymbols = document.getElementById('btn-show-all-symbols') as HTMLButtonElement;
const btnToggleParallax = document.getElementById('btn-toggle-parallax') as HTMLButtonElement;

// Initialize Pixel Engines & Web Audio
const backdrop = new MegalithicBackdrop(backdropCanvas);
const swarm = new PixelSwarmOverlay(swarmCanvas);
const synth = new RitualSynth();
drawTarotBrandSigil(brandSigilCanvas, '#e8b84b');

let activeArcanaId: number | null = null;
let showAllSymbols = false;
let parallaxOn = true;

function setLiveChroma(hex: string) {
  document.documentElement.style.setProperty('--active-chroma', hex);
  backdrop.setChromaHex(hex);
  swarm.setChroma(hex);
  drawTarotBrandSigil(brandSigilCanvas, hex);
}

function triggerChromaFlash() {
  chromaFlashEl.classList.remove('pulse');
  void chromaFlashEl.offsetWidth;
  chromaFlashEl.classList.add('pulse');
}

const inspector = new InspectorViewController({
  onSymbolHover: (_sym, idx) => {
    if (idx >= 0) synth.playSymbolPing(idx);
  },
  onChromaChange: (hex) => {
    setLiveChroma(hex);
  },
});

function openInspector(arcana: MajorArcana, clientX?: number, clientY?: number) {
  activeArcanaId = arcana.id;
  deckView.setActive(false);
  inspector.setActive(true);

  deckViewEl.hidden = true;
  inspectorViewEl.hidden = false;

  setLiveChroma(arcana.chroma);
  backdrop.setDominantElement(arcana.element);
  backdrop.triggerShockwave();
  swarm.burst(clientX, clientY);
  triggerChromaFlash();
  synth.playZoomChime();

  inspector.openArcana(arcana);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeInspector() {
  if (activeArcanaId === null) return;
  activeArcanaId = null;
  inspector.setActive(false);
  deckView.setActive(true);

  inspectorViewEl.hidden = true;
  deckViewEl.hidden = false;
  setLiveChroma('#e8b84b');
  synth.playTick(329.63, 0.06);
}

const deckView = new DeckViewController(deckStageEl, {
  onHoverCard: (arcana) => {
    if (arcana) {
      setLiveChroma(arcana.chroma);
      deckWhisperEl.textContent = `${arcana.roman} · ${arcana.nameIt.toUpperCase()} (${arcana.nameFr.toUpperCase()}) — ${arcana.archetype.toUpperCase()}`;
      synth.playTick(293.66 + arcana.id * 9, 0.045);
    } else {
      deckWhisperEl.textContent =
        'PASSA IL CURSORE SUGLI ARCANI · CLICCA UNA CARTA PER ISPEZIONARNE I SIMBOLI';
    }
  },
  onSelectCard: (arcana, cx, cy) => {
    openInspector(arcana, cx, cy);
  },
  onLocalDetected: () => {
    hudDeckSourceEl.textContent = 'CONVER 1760 · XXII';
  },
});

// Header & HUD controls
brandHomeEl.addEventListener('click', closeInspector);
brandHomeEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    closeInspector();
  }
});

btnAudio.addEventListener('click', () => {
  const on = synth.toggle();
  btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  btnAudio.setAttribute('aria-pressed', String(on));
  btnAudio.classList.toggle('jade-active', on);
});

btnCrt.addEventListener('click', () => {
  const isOff = document.body.classList.toggle('crt-off');
  const on = !isOff;
  btnCrt.textContent = on ? 'CRT: ON' : 'CRT: OFF';
  btnCrt.setAttribute('aria-pressed', String(on));
  synth.playTick(on ? 440 : 329.63, 0.05);
});

btnDrawRandom.addEventListener('click', (e) => {
  const pick = MAJOR_ARCANA[Math.floor(Math.random() * MAJOR_ARCANA.length)];
  synth.playInvocation();
  openInspector(pick, e.clientX, e.clientY);
});

// Deck layout & filter pills
document.querySelectorAll<HTMLButtonElement>('.view-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    const layout = btn.dataset.layout as DeckLayout;
    document.querySelectorAll('.view-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    deckView.setLayout(layout);
    synth.playTick(440, 0.05);
  });
});

document.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    const el = btn.dataset.element as ElementType | 'all';
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    deckView.setElementFilter(el);
    if (el !== 'all') backdrop.setDominantElement(el);
    synth.playTick(493.88, 0.05);
  });
});

// Inspector controls
btnBackDeck.addEventListener('click', closeInspector);

btnPrevCard.addEventListener('click', () => {
  if (activeArcanaId === null) return;
  const prevId = (activeArcanaId - 1 + MAJOR_ARCANA.length) % MAJOR_ARCANA.length;
  openInspector(getArcanaById(prevId));
});

btnNextCard.addEventListener('click', () => {
  if (activeArcanaId === null) return;
  const nextId = (activeArcanaId + 1) % MAJOR_ARCANA.length;
  openInspector(getArcanaById(nextId));
});

btnShowAllSymbols.addEventListener('click', () => {
  showAllSymbols = !showAllSymbols;
  btnShowAllSymbols.textContent = showAllSymbols ? 'SIMBOLI: TUTTI' : 'SIMBOLI: HOVER';
  btnShowAllSymbols.setAttribute('aria-pressed', String(showAllSymbols));
  btnShowAllSymbols.classList.toggle('active', showAllSymbols);
  inspector.setShowAllSymbols(showAllSymbols);
  synth.playTick(showAllSymbols ? 523.25 : 329.63, 0.05);
});

btnToggleParallax.addEventListener('click', () => {
  parallaxOn = !parallaxOn;
  btnToggleParallax.textContent = parallaxOn ? 'PARALLASSE: ON' : 'PARALLASSE: OFF';
  btnToggleParallax.setAttribute('aria-pressed', String(parallaxOn));
  btnToggleParallax.classList.toggle('active', parallaxOn);
  inspector.setParallaxEnabled(parallaxOn);
  synth.playTick(440, 0.05);
});

// Keyboard shortcuts (ESC to return, ArrowLeft / ArrowRight to step cards)
window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (activeArcanaId !== null) {
    if (e.key === 'Escape') {
      closeInspector();
    } else if (e.key === 'ArrowLeft') {
      const prevId = (activeArcanaId - 1 + MAJOR_ARCANA.length) % MAJOR_ARCANA.length;
      openInspector(getArcanaById(prevId));
    } else if (e.key === 'ArrowRight') {
      const nextId = (activeArcanaId + 1) % MAJOR_ARCANA.length;
      openInspector(getArcanaById(nextId));
    }
  }
});
