import './styles.css';
import {
  PILLAR_LABELS,
  SEPHIROTH,
  TREE_PATHS,
  WORLD_LABELS,
  getPathsForSephirah,
  getSephirahById,
  type PillarType,
  type Sephirah,
  type TreePath,
} from './kabbalah/treeData';
import { ArborSynth } from './pixel/audio';
import { ArborBackdrop } from './pixel/backdrop';
import { drawArborBrandSigil } from './pixel/sigil';
import {
  PixelTreeEngine,
  type RitualFlow,
  type Selection,
  type ViewMode,
} from './pixel/treeCanvas';

const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const treeCanvas = document.getElementById('tree-canvas') as HTMLCanvasElement;
const whisperEl = document.getElementById('tree-whisper')!;
const dossierEl = document.getElementById('dossier-content')!;
const sephirothChipsEl = document.getElementById('sephiroth-chips')!;
const pathsChipsEl = document.getElementById('paths-chips')!;

const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;
const btnDaat = document.getElementById('btn-daat') as HTMLButtonElement;
const zoomNavBar = document.getElementById('zoom-nav-bar')!;
const zoomFocusLabel = document.getElementById('zoom-focus-label')!;
const btnExitZoom = document.getElementById('btn-exit-zoom') as HTMLButtonElement;
const btnZoomPrev = document.getElementById('btn-zoom-prev') as HTMLButtonElement;
const btnZoomNext = document.getElementById('btn-zoom-next') as HTMLButtonElement;

const backdrop = new ArborBackdrop(backdropCanvas);
const synth = new ArborSynth();
drawArborBrandSigil(brandSigilCanvas, '#e8b84b');

let showDaat = false;
let currentSelection: Selection = {
  kind: 'sephirah',
  item: SEPHIROTH.find((s) => s.id === 6)!,
};

function setLiveChroma(hex: string) {
  document.documentElement.style.setProperty('--active-chroma', hex);
  backdrop.setChromaHex(hex);
  drawArborBrandSigil(brandSigilCanvas, hex);
}

function renderSephirahDossier(s: Sephirah) {
  const connected = getPathsForSephirah(s.id);
  const pathsHtml = connected
    .map((p) => {
      const otherId = p.from === s.id ? p.to : p.from;
      const other = getSephirahById(otherId);
      return `
        <button type="button" class="conn-path-btn" data-path-id="${p.id}" style="--p-color: ${p.color}">
          <span class="cp-glyph">${p.hebrewGlyph}</span>
          <span class="cp-main">
            <strong>${p.arcanaRoman} · ${p.arcanaName}</strong>
            <small>Sentiero ${p.id} (${p.hebrewLetter}) → ${other?.name ?? ''}</small>
          </span>
          <span class="cp-astro">${p.astrology}</span>
        </button>
      `;
    })
    .join('');

  dossierEl.innerHTML = `
    <div class="d-top-meta">
      <span class="d-num">${s.hidden ? 'XI · ABYSSUS' : `SEPHIRAH ${s.id}`}</span>
      <span class="d-hebrew">${s.hebrew}</span>
    </div>
    <h2 class="d-title">${s.name}</h2>
    <div class="d-sub">${s.latin.toUpperCase()} · ${s.italian.toUpperCase()}</div>

    <div class="d-badges">
      <span class="stone-badge gold">${s.planet}</span>
      <span class="stone-badge">${s.archangel}</span>
    </div>

    <div class="d-meta-lines">
      <div><strong>PILASTRO:</strong> ${PILLAR_LABELS[s.pillar]}</div>
      <div><strong>MONDO:</strong> ${WORLD_LABELS[s.world]}</div>
    </div>

    <p class="d-essence">${s.essence}</p>
    <blockquote class="d-meditation">${s.meditation}</blockquote>

    <div class="d-polarity">
      <div class="pol-card light">
        <span class="pol-kicker">VIRTÙ · LUCE</span>
        <p>${s.virtue}</p>
      </div>
      <div class="pol-card shadow">
        <span class="pol-kicker">OMBRA · ECCESSO</span>
        <p>${s.shadow}</p>
      </div>
    </div>

    ${
      connected.length > 0
        ? `
      <div class="d-section-title">SENTIERI COLLEGATI (${connected.length})</div>
      <div class="conn-path-list">${pathsHtml}</div>
    `
        : ''
    }

    <div class="d-portal-row">
      <a class="pixel-btn portal-link" href="https://megatema.trifase.online">
        ESPLORA ${s.planet.split('·')[0].trim().toUpperCase()} IN THEMA CAELESTE ↗
      </a>
    </div>
  `;

  dossierEl.querySelectorAll<HTMLButtonElement>('.conn-path-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = Number(btn.dataset.pathId);
      const path = TREE_PATHS.find((p) => p.id === pid);
      if (path) selectItem({ kind: 'path', item: path });
    });
  });
}

function renderPathDossier(p: TreePath) {
  const fromS = getSephirahById(p.from);
  const toS = getSephirahById(p.to);
  const padCard = String(p.arcanaId).padStart(2, '0');
  const cardUrl = `https://tarocchi.trifase.online/cards/${padCard}.jpg`;

  dossierEl.innerHTML = `
    <div class="d-top-meta">
      <span class="d-num">SENTIERO ${p.id} · ${p.hebrewLetter.toUpperCase()}</span>
      <span class="d-hebrew">${p.hebrewGlyph}</span>
    </div>
    <h2 class="d-title">${p.arcanaRoman} · ${p.arcanaName}</h2>
    <div class="d-sub">${p.letterMeaning.toUpperCase()} · ${p.astrology.toUpperCase()}</div>

    <div class="bridge-row">
      <button type="button" class="bridge-node" data-seph-id="${p.from}">
        ${fromS?.id}. ${fromS?.name}
      </button>
      <span class="bridge-arrow">⟷</span>
      <button type="button" class="bridge-node" data-seph-id="${p.to}">
        ${toS?.id}. ${toS?.name}
      </button>
    </div>

    <div class="path-arcana-showcase">
      <img
        class="path-arcana-thumb"
        src="${cardUrl}"
        alt="${p.arcanaRoman} ${p.arcanaName}"
        loading="lazy"
      />
      <div class="path-arcana-info">
        <div class="pa-kicker">ARCANO MAGGIORE CORRISPONDENTE</div>
        <p class="d-essence">${p.meaning}</p>
        <div class="pa-passage"><strong>PASSAGGIO:</strong> ${p.passage}</div>
        <a class="pixel-btn gold" href="https://tarocchi.trifase.online">
          APRI IN ARCANA MAIORA ↗
        </a>
      </div>
    </div>
  `;

  dossierEl.querySelectorAll<HTMLButtonElement>('.bridge-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = Number(btn.dataset.sephId);
      const s = getSephirahById(sid);
      if (s) selectItem({ kind: 'sephirah', item: s });
    });
  });
}

function syncMatrixHighlight() {
  sephirothChipsEl.querySelectorAll<HTMLElement>('.codex-chip').forEach((el) => {
    const isAct =
      currentSelection.kind === 'sephirah' && Number(el.dataset.sephId) === currentSelection.item.id;
    el.classList.toggle('active', isAct);
  });
  pathsChipsEl.querySelectorAll<HTMLElement>('.codex-chip').forEach((el) => {
    const isAct =
      currentSelection.kind === 'path' && Number(el.dataset.pathId) === currentSelection.item.id;
    el.classList.toggle('active', isAct);
  });
}

function selectItem(sel: Selection, silent = false, shouldZoom = true) {
  currentSelection = sel;
  tree.focusAndZoom(sel, shouldZoom);
  setLiveChroma(sel.item.color);
  backdrop.triggerShockwave();

  if (sel.kind === 'sephirah') {
    renderSephirahDossier(sel.item);
    if (!silent) synth.playZoomImpact(sel.item.id);
  } else {
    renderPathDossier(sel.item);
    if (!silent) synth.playPathChime(sel.item.id);
  }
  syncMatrixHighlight();
}

const tree = new PixelTreeEngine(treeCanvas, {
  onHover: (sel) => {
    if (!sel) {
      whisperEl.textContent = tree.isZoomed()
        ? 'CLICCA FUORI O PREMI [ESC] PER TORNARE ALL’ALBERO · FRECCE ←/→ PER SCORRERE'
        : 'TRASCINA PER RUOTARE IN 3D · CLICCA UNA SEPHIRAH PER LO ZOOM RELIQUIA · DOPPIO CLICK PER RICENTRARE';
      return;
    }
    setLiveChroma(sel.item.color);
    if (sel.kind === 'sephirah') {
      whisperEl.textContent = `${sel.item.id}. ${sel.item.name.toUpperCase()} (${sel.item.italian.toUpperCase()}) — ${sel.item.planet.toUpperCase()}`;
      synth.playTick(320 + (11 - sel.item.id) * 28, 0.05);
    } else {
      whisperEl.textContent = `SENTIERO ${sel.item.id} · ${sel.item.hebrewGlyph} ${sel.item.hebrewLetter.toUpperCase()} — ARCANO ${sel.item.arcanaRoman} ${sel.item.arcanaName.toUpperCase()}`;
      synth.playTick(440 + (sel.item.id % 12) * 18, 0.045);
    }
  },
  onSelect: (sel) => {
    currentSelection = sel;
    setLiveChroma(sel.item.color);
    backdrop.triggerShockwave();
    if (sel.kind === 'sephirah') {
      renderSephirahDossier(sel.item);
      synth.playZoomImpact(sel.item.id);
    } else {
      renderPathDossier(sel.item);
      synth.playPathChime(sel.item.id);
    }
    syncMatrixHighlight();
  },
  onZoomChange: (zoomed) => {
    if (zoomed) {
      zoomNavBar.hidden = false;
      zoomFocusLabel.textContent =
        zoomed.kind === 'sephirah'
          ? `${zoomed.item.id}. ${zoomed.item.name.toUpperCase()}`
          : `SENTIERO ${zoomed.item.id} · ${zoomed.item.arcanaRoman}`;
    } else {
      zoomNavBar.hidden = true;
    }
  },
  onLightningStep: (sephId) => {
    synth.playSephirahTone(sephId);
  },
});

// Build bottom quick-access Codex chips
SEPHIROTH.forEach((s) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'codex-chip';
  btn.dataset.sephId = String(s.id);
  btn.style.setProperty('--chip-c', s.color);
  btn.innerHTML = `<span class="cc-num">${s.hidden ? 'XI' : s.id}</span> <strong>${s.name}</strong> <small>${s.italian}</small>`;
  btn.addEventListener('click', () => {
    if (s.hidden && !showDaat) {
      showDaat = true;
      btnDaat.setAttribute('aria-pressed', 'true');
      btnDaat.textContent = "NASCONDI DA'AT";
      tree.setShowDaat(true);
    }
    selectItem({ kind: 'sephirah', item: s });
  });
  sephirothChipsEl.appendChild(btn);
});

TREE_PATHS.forEach((p) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'codex-chip path-chip';
  btn.dataset.pathId = String(p.id);
  btn.style.setProperty('--chip-c', p.color);
  btn.innerHTML = `<span class="cc-num">${p.hebrewGlyph}</span> <strong>${p.arcanaRoman} · ${p.arcanaName}</strong> <small>${p.astrology}</small>`;
  btn.addEventListener('click', () => {
    selectItem({ kind: 'path', item: p });
  });
  pathsChipsEl.appendChild(btn);
});

// Controls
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
  synth.playTick(on ? 523.25 : 392, 0.05);
});

btnDaat.addEventListener('click', () => {
  showDaat = !showDaat;
  btnDaat.textContent = showDaat ? "NASCONDI DA'AT" : "RIVELA DA'AT";
  btnDaat.setAttribute('aria-pressed', String(showDaat));
  tree.setShowDaat(showDaat);
  backdrop.triggerShockwave();
  if (showDaat) {
    const daat = getSephirahById(11);
    if (daat) selectItem({ kind: 'sephirah', item: daat });
  } else {
    synth.playTick(329.63, 0.06);
  }
});

document.querySelectorAll<HTMLButtonElement>('.view-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    tree.setViewMode(btn.dataset.view as ViewMode);
    synth.playTick(440, 0.05);
  });
});

document.querySelectorAll<HTMLButtonElement>('.flow-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.flow-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    tree.setFlowMode(btn.dataset.flow as RitualFlow);
    backdrop.triggerShockwave();
    synth.playTick(523.25, 0.06);
  });
});

document.querySelectorAll<HTMLButtonElement>('.pillar-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pillar-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    tree.setPillarFilter(btn.dataset.pillar as PillarType | 'all');
    synth.playTick(392, 0.05);
  });
});

function stepZoom(delta: number) {
  if (currentSelection.kind === 'sephirah') {
    const list = SEPHIROTH.filter((s) => !s.hidden || showDaat);
    const idx = list.findIndex((s) => s.id === currentSelection.item.id);
    const next = list[(idx + delta + list.length) % list.length];
    selectItem({ kind: 'sephirah', item: next }, false, true);
  } else {
    const idx = TREE_PATHS.findIndex((p) => p.id === currentSelection.item.id);
    const next = TREE_PATHS[(idx + delta + TREE_PATHS.length) % TREE_PATHS.length];
    selectItem({ kind: 'path', item: next }, false, true);
  }
}

btnExitZoom.addEventListener('click', () => {
  tree.exitZoom();
  synth.playTick(329.63, 0.06);
});
btnZoomPrev.addEventListener('click', () => stepZoom(-1));
btnZoomNext.addEventListener('click', () => stepZoom(1));

window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (!tree.isZoomed()) return;
  if (e.key === 'Escape') {
    tree.exitZoom();
    synth.playTick(329.63, 0.06);
  } else if (e.key === 'ArrowLeft') {
    stepZoom(-1);
  } else if (e.key === 'ArrowRight') {
    stepZoom(1);
  }
});

// Initial render on Tiphareth (Solar Heart of the Tree) without zooming on load
selectItem(currentSelection, true, false);
