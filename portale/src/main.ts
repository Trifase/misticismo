import './styles.css';
import { REALM_PORTALS, type RealmPortal } from './data/realms';
import { PortalSynth } from './pixel/audio';
import { PortalBackdrop } from './pixel/backdrop';
import {
  CosmicPentacleEngine,
  drawPortalBrandSigil,
  type ViewMode,
} from './pixel/pentacleCanvas';
import { getRealmRelicCanvas } from './pixel/relics';

const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const pentacleCanvas = document.getElementById('pentacle-canvas') as HTMLCanvasElement;
const whisperEl = document.getElementById('pentacle-whisper')!;
const spotlightEl = document.getElementById('realm-spotlight')!;
const realmListEl = document.getElementById('realm-list')!;
const warpFlashEl = document.getElementById('warp-flash')!;

const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;

const backdrop = new PortalBackdrop(backdropCanvas);
const synth = new PortalSynth();
drawPortalBrandSigil(brandSigilCanvas, REALM_PORTALS[0].color);

let activeRealm: RealmPortal = REALM_PORTALS[0];

function setLiveChroma(hex: string) {
  document.documentElement.style.setProperty('--active-chroma', hex);
  backdrop.setChroma(hex);
  drawPortalBrandSigil(brandSigilCanvas, hex);
}

function warpToRealm(realm: RealmPortal) {
  setLiveChroma(realm.color);
  backdrop.triggerShockwave();
  synth.playPortalWarp();
  warpFlashEl.classList.remove('active');
  void warpFlashEl.offsetWidth;
  warpFlashEl.classList.add('active');
  whisperEl.textContent = `APERTURA PORTALE → ${realm.title} (${realm.domain})...`;

  window.setTimeout(() => {
    window.location.href = realm.url;
  }, 420);
}

function renderSpotlight(realm: RealmPortal) {
  activeRealm = realm;
  const relicUrl = getRealmRelicCanvas(realm).toDataURL();

  spotlightEl.style.setProperty('--realm-c', realm.color);
  spotlightEl.innerHTML = `
    <div class="sp-head">
      <img class="sp-relic" src="${relicUrl}" alt="${realm.title}" width="72" height="72" />
      <div class="sp-meta">
        <div class="sp-kicker">${realm.roman} · ${realm.elementLatin}</div>
        <h2 class="sp-title">${realm.title}</h2>
        <div class="sp-sub">${realm.subtitle}</div>
      </div>
    </div>
    <p class="sp-body">${realm.summary}</p>
    <div class="sp-tags">
      ${realm.highlights.map((h) => `<span class="sp-tag">${h}</span>`).join('')}
    </div>
    <div class="sp-sound">AUDIO: ${realm.soundSignature}</div>
    <button type="button" id="btn-enter-portal" class="enter-portal-btn">
      ENTRA IN ${realm.title} ↗
    </button>
  `;

  document.getElementById('btn-enter-portal')?.addEventListener('click', () => {
    pentacle.triggerWarp(realm);
    warpToRealm(realm);
  });

  realmListEl.querySelectorAll<HTMLElement>('.realm-row').forEach((el) => {
    el.classList.toggle('active', el.dataset.id === realm.id);
  });
}

const pentacle = new CosmicPentacleEngine(pentacleCanvas, {
  onHover: (realm) => {
    if (!realm) {
      whisperEl.textContent =
        'TRASCINA IL PENTACOLO IN 3D · CLICCA UNA PUNTA PER APRIRE IL PORTALE · DOPPIO CLICK PER RICENTRARE';
      return;
    }
    setLiveChroma(realm.color);
    renderSpotlight(realm);
    synth.playVertexHover(realm.vertexIndex);
    whisperEl.textContent = `${realm.roman} · ${realm.title} — ${realm.domain.toUpperCase()} (CLICCA PER ENTRARE)`;
  },
  onFocus: (realm) => {
    setLiveChroma(realm.color);
    renderSpotlight(realm);
  },
  onWarp: (realm) => {
    warpToRealm(realm);
  },
});

// Build the 5 Realm Selector Rows on the right
REALM_PORTALS.forEach((realm) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'realm-row';
  btn.dataset.id = realm.id;
  btn.style.setProperty('--realm-c', realm.color);
  btn.innerHTML = `
    <span class="rr-roman">${realm.roman}</span>
    <span class="rr-info">
      <strong>${realm.title}</strong>
      <small>${realm.domain}</small>
    </span>
    <span class="rr-arrow">↗</span>
  `;

  btn.addEventListener('pointerenter', () => {
    setLiveChroma(realm.color);
    pentacle.focusRealm(realm);
    renderSpotlight(realm);
    synth.playVertexHover(realm.vertexIndex);
  });

  btn.addEventListener('click', () => {
    pentacle.triggerWarp(realm);
    warpToRealm(realm);
  });

  realmListEl.appendChild(btn);
});

// View mode & HUD controls
document.querySelectorAll<HTMLButtonElement>('.view-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    pentacle.setViewMode(btn.dataset.view as ViewMode);
    synth.playVertexHover(0);
  });
});

btnAudio.addEventListener('click', () => {
  const on = synth.toggle();
  btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  btnAudio.setAttribute('aria-pressed', String(on));
  btnAudio.classList.toggle('chroma-active', on);
});

btnCrt.addEventListener('click', () => {
  const isOff = document.body.classList.toggle('crt-off');
  const on = !isOff;
  btnCrt.textContent = on ? 'CRT: ON' : 'CRT: OFF';
  btnCrt.setAttribute('aria-pressed', String(on));
  synth.playVertexHover(on ? 3 : 1);
});

// Initial focus on Thema Caeleste (Top Vertex)
renderSpotlight(activeRealm);
