import './styles.css';
import {
  KAMEAS,
  animateForgeKameaSigil,
  renderKameaBlueprint,
  renderKameaSigil,
} from './alchemy/kamea';
import { DESK_ARTIFACTS, OPUS_STAGES, type DeskArtifact } from './alchemy/lore';
import { AlchemicaSynth } from './pixel/audio';
import { AlchemicaBackdrop } from './pixel/backdrop';
import { AlchemistDeskCanvas, drawAlchemicaBrandSigil } from './pixel/deskCanvas';

const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const deskCanvas = document.getElementById('desk-canvas') as HTMLCanvasElement;
const whisperEl = document.getElementById('desk-whisper')!;
const grimoirePanel = document.getElementById('panel-grimoire')!;
const kameaPanel = document.getElementById('panel-kamea')!;
const inventoryEl = document.getElementById('inventory-chips')!;
const opusCaptionEl = document.getElementById('opus-caption')!;

const zoomNavBar = document.getElementById('zoom-nav-bar')!;
const zoomFocusLabel = document.getElementById('zoom-focus-label')!;
const btnExitZoom = document.getElementById('btn-exit-zoom') as HTMLButtonElement;
const btnZoomPrev = document.getElementById('btn-zoom-prev') as HTMLButtonElement;
const btnZoomNext = document.getElementById('btn-zoom-next') as HTMLButtonElement;

const kameaInput = document.getElementById('kamea-input') as HTMLInputElement;
const kameaSelect = document.getElementById('kamea-select') as HTMLSelectElement;
const kameaCanvas = document.getElementById('kamea-canvas') as HTMLCanvasElement;
const btnForgeSigil = document.getElementById('btn-forge-sigil') as HTMLButtonElement;
const btnDownloadSigil = document.getElementById('btn-download-sigil') as HTMLButtonElement;

const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;

const backdrop = new AlchemicaBackdrop(backdropCanvas);
const synth = new AlchemicaSynth();
drawAlchemicaBrandSigil(brandSigilCanvas, '#e84a3c');

let currentArtifact: DeskArtifact = DESK_ARTIFACTS.find((a) => a.id === 'athanor')!;
let currentOpusIdx = 3;

function setLiveChroma(hex: string) {
  document.documentElement.style.setProperty('--active-chroma', hex);
  backdrop.setChroma(hex);
  drawAlchemicaBrandSigil(brandSigilCanvas, hex);
}

function switchTab(tab: 'grimoire' | 'kamea') {
  document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((b) => {
    const isAct = b.dataset.tab === tab;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-selected', String(isAct));
  });
  grimoirePanel.hidden = tab !== 'grimoire';
  kameaPanel.hidden = tab !== 'kamea';
}

function renderArtifactGrimoire(art: DeskArtifact) {
  const isAthanor = art.id === 'athanor';
  const isGrimorio = art.id === 'grimorio';
  const stage = OPUS_STAGES[currentOpusIdx];

  grimoirePanel.innerHTML = `
    <div class="g-top">
      <span class="g-kicker">${art.category.toUpperCase()} · ${art.planetOrStage.toUpperCase()}</span>
      <span class="g-sym">${art.symbol}</span>
    </div>
    <h2 class="g-title">${art.name}</h2>
    <div class="g-latin">${art.latin.toUpperCase()}</div>
    <blockquote class="g-motto">${art.motto}</blockquote>
    <p class="g-body">${art.lore}</p>

    <div class="g-meta">
      <div><strong>PRATICA:</strong> ${art.practice}</div>
      <div><strong>CORRISPONDENZE:</strong> ${art.correspondence}</div>
    </div>

    ${
      isAthanor
        ? `
      <div class="opus-box" style="border-color: ${stage.color}">
        <div class="ob-kicker" style="color: ${stage.color}">FASE ATTUALE: ${stage.name} (${stage.symbol})</div>
        <p>${stage.desc}</p>
        <button type="button" id="btn-advance-opus" class="pixel-btn gold">
          TRASMUTA ALLA FASE SUCCESSIVA →
        </button>
      </div>
    `
        : ''
    }

    ${
      isGrimorio
        ? `
      <button type="button" id="btn-open-kamea" class="pixel-btn gold">
        APRI FORGIA DEI SIGILLI KAMEA →
      </button>
    `
        : ''
    }
  `;

  document.getElementById('btn-advance-opus')?.addEventListener('click', () => {
    setOpusStage((currentOpusIdx + 1) % OPUS_STAGES.length);
  });
  document.getElementById('btn-open-kamea')?.addEventListener('click', () => {
    switchTab('kamea');
    synth.playBubbleTick(620);
  });

  inventoryEl.querySelectorAll<HTMLElement>('.inv-chip').forEach((el) => {
    el.classList.toggle('active', el.dataset.id === art.id);
  });
}

function setOpusStage(idx: number) {
  currentOpusIdx = idx;
  const stage = OPUS_STAGES[idx];
  document.querySelectorAll<HTMLButtonElement>('.opus-pill').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.stage) === idx);
  });
  opusCaptionEl.textContent = `${stage.name} · ${stage.italian.toUpperCase()} (${stage.symbol.toUpperCase()})`;
  setLiveChroma(stage.color);
  backdrop.triggerShockwave();
  desk.setOpusStage(idx);
  synth.playTransmuteGong(idx);
  if (currentArtifact.id === 'athanor') renderArtifactGrimoire(currentArtifact);
}

const desk = new AlchemistDeskCanvas(deskCanvas, {
  onHover: (art) => {
    if (!art) {
      whisperEl.textContent = desk.isZoomed()
        ? 'CLICCA FUORI O PREMI [ESC] PER TORNARE ALLA SCRIVANIA'
        : 'CLICCA UNA FIALA SULLO SCAFFALE O UNO STRUMENTO SULLA SCRIVANIA PER ISPEZIONARLO';
      return;
    }
    setLiveChroma(art.color);
    whisperEl.textContent = `${art.symbol} ${art.name.toUpperCase()} (${art.latin.toUpperCase()}) — ${art.planetOrStage.toUpperCase()}`;
    synth.playBubbleTick(460 + (art.name.length % 5) * 45);
  },
  onSelect: (art) => {
    currentArtifact = art;
    setLiveChroma(art.color);
    backdrop.triggerShockwave();
    synth.playTransmuteGong(DESK_ARTIFACTS.indexOf(art) % 4);
    switchTab(art.id === 'grimorio' ? 'kamea' : 'grimoire');
    renderArtifactGrimoire(art);
  },
  onZoomChange: (zoomed) => {
    if (zoomed) {
      zoomNavBar.hidden = false;
      zoomFocusLabel.textContent = `${zoomed.symbol} ${zoomed.name.toUpperCase()}`;
    } else {
      zoomNavBar.hidden = true;
    }
  },
});

function selectArtifact(art: DeskArtifact, shouldZoom = true) {
  currentArtifact = art;
  desk.focusArtifact(art, shouldZoom);
  setLiveChroma(art.color);
  backdrop.triggerShockwave();
  if (shouldZoom) synth.playTransmuteGong(DESK_ARTIFACTS.indexOf(art) % 4);
  switchTab('grimoire');
  renderArtifactGrimoire(art);
}

// Inventory chips
DESK_ARTIFACTS.forEach((art) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'inv-chip';
  btn.dataset.id = art.id;
  btn.style.setProperty('--chip-c', art.color);
  btn.innerHTML = `<span class="ic-sym">${art.symbol}</span> <strong>${art.name}</strong> <small>${art.latin}</small>`;
  btn.addEventListener('click', () => selectArtifact(art, true));
  inventoryEl.appendChild(btn);
});

// Kamea Sigil Forge
KAMEAS.forEach((k) => {
  const opt = document.createElement('option');
  opt.value = k.id;
  opt.textContent = `${k.name} — ${k.planet}`;
  kameaSelect.appendChild(opt);
});
kameaSelect.value = 'sun';

function previewBlueprint() {
  const kamea = KAMEAS.find((k) => k.id === kameaSelect.value) ?? KAMEAS[0];
  renderKameaBlueprint(kameaCanvas, kameaInput.value, kamea);
}

function forgeSigilAnimated(withAudio = true) {
  const kamea = KAMEAS.find((k) => k.id === kameaSelect.value) ?? KAMEAS[0];
  setLiveChroma(kamea.color);
  animateForgeKameaSigil(kameaCanvas, kameaInput.value, kamea, {
    onVertexHit: (idx) => {
      if (withAudio) synth.playBubbleTick(460 + (idx % 7) * 55);
    },
    onComplete: () => {
      backdrop.triggerShockwave();
      desk.triggerImpact(180, 145, kamea.color);
      if (withAudio) synth.playTransmuteGong(2);
    },
  });
}

kameaInput.addEventListener('input', previewBlueprint);
kameaSelect.addEventListener('change', () => forgeSigilAnimated(true));
btnForgeSigil.addEventListener('click', () => forgeSigilAnimated(true));
btnDownloadSigil.addEventListener('click', () => {
  const kamea = KAMEAS.find((k) => k.id === kameaSelect.value) ?? KAMEAS[0];
  renderKameaSigil(kameaCanvas, kameaInput.value, kamea);
  const link = document.createElement('a');
  const slug = (kameaInput.value.trim() || 'sigillo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `sigillo-kamea-${slug}.png`;
  link.href = kameaCanvas.toDataURL('image/png');
  link.click();
  synth.playBubbleTick(680);
});

// Tabs & Opus bar
document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((b) => {
  b.addEventListener('click', () => {
    switchTab(b.dataset.tab as 'grimoire' | 'kamea');
    synth.playBubbleTick(540);
  });
});

document.querySelectorAll<HTMLButtonElement>('.opus-pill').forEach((b) => {
  b.addEventListener('click', () => setOpusStage(Number(b.dataset.stage)));
});

// Zoom stepper & keyboard
function stepArtifact(delta: number) {
  const idx = DESK_ARTIFACTS.findIndex((a) => a.id === currentArtifact.id);
  const next = DESK_ARTIFACTS[(idx + delta + DESK_ARTIFACTS.length) % DESK_ARTIFACTS.length];
  selectArtifact(next, true);
}

btnExitZoom.addEventListener('click', () => {
  desk.exitZoom();
  synth.playBubbleTick(400);
});
btnZoomPrev.addEventListener('click', () => stepArtifact(-1));
btnZoomNext.addEventListener('click', () => stepArtifact(1));

window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (!desk.isZoomed()) return;
  if (e.key === 'Escape') {
    desk.exitZoom();
    synth.playBubbleTick(400);
  } else if (e.key === 'ArrowLeft') {
    stepArtifact(-1);
  } else if (e.key === 'ArrowRight') {
    stepArtifact(1);
  }
});

btnAudio.addEventListener('click', () => {
  const on = synth.toggle();
  btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  btnAudio.setAttribute('aria-pressed', String(on));
  btnAudio.classList.toggle('crimson-active', on);
});

btnCrt.addEventListener('click', () => {
  const isOff = document.body.classList.toggle('crt-off');
  const on = !isOff;
  btnCrt.textContent = on ? 'CRT: ON' : 'CRT: OFF';
  btnCrt.setAttribute('aria-pressed', String(on));
  synth.playBubbleTick(on ? 580 : 420);
});

// Initial render
renderArtifactGrimoire(currentArtifact);
renderKameaSigil(kameaCanvas, kameaInput.value, KAMEAS.find((k) => k.id === kameaSelect.value) ?? KAMEAS[3]);
