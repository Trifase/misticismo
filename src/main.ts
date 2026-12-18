import './styles.css';
import {
  CITIES_DB,
  type CityEntry,
  localToUtcDate,
  searchLocalCities,
  searchRemoteCities,
} from './astro/cities';
import { type HouseSystem, type NatalChart, calculateNatalChart } from './astro/ephemeris';
import {
  ELEMENT_ALCHEMY,
  ELEMENT_LABELS,
  GLOSSARY,
  HOUSES_LORE,
  MODALITY_DIAGNOSIS,
  PLANET_META,
  ZODIAC_SIGNS,
  type ElementType,
  type ModalityType,
  getDegreeLore,
  getPlanetSynthesis,
  getSignatureSign,
} from './astro/lore';
import { type AspectFilter, PixelAstrolabe, type ViewMode } from './pixel/astrolabe';
import { RitualSynth } from './pixel/audio';
import { MegalithicBackdrop } from './pixel/backdrop';
import { createHiResPlanetCanvas, createHiResZodiacCanvas } from './pixel/hires';
import {
  createPixelMoonCanvas,
  getElementSprite,
  getPlanetSprite,
  getZodiacSprite,
  spriteToDataUrl,
} from './pixel/sprites';

// DOM Elements
const backdropCanvas = document.getElementById('backdrop-canvas') as HTMLCanvasElement;
const brandSigilCanvas = document.getElementById('brand-sigil') as HTMLCanvasElement;
const astrolabeCanvas = document.getElementById('astrolabe-canvas') as HTMLCanvasElement;
const moonPhaseCanvas = document.getElementById('moon-phase-canvas') as HTMLCanvasElement;

const form = document.getElementById('natal-form') as HTMLFormElement;
const inputName = document.getElementById('input-name') as HTMLInputElement;
const inputDate = document.getElementById('input-date') as HTMLInputElement;
const inputTime = document.getElementById('input-time') as HTMLInputElement;
const inputCity = document.getElementById('input-city') as HTMLInputElement;
const inputHouses = document.getElementById('input-houses') as HTMLSelectElement;
const suggestionsList = document.getElementById('city-suggestions') as HTMLUListElement;
const coordsReadout = document.getElementById('coords-readout') as HTMLDivElement;
const statusBadge = document.getElementById('status-badge') as HTMLSpanElement;
const ritualBanner = document.getElementById('ritual-banner') as HTMLDivElement;
const hoverWhisper = document.getElementById('hover-whisper') as HTMLDivElement;

const hudJd = document.getElementById('hud-jd') as HTMLSpanElement;
const hudLst = document.getElementById('hud-lst') as HTMLSpanElement;
const subjectNameEl = document.getElementById('subject-name') as HTMLSpanElement;
const subjectMetaEl = document.getElementById('subject-meta') as HTMLSpanElement;
const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const btnCrt = document.getElementById('btn-crt') as HTMLButtonElement;
const btnExport = document.getElementById('btn-export') as HTMLButtonElement;
const btnOrbitPlay = document.getElementById('btn-orbit-play') as HTMLButtonElement;
const btnStepBack = document.getElementById('btn-step-back') as HTMLButtonElement;
const btnStepFwd = document.getElementById('btn-step-fwd') as HTMLButtonElement;

const dossierBody = document.getElementById('dossier-body') as HTMLDivElement;
const dossierHouseTag = document.getElementById('dossier-house-tag') as HTMLSpanElement;
const triadeGrid = document.getElementById('triade-grid') as HTMLDivElement;
const ephemerisTbody = document.getElementById('ephemeris-tbody') as HTMLTableSectionElement;
const elementsBars = document.getElementById('elements-bars') as HTMLDivElement;
const modalitiesStrip = document.getElementById('modalities-strip') as HTMLDivElement;
const alchemyVerdict = document.getElementById('alchemy-verdict') as HTMLDivElement;
const dominantElTag = document.getElementById('dominant-el-tag') as HTMLSpanElement;
const aspectsList = document.getElementById('aspects-list') as HTMLUListElement;
const aspectsCount = document.getElementById('aspects-count') as HTMLSpanElement;
const housesGrid = document.getElementById('houses-grid') as HTMLDivElement;
const lunarPhaseNameEl = document.getElementById('lunar-phase-name') as HTMLElement;
const lunarIllumEl = document.getElementById('lunar-illum') as HTMLSpanElement;

// Floating Megalithic Tooltip Elements
const megaTooltip = document.getElementById('mega-tooltip') as HTMLDivElement;
const tipTitleEl = document.getElementById('tip-title') as HTMLDivElement;
const tipSubEl = document.getElementById('tip-sub') as HTMLDivElement;
const tipBodyEl = document.getElementById('tip-body') as HTMLDivElement;

// Hi-Res Relic Zoom Modal Elements
const relicModal = document.getElementById('relic-zoom-modal') as HTMLDivElement;
const relicBackdrop = document.getElementById('relic-backdrop') as HTMLDivElement;
const relicClose = document.getElementById('relic-close') as HTMLButtonElement;
const relicCanvas = document.getElementById('relic-canvas') as HTMLCanvasElement;
const relicKicker = document.getElementById('relic-kicker') as HTMLDivElement;
const relicTitle = document.getElementById('relic-title') as HTMLHeadingElement;
const relicSub = document.getElementById('relic-sub') as HTMLDivElement;
const relicTags = document.getElementById('relic-tags') as HTMLDivElement;
const relicDesc = document.getElementById('relic-desc') as HTMLParagraphElement;
const relicExtra = document.getElementById('relic-extra') as HTMLDivElement;

// Persistent 3D Zoom Navigation Bar Elements
const levitatingArena = document.getElementById('levitating-arena') as HTMLDivElement;
const zoomNavBar = document.getElementById('zoom-nav-bar') as HTMLDivElement;
const btnExitZoom = document.getElementById('btn-exit-zoom') as HTMLButtonElement;
const btnZoomPrev = document.getElementById('btn-zoom-prev') as HTMLButtonElement;
const btnZoomNext = document.getElementById('btn-zoom-next') as HTMLButtonElement;
const zoomFocusLabel = document.getElementById('zoom-focus-label') as HTMLSpanElement;

let expandedHouseNum: number | null = 1;
let currentZoomTarget: { kind: 'planet' | 'sign'; id: string } | null = null;

// State
let selectedCity: CityEntry = CITIES_DB[0]; // Roma default
let currentChart: NatalChart | null = null;
let selectedPlanetId = 'sun';
let orbitTimer: number | null = null;
let currentUtcDate: Date | null = null;
let remoteSearchTimeout: number | null = null;

// Engines
const backdrop = new MegalithicBackdrop(backdropCanvas);
const synth = new RitualSynth();
const astrolabe = new PixelAstrolabe(
  astrolabeCanvas,
  (id) => {
    selectedPlanetId = id;
    const col = PLANET_META[id]?.color || '#3BF5B0';
    document.documentElement.style.setProperty('--active-chroma', col);
    synth.playZoomChime();
    renderDossier();
    highlightEphemerisRow();
  },
  (hoverInfo) => {
    if (!hoverInfo || !currentChart) {
      hoverWhisper.textContent = currentZoomTarget
        ? "ZOOM HI-RES ATTIVO · USA ◀/▶ PER SCORRERE O ESC PER TORNARE ALL'ASTROLABIO"
        : "TRASCINA PER INCLINARE IN 3D · CLICCA UN PIANETA O UN SEGNO PER ZOOMARE IN HI-RES";
      const defCol = PLANET_META[selectedPlanetId]?.color || '#3BF5B0';
      document.documentElement.style.setProperty('--active-chroma', defCol);
      return;
    }
    document.documentElement.style.setProperty('--active-chroma', hoverInfo.color);
    synth.playTick(320, 0.025);
    if (hoverInfo.kind === 'planet') {
      const p = currentChart.planets.find((x) => x.id === hoverInfo.id);
      if (p) {
        const meta = PLANET_META[p.id];
        const sign = ZODIAC_SIGNS[p.signIndex];
        hoverWhisper.textContent = `${meta.name.toUpperCase()} IN ${sign.name.toUpperCase()} · ${p.deg}°${String(p.min).padStart(2, '0')}' · CASA ${HOUSES_LORE[p.house - 1].roman}${p.retrograde ? ' · RETROGRADO' : ''}`;
      }
    } else if (hoverInfo.kind === 'sign') {
      const sign = ZODIAC_SIGNS[parseInt(hoverInfo.id, 10)];
      if (sign) {
        hoverWhisper.textContent = `${sign.name.toUpperCase()} (${sign.latin}) · ${sign.archetype} · CLICCA PER ZOOM HI-RES`;
      }
    }
  },
  (signIdx) => {
    synth.playZoomChime();
    renderSignInDossier(signIdx);
  },
  (zoomTarget) => {
    currentZoomTarget = zoomTarget;
    if (!zoomTarget || !currentChart) {
      zoomNavBar.hidden = true;
      hoverWhisper.textContent = "TRASCINA PER INCLINARE IN 3D · CLICCA UN PIANETA O UN SEGNO PER ZOOMARE IN HI-RES";
      return;
    }
    zoomNavBar.hidden = false;
    if (zoomTarget.kind === 'planet') {
      const p = currentChart.planets.find((x) => x.id === zoomTarget.id);
      const meta = PLANET_META[zoomTarget.id];
      const sign = p ? ZODIAC_SIGNS[p.signIndex] : null;
      zoomFocusLabel.textContent = `${meta?.name || zoomTarget.id}${sign ? ' · ' + sign.name : ''}`;
      hoverWhisper.textContent = `FOCUS HI-RES: ${meta?.name.toUpperCase() || zoomTarget.id} · CLICCA FUORI O PREMI ESC PER TORNARE ALL'ASTROLABIO`;
    } else {
      const sign = ZODIAC_SIGNS[parseInt(zoomTarget.id, 10)];
      zoomFocusLabel.textContent = sign ? `${sign.name} (${sign.latin})` : 'SEGNO';
      hoverWhisper.textContent = `FOCUS HI-RES: ${sign?.name.toUpperCase() || ''} · ${sign?.archetype || ''} · ESC PER TORNARE`;
    }
  }
);

function renderSignInDossier(signIdx: number) {
  const sign = ZODIAC_SIGNS[signIdx];
  if (!sign) return;
  const elColor = ELEMENT_LABELS[sign.element].color;
  document.documentElement.style.setProperty('--active-chroma', elColor);
  dossierHouseTag.textContent = sign.latin;
  const spriteUrl = spriteToDataUrl(createHiResZodiacCanvas(sign.id, elColor, 3));
  dossierBody.innerHTML = `
    <div class="dossier-top">
      <div class="dossier-sprite-box" id="dossier-zoom-trigger" title="Scheda completa">
        <img src="${spriteUrl}" alt="${sign.name}" />
      </div>
      <div>
        <h3 class="dossier-title">${sign.name}</h3>
        <div class="dossier-meta">${sign.archetype}</div>
        <button type="button" class="zoom-cta" id="btn-dossier-zoom">SCHEDA ESTESA +</button>
      </div>
    </div>
    <div class="dossier-tags">
      <span class="d-tag tip-trigger" data-tip="${sign.element}">${ELEMENT_LABELS[sign.element].name.toUpperCase()}</span>
      <span class="d-tag tip-trigger" data-tip="${sign.modality}">${sign.modality.toUpperCase()}</span>
      <span class="d-tag dignity">REGGENTE: ${(PLANET_META[sign.ruler]?.name || sign.ruler).toUpperCase()}</span>
    </div>
    <p class="dossier-desc">${sign.sunReading}</p>
    <div class="dossier-house-note">
      <strong>MOTTO · ${sign.motto}</strong>
      ${sign.ascReading}
    </div>
  `;
  document.getElementById('dossier-zoom-trigger')?.addEventListener('click', () => openZodiacZoom(signIdx));
  document.getElementById('btn-dossier-zoom')?.addEventListener('click', () => openZodiacZoom(signIdx));
}

function glideToPlanetZoom(planetId: string) {
  selectedPlanetId = planetId;
  astrolabe.zoomToPlanet(planetId);
  renderDossier();
  highlightEphemerisRow();
  synth.playZoomChime();
  levitatingArena.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function glideToSignZoom(signIdx: number) {
  astrolabe.zoomToSign(signIdx);
  renderSignInDossier(signIdx);
  synth.playZoomChime();
  levitatingArena.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

btnExitZoom.addEventListener('click', () => {
  astrolabe.exitZoom();
  synth.playTick(340, 0.06);
});

function stepZoomTarget(delta: number) {
  if (!currentChart || !currentZoomTarget) return;
  if (currentZoomTarget.kind === 'planet') {
    const idx = currentChart.planets.findIndex((p) => p.id === currentZoomTarget!.id);
    const nextIdx = (idx + delta + currentChart.planets.length) % currentChart.planets.length;
    const nextP = currentChart.planets[nextIdx];
    selectedPlanetId = nextP.id;
    astrolabe.zoomToPlanet(nextP.id);
    renderDossier();
    highlightEphemerisRow();
    synth.playTick(delta > 0 ? 560 : 420, 0.05);
  } else {
    const sIdx = (parseInt(currentZoomTarget.id, 10) + delta + 12) % 12;
    astrolabe.zoomToSign(sIdx);
    renderSignInDossier(sIdx);
    synth.playTick(delta > 0 ? 560 : 420, 0.05);
  }
}

btnZoomPrev.addEventListener('click', () => stepZoomTarget(-1));
btnZoomNext.addEventListener('click', () => stepZoomTarget(1));

function openPlanetZoom(planetId: string) {
  if (!currentChart) return;
  const p = currentChart.planets.find((x) => x.id === planetId);
  if (!p) return;
  const meta = PLANET_META[p.id];
  const sign = ZODIAC_SIGNS[p.signIndex];
  const house = HOUSES_LORE[p.house - 1];
  const hiRes = createHiResPlanetCanvas(p.id, currentChart.lunarPhaseDeg, 4);

  document.documentElement.style.setProperty('--active-chroma', meta.color);
  const rctx = relicCanvas.getContext('2d')!;
  rctx.imageSmoothingEnabled = false;
  rctx.clearRect(0, 0, relicCanvas.width, relicCanvas.height);
  rctx.drawImage(hiRes, 0, 0, relicCanvas.width, relicCanvas.height);
  relicCanvas.setAttribute('aria-label', meta.name);
  relicKicker.textContent = `${meta.latin} · CASA ${house.roman} (${house.title.toUpperCase()})`;
  relicTitle.textContent = `${meta.name} in ${sign.name}`;
  relicSub.textContent = `${p.deg}°${String(p.min).padStart(2, '0')}'${String(p.sec).padStart(2, '0')}" · ${sign.archetype}`;

  const tags: string[] = [
    `<span class="d-tag">${ELEMENT_LABELS[sign.element].name.toUpperCase()} · ${sign.modality.toUpperCase()}</span>`,
  ];
  if (p.dignity) tags.push(`<span class="d-tag dignity">${p.dignity}</span>`);
  if (p.retrograde) tags.push(`<span class="d-tag retro">RETROGRADO (R)</span>`);
  else tags.push(`<span class="d-tag">DIRETTO</span>`);
  relicTags.innerHTML = tags.join('');

  relicDesc.textContent = getPlanetSynthesis(p.id, p.signIndex, p.house, p.dignity, p.retrograde);
  relicExtra.textContent = getDegreeLore(p.deg);

  relicModal.hidden = false;
  synth.playZoomChime();
}

function openZodiacZoom(signIdx: number, customContext?: string) {
  const sign = ZODIAC_SIGNS[signIdx];
  if (!sign) return;
  const elColor = ELEMENT_LABELS[sign.element].color;
  const hiRes = createHiResZodiacCanvas(sign.id, elColor, 4);

  document.documentElement.style.setProperty('--active-chroma', elColor);
  const rctx = relicCanvas.getContext('2d')!;
  rctx.imageSmoothingEnabled = false;
  rctx.clearRect(0, 0, relicCanvas.width, relicCanvas.height);
  rctx.drawImage(hiRes, 0, 0, relicCanvas.width, relicCanvas.height);
  relicCanvas.setAttribute('aria-label', sign.name);
  relicKicker.textContent = customContext || `SEGNO ZODIACALE · ${sign.latin}`;
  relicTitle.textContent = sign.name;
  relicSub.textContent = `${sign.archetype} · ${sign.motto}`;
  relicTags.innerHTML = [
    `<span class="d-tag">${ELEMENT_LABELS[sign.element].name.toUpperCase()}</span>`,
    `<span class="d-tag">${sign.modality.toUpperCase()}</span>`,
    `<span class="d-tag dignity">REGGENTE: ${(PLANET_META[sign.ruler]?.name || sign.ruler).toUpperCase()}</span>`,
  ].join('');
  relicDesc.textContent = `${sign.sunReading} ${sign.ascReading}`;
  relicExtra.textContent = `Frequenza Lunare: ${sign.moonReading}`;

  relicModal.hidden = false;
  synth.playZoomChime();
}

function closeRelicZoom() {
  relicModal.hidden = true;
}

relicClose.addEventListener('click', closeRelicZoom);
relicBackdrop.addEventListener('click', closeRelicZoom);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!relicModal.hidden) {
      closeRelicZoom();
    } else if (astrolabe.isZoomed()) {
      astrolabe.exitZoom();
      synth.playTick(340, 0.06);
    }
  } else if (astrolabe.isZoomed() && e.key === 'ArrowRight') {
    stepZoomTarget(1);
  } else if (astrolabe.isZoomed() && e.key === 'ArrowLeft') {
    stepZoomTarget(-1);
  }
});

// Draw brand pixel sigil
function initBrandSigil() {
  const ctx = brandSigilCanvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const sunSprite = getPlanetSprite('sun', 2);
  ctx.clearRect(0, 0, 32, 32);
  ctx.drawImage(sunSprite, 3, 3, 26, 26);
}
initBrandSigil();

function formatLst(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const s = Math.floor(((hours - h) * 60 - m) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatCoords(city: CityEntry): string {
  const ns = city.lat >= 0 ? 'N' : 'S';
  const ew = city.lon >= 0 ? 'E' : 'W';
  return `LAT ${Math.abs(city.lat).toFixed(4)}° ${ns} · LON ${Math.abs(city.lon).toFixed(4)}° ${ew} · ${city.tz}`;
}

function updateCityUI(city: CityEntry) {
  selectedCity = city;
  const parts = [city.name, city.region, city.country].filter(Boolean);
  inputCity.value = parts.join(', ');
  coordsReadout.textContent = formatCoords(city);
  suggestionsList.hidden = true;
}

// City Autocomplete (instant offline DB + debounced Nominatim worldwide search)
function renderSuggestions(cities: CityEntry[]) {
  suggestionsList.innerHTML = '';
  if (cities.length === 0) {
    suggestionsList.hidden = true;
    return;
  }
  for (const c of cities) {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.tabIndex = 0;
    const label = [c.name, c.region].filter(Boolean).join(', ');
    li.innerHTML = `<span>${label}</span><span class="s-sub">${c.country}</span>`;
    li.addEventListener('mousedown', (e) => {
      e.preventDefault();
      updateCityUI(c);
      invokeChart(true);
    });
    suggestionsList.appendChild(li);
  }
  suggestionsList.hidden = false;
}

inputCity.addEventListener('input', () => {
  const q = inputCity.value;
  const local = searchLocalCities(q);
  renderSuggestions(local);

  if (remoteSearchTimeout) window.clearTimeout(remoteSearchTimeout);
  if (q.trim().length >= 3) {
    remoteSearchTimeout = window.setTimeout(async () => {
      const remote = await searchRemoteCities(q);
      if (remote.length > 0 && document.activeElement === inputCity) {
        // Merge unique results
        const merged = [...local];
        for (const r of remote) {
          if (!merged.some((m) => m.name.toLowerCase() === r.name.toLowerCase() && m.country === r.country)) {
            merged.push(r);
          }
        }
        renderSuggestions(merged.slice(0, 8));
      }
    }, 350);
  }
});

inputCity.addEventListener('blur', () => {
  window.setTimeout(() => {
    suggestionsList.hidden = true;
  }, 180);
});

// Core Invocation Function
function invokeChart(animate = true, customUtc?: Date) {
  let utcDate: Date;
  if (customUtc) {
    utcDate = customUtc;
  } else {
    const [y, m, d] = inputDate.value.split('-').map(Number);
    const [hh, mm] = inputTime.value.split(':').map(Number);
    if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return;
    const res = localToUtcDate(y, m, d, hh, mm, selectedCity.tz);
    utcDate = res.utcDate;
  }

  currentUtcDate = utcDate;
  const houseSystem = inputHouses.value as HouseSystem;
  const chart = calculateNatalChart(utcDate, selectedCity.lat, selectedCity.lon, houseSystem);
  currentChart = chart;

  // Update visual engines
  astrolabe.setChart(chart, animate);
  astrolabe.setSelected(selectedPlanetId);
  backdrop.setDominantElement(chart.dominantElement);

  if (animate) {
    backdrop.triggerShockwave();
    synth.playInvocation();
    statusBadge.textContent = 'INCISO';
    statusBadge.classList.add('jade');
    ritualBanner.classList.add('show');
    window.setTimeout(() => ritualBanner.classList.remove('show'), 1450);
  }

  // Update HUD Telemetry & Subject Header
  hudJd.textContent = chart.julianDay.toFixed(4);
  hudLst.textContent = formatLst(chart.lstHours);
  const rawName = inputName.value.trim();
  subjectNameEl.textContent = rawName ? `TEMA NATALE · ${rawName.toUpperCase()}` : 'TEMA NATALE';
  subjectMetaEl.textContent = `${inputDate.value} · ${inputTime.value} · ${selectedCity.name.toUpperCase()}`;

  renderTriade();
  renderDossier();
  renderEphemerisTable();
  renderAlchemyBalance();
  renderAspectsList();
  renderHousesChamber();
}

function renderTriade() {
  if (!currentChart) return;
  const chart = currentChart;
  const sun = chart.planets.find((p) => p.id === 'sun')!;
  const moon = chart.planets.find((p) => p.id === 'moon')!;
  const ascSignIdx = Math.floor(chart.ascendant / 30) % 12;
  const ascDeg = Math.floor(chart.ascendant % 30);
  const ascMin = Math.floor(((chart.ascendant % 30) - ascDeg) * 60);

  // Render dynamic pixel Moon phase in header pill
  const moonC = createPixelMoonCanvas(chart.lunarPhaseDeg, 3);
  const mctx = moonPhaseCanvas.getContext('2d')!;
  mctx.imageSmoothingEnabled = false;
  mctx.clearRect(0, 0, 45, 45);
  mctx.drawImage(moonC, 0, 0, 45, 45);
  lunarPhaseNameEl.textContent = chart.lunarPhaseName;
  lunarIllumEl.textContent = `ILLUMINAZIONE ${Math.round(chart.lunarIllumination * 100)}%`;

  const items = [
    {
      id: 'sun',
      role: 'SOLE · NUCLEO VITALE',
      sign: ZODIAC_SIGNS[sun.signIndex],
      deg: `${sun.deg}°${String(sun.min).padStart(2, '0')}' · CASA ${HOUSES_LORE[sun.house - 1].roman}`,
      text: ZODIAC_SIGNS[sun.signIndex].sunReading,
      spriteUrl: spriteToDataUrl(createHiResPlanetCanvas('sun', chart.lunarPhaseDeg, 2)),
      isSun: true,
    },
    {
      id: 'moon',
      role: 'LUNA · ABISSO EMOTIVO',
      sign: ZODIAC_SIGNS[moon.signIndex],
      deg: `${moon.deg}°${String(moon.min).padStart(2, '0')}' · CASA ${HOUSES_LORE[moon.house - 1].roman}`,
      text: ZODIAC_SIGNS[moon.signIndex].moonReading,
      spriteUrl: spriteToDataUrl(createHiResPlanetCanvas('moon', chart.lunarPhaseDeg, 2)),
      isSun: false,
    },
    {
      id: 'asc',
      role: 'ASCENDENTE · SOGLIA EST',
      sign: ZODIAC_SIGNS[ascSignIdx],
      deg: `${ascDeg}°${String(ascMin).padStart(2, '0')}' · ORIZZONTE`,
      text: ZODIAC_SIGNS[ascSignIdx].ascReading,
      spriteUrl: spriteToDataUrl(createHiResZodiacCanvas(ZODIAC_SIGNS[ascSignIdx].id, '#3BF5B0', 2)),
      isSun: false,
    },
  ];

  triadeGrid.innerHTML = items
    .map(
      (it) => `
      <article class="triade-monolith ${it.isSun ? 'is-sun' : ''}" data-select-planet="${it.id}">
        <div class="triade-head">
          <div class="triade-sprite"><img src="${it.spriteUrl}" alt="${it.sign.name}" /></div>
          <div>
            <div class="triade-role">${it.role}</div>
            <h3 class="triade-sign">${it.sign.name}</h3>
            <div class="triade-deg">${it.deg}</div>
          </div>
        </div>
        <div class="triade-archetype">${it.sign.archetype}</div>
        <p class="triade-text">${it.text}</p>
      </article>
    `
    )
    .join('');

  triadeGrid.querySelectorAll<HTMLElement>('[data-select-planet]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.selectPlanet!;
      if (id === 'asc') {
        glideToSignZoom(ascSignIdx);
        return;
      }
      glideToPlanetZoom(id);
    });
  });
}

function renderDossier() {
  if (!currentChart) return;
  const p = currentChart.planets.find((x) => x.id === selectedPlanetId) || currentChart.planets[0];
  const meta = PLANET_META[p.id];
  const sign = ZODIAC_SIGNS[p.signIndex];
  const house = HOUSES_LORE[p.house - 1];

  dossierHouseTag.textContent = `CASA ${house.roman}`;
  const spriteUrl = spriteToDataUrl(createHiResPlanetCanvas(p.id, currentChart.lunarPhaseDeg, 3));

  const tags: string[] = [
    `<span class="d-tag tip-trigger" data-tip="${sign.element}">${sign.latin} · ${ELEMENT_LABELS[sign.element].name.toUpperCase()}</span>`,
  ];
  if (p.dignity) tags.push(`<span class="d-tag dignity tip-trigger" data-tip="${p.dignity}">${p.dignity}</span>`);
  if (p.retrograde) tags.push(`<span class="d-tag retro tip-trigger" data-tip="RETROGRADO">RETROGRADO (R)</span>`);
  else tags.push(`<span class="d-tag tip-trigger" data-tip="DIRETTO">DIRETTO</span>`);

  const synthesis = getPlanetSynthesis(p.id, p.signIndex, p.house, p.dignity, p.retrograde);
  const degLore = getDegreeLore(p.deg);

  const connectedAspects = currentChart.aspects
    .filter((a) => a.planetA === p.id || a.planetB === p.id)
    .slice(0, 5);

  const aspectHtml =
    connectedAspects.length > 0
      ? `<div class="dossier-house-note">
          <strong>CONNESSIONI ATTIVE (${connectedAspects.length})</strong>
          ${connectedAspects
            .map((a) => {
              const other = a.planetA === p.id ? a.planetB : a.planetA;
              const oName = PLANET_META[other]?.name || other;
              return `<span style="color:${a.meta.color}">${a.meta.name}</span> con ${oName} (orbe ±${a.orb.toFixed(1)}°)`;
            })
            .join('<br/>')}
        </div>`
      : '';

  dossierBody.innerHTML = `
    <div class="dossier-top">
      <div class="dossier-sprite-box" id="dossier-zoom-trigger" title="Clicca per zoom Hi-Res">
        <img src="${spriteUrl}" alt="${meta.name}" />
      </div>
      <div>
        <h3 class="dossier-title">${meta.name} in ${sign.name}</h3>
        <div class="dossier-meta tip-trigger" data-tip="grado">${p.deg}°${String(p.min).padStart(2, '0')}'${String(p.sec).padStart(2, '0')}" · ${meta.latin}</div>
        <button type="button" class="zoom-cta" id="btn-dossier-zoom">ZOOM HI-RES +</button>
      </div>
    </div>
    <div class="dossier-tags">${tags.join('')}</div>
    <p class="dossier-desc">${synthesis}</p>
    <div class="dossier-house-note">
      <strong>DECANO & GRADO · ${p.deg}° ${sign.name.toUpperCase()}</strong>
      ${degLore}
    </div>
    ${aspectHtml}
  `;

  document.getElementById('dossier-zoom-trigger')?.addEventListener('click', () => openPlanetZoom(p.id));
  document.getElementById('btn-dossier-zoom')?.addEventListener('click', () => openPlanetZoom(p.id));
}

function renderEphemerisTable() {
  if (!currentChart) return;
  ephemerisTbody.innerHTML = currentChart.planets
    .map((p) => {
      const meta = PLANET_META[p.id];
      const sign = ZODIAC_SIGNS[p.signIndex];
      const elColor = ELEMENT_LABELS[sign.element].color;
      const pUrl =
        p.id === 'moon'
          ? spriteToDataUrl(createPixelMoonCanvas(currentChart!.lunarPhaseDeg, 2))
          : spriteToDataUrl(getPlanetSprite(p.id, 2));
      const zUrl = spriteToDataUrl(getZodiacSprite(sign.id, elColor, '#F2EDE1', 2));
      const statusParts: string[] = [];
      if (p.retrograde) {
        statusParts.push('<span class="d-tag retro tip-trigger" data-tip="RETROGRADO">R</span>');
      }
      if (p.dignity) {
        statusParts.push(`<span class="d-tag dignity tip-trigger" data-tip="${p.dignity}">${p.dignity}</span>`);
      }
      if (statusParts.length === 0) {
        statusParts.push('<span class="d-tag tip-trigger" data-tip="DIRETTO">DIRETTO</span>');
      }

      const isSel = p.id === selectedPlanetId;
      const detailRow = isSel
        ? `<tr class="ephem-detail-row">
            <td colspan="5">
              <div class="ephem-detail-box">
                <p>${getPlanetSynthesis(p.id, p.signIndex, p.house, p.dignity, p.retrograde)}</p>
                <div class="ephem-deg-lore">${getDegreeLore(p.deg)}</div>
                <button type="button" class="zoom-cta" data-zoom-planet="${p.id}">ISPEZIONA IN HI-RES +</button>
              </div>
            </td>
          </tr>`
        : '';

      return `
        <tr data-planet-id="${p.id}" class="${isSel ? 'selected' : ''}">
          <td><span class="cell-flex"><img src="${pUrl}" alt="" /><strong>${meta.name}</strong></span></td>
          <td><span class="cell-flex tip-trigger" data-tip="${sign.element}"><img src="${zUrl}" alt="" />${sign.name}</span></td>
          <td class="mono-deg tip-trigger" data-tip="grado">${String(p.deg).padStart(2, '0')}°${String(p.min).padStart(2, '0')}'</td>
          <td class="tip-trigger" data-tip="casa">${HOUSES_LORE[p.house - 1].roman}</td>
          <td>${statusParts.join(' ')}</td>
        </tr>
        ${detailRow}
      `;
    })
    .join('');

  ephemerisTbody.querySelectorAll<HTMLTableRowElement>('tr[data-planet-id]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const id = tr.dataset.planetId!;
      selectedPlanetId = id;
      astrolabe.setSelected(id);
      renderDossier();
      renderEphemerisTable();
      synth.playTick(480, 0.04);
    });
  });

  ephemerisTbody.querySelectorAll<HTMLButtonElement>('[data-zoom-planet]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      glideToPlanetZoom(btn.dataset.zoomPlanet!);
    });
  });
}

function highlightEphemerisRow() {
  renderEphemerisTable();
}

function renderAlchemyBalance() {
  if (!currentChart) return;
  const chart = currentChart;
  const totalEl = Object.values(chart.elements).reduce((a, b) => a + b, 0) || 1;
  dominantElTag.textContent = `DOMINANTE: ${ELEMENT_LABELS[chart.dominantElement].name.toUpperCase()}`;

  const order: ElementType[] = ['fuoco', 'terra', 'aria', 'acqua'];
  elementsBars.innerHTML = order
    .map((el) => {
      const pct = Math.round((chart.elements[el] / totalEl) * 100);
      const info = ELEMENT_LABELS[el];
      const iconUrl = spriteToDataUrl(getElementSprite(el, 2));
      return `
        <div class="el-row tip-trigger" data-tip="${el}" tabindex="0">
          <img src="${iconUrl}" alt="${info.name}" />
          <span class="el-name">${info.name.toUpperCase()}</span>
          <div class="pixel-bar-track">
            <div class="pixel-bar-fill" style="width:${pct}%; background:${info.color}"></div>
          </div>
          <span class="el-pct">${pct}%</span>
        </div>
      `;
    })
    .join('');

  const totalMod = Object.values(chart.modalities).reduce((a, b) => a + b, 0) || 1;
  const pCard = Math.round((chart.modalities.cardinale / totalMod) * 100);
  const pFix = Math.round((chart.modalities.fisso / totalMod) * 100);
  const pMut = Math.max(0, 100 - pCard - pFix);
  const modPcts: Record<ModalityType, number> = {
    cardinale: pCard,
    fisso: pFix,
    mutevole: pMut,
  };
  modalitiesStrip.innerHTML = (['cardinale', 'fisso', 'mutevole'] as const)
    .map((m) => {
      return `
        <div class="mod-cell tip-trigger" data-tip="${m}" tabindex="0">
          <strong>${modPcts[m]}%</strong>
          <span>${m.toUpperCase()}</span>
        </div>
      `;
    })
    .join('');

  // Shadow (lowest) element + Dominant Modality + Signature Sign Verdict!
  const shadowEl = order.reduce((a, b) => (chart.elements[a] <= chart.elements[b] ? a : b));
  const domMod = (['cardinale', 'fisso', 'mutevole'] as ModalityType[]).reduce((a, b) =>
    chart.modalities[a] >= chart.modalities[b] ? a : b
  );
  const sigSign = getSignatureSign(chart.dominantElement, domMod);
  const sigSprite = spriteToDataUrl(
    createHiResZodiacCanvas(sigSign.id, ELEMENT_LABELS[sigSign.element].color, 2)
  );

  alchemyVerdict.innerHTML = `
    <div class="signature-card" id="signature-zoom-card" style="cursor:zoom-in" title="Clicca per zoom Hi-Res">
      <img src="${sigSprite}" alt="${sigSign.name}" />
      <div>
        <div class="sig-kicker">SEGNO FIRMA · ${ELEMENT_LABELS[chart.dominantElement].name.toUpperCase()} + ${domMod.toUpperCase()}</div>
        <div class="sig-name">${sigSign.name} — ${sigSign.archetype}</div>
      </div>
    </div>
    <p class="alchemy-text"><strong>DOMINANZA ${ELEMENT_LABELS[chart.dominantElement].name.toUpperCase()}:</strong> ${ELEMENT_ALCHEMY[chart.dominantElement].dominant}</p>
    <p class="alchemy-text"><strong>SOGLIA D’OMBRA (${ELEMENT_LABELS[shadowEl].name.toUpperCase()}):</strong> ${ELEMENT_ALCHEMY[shadowEl].shadow}</p>
    <p class="alchemy-text"><strong>RITMO:</strong> ${MODALITY_DIAGNOSIS[domMod]}</p>
  `;

  document.getElementById('signature-zoom-card')?.addEventListener('click', () => {
    glideToSignZoom(sigSign.index);
  });
}

function renderHousesChamber() {
  if (!currentChart) return;
  const chart = currentChart;
  housesGrid.innerHTML = HOUSES_LORE.map((h, i) => {
    const cuspLon = chart.houses[i];
    const signIdx = Math.floor(cuspLon / 30) % 12;
    const sign = ZODIAC_SIGNS[signIdx];
    const deg = Math.floor(cuspLon % 30);
    const zUrl = spriteToDataUrl(
      getZodiacSprite(sign.id, ELEMENT_LABELS[sign.element].color, '#FFF8E1', 2)
    );
    const hosted = chart.planets.filter((p) => p.house === h.number);
    const isAngular = h.number === 1 || h.number === 4 || h.number === 7 || h.number === 10;
    const isExpanded = expandedHouseNum === h.number;

    const hostedHtml =
      hosted.length > 0
        ? hosted
            .map((p) => {
              const pUrl =
                p.id === 'moon'
                  ? spriteToDataUrl(createPixelMoonCanvas(chart.lunarPhaseDeg, 2))
                  : spriteToDataUrl(getPlanetSprite(p.id, 2));
              return `<span class="house-p-chip"><img src="${pUrl}" alt="" />${PLANET_META[p.id].name}</span>`;
            })
            .join('')
        : `<span class="house-p-chip" style="opacity:0.65">CUSPIDE IN ${sign.name.toUpperCase()}</span>`;

    const extraHtml = isExpanded
      ? `<div class="house-extra">
          La cuspide cade a <strong>${deg}° ${sign.name}</strong> (${sign.archetype}), filtrando questo settore attraverso la frequenza <strong>${ELEMENT_LABELS[sign.element].name} · ${sign.modality}</strong>.${
            hosted.length > 0
              ? ` Ospita ${hosted.map((p) => PLANET_META[p.id].name).join(', ')}: area ad alta attivazione karmica nel tuo tema.`
              : ` Nessun pianeta diretto: il settore è governato dal pianeta reggente di ${sign.name} (${PLANET_META[sign.ruler]?.name || sign.ruler}).`
          }
        </div>`
      : '';

    return `
      <article class="house-tile ${isAngular ? 'angular' : ''} ${isExpanded ? 'expanded' : ''}" data-house-num="${h.number}">
        <div class="house-tile-head">
          <span class="house-roman">CASA ${h.roman}</span>
          <span class="house-cusp-sign"><img src="${zUrl}" alt="" />${deg}° ${sign.name}</span>
        </div>
        <div class="house-title">${h.title.toUpperCase()}</div>
        <div class="house-planets-strip">${hostedHtml}</div>
        <p class="house-desc">${h.desc}</p>
        ${extraHtml}
      </article>
    `;
  }).join('');

  housesGrid.querySelectorAll<HTMLElement>('.house-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const num = parseInt(tile.dataset.houseNum!, 10);
      expandedHouseNum = expandedHouseNum === num ? null : num;
      synth.playTick(460 + num * 18, 0.04);
      renderHousesChamber();
    });
  });
}

function renderAspectsList() {
  if (!currentChart) return;
  const list = currentChart.aspects.slice(0, 18);
  aspectsCount.textContent = String(currentChart.aspects.length);

  aspectsList.innerHTML = list
    .map((asp) => {
      const aMeta = PLANET_META[asp.planetA];
      const bMeta = PLANET_META[asp.planetB];
      const aUrl = spriteToDataUrl(getPlanetSprite(asp.planetA, 2));
      const bUrl = spriteToDataUrl(getPlanetSprite(asp.planetB, 2));
      return `
        <li class="aspect-item tip-trigger"
            data-focus="${asp.planetA}"
            data-tip-title="${aMeta?.name || asp.planetA} ${asp.meta.name.toUpperCase()} ${bMeta?.name || asp.planetB}"
            data-tip-sub="ANGOLO ${asp.meta.angle}° · ORBE ±${asp.orb.toFixed(1)}° · NATURA ${asp.meta.nature.toUpperCase()}"
            data-tip-body="${asp.meta.desc}">
          <span class="aspect-pair">
            <img src="${aUrl}" alt="" />
            <span>${aMeta?.name || asp.planetA}</span>
            <span class="aspect-type" style="color:${asp.meta.color}">${asp.meta.name.toUpperCase()}</span>
            <img src="${bUrl}" alt="" />
            <span>${bMeta?.name || asp.planetB}</span>
          </span>
          <span class="aspect-orb">±${asp.orb.toFixed(1)}°</span>
        </li>
      `;
    })
    .join('');

  aspectsList.querySelectorAll<HTMLLIElement>('.aspect-item').forEach((li) => {
    li.addEventListener('click', () => {
      const id = li.dataset.focus!;
      if (id === 'asc' || id === 'mc') return;
      selectedPlanetId = id;
      astrolabe.setSelected(id);
      renderDossier();
      highlightEphemerisRow();
      synth.playTick(620, 0.04);
    });
  });
}

// Event Listeners
form.addEventListener('submit', (e) => {
  e.preventDefault();
  stopOrbit();
  invokeChart(true);
});

inputHouses.addEventListener('change', () => invokeChart(false, currentUtcDate || undefined));

// Aspect Filter Pills
document.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    astrolabe.setAspectFilter(btn.dataset.filter as AspectFilter);
    synth.playTick(420, 0.04);
  });
});

// 3D View Mode Pills
document.querySelectorAll<HTMLButtonElement>('.view-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    astrolabe.setViewMode(btn.dataset.view as ViewMode);
    synth.playTick(500, 0.04);
  });
});

// Presets
document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopOrbit();
    const p = btn.dataset.preset;
    if (p === 'now') {
      const now = new Date();
      inputDate.value = now.toISOString().slice(0, 10);
      inputTime.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      inputName.value = 'TRANSITO ATTUALE';
    } else if (p === 'eclipse') {
      inputDate.value = '1999-08-11';
      inputTime.value = '12:30';
      inputName.value = 'ECLISSI 1999';
    } else if (p === 'solstice') {
      inputDate.value = '2000-12-21';
      inputTime.value = '14:37';
      inputName.value = 'SOLSTIZIO MM';
    }
    invokeChart(true);
  });
});

// Live Orbital Time-Scrub
function stopOrbit() {
  if (orbitTimer !== null) {
    window.clearInterval(orbitTimer);
    orbitTimer = null;
    btnOrbitPlay.setAttribute('aria-pressed', 'false');
    btnOrbitPlay.textContent = 'ORBITA LIVE';
  }
}

function stepTimeDays(days: number) {
  if (!currentUtcDate) return;
  const next = new Date(currentUtcDate.getTime() + days * 86400 * 1000);
  inputDate.value = next.toISOString().slice(0, 10);
  invokeChart(false, next);
}

btnStepBack.addEventListener('click', () => {
  stopOrbit();
  stepTimeDays(-1);
  synth.playTick(360, 0.03);
});

btnStepFwd.addEventListener('click', () => {
  stopOrbit();
  stepTimeDays(1);
  synth.playTick(540, 0.03);
});

btnOrbitPlay.addEventListener('click', () => {
  if (orbitTimer !== null) {
    stopOrbit();
  } else {
    btnOrbitPlay.setAttribute('aria-pressed', 'true');
    btnOrbitPlay.textContent = 'PAUSA ORBITA';
    orbitTimer = window.setInterval(() => {
      stepTimeDays(1);
    }, 120);
  }
});

// HUD Controls
btnAudio.addEventListener('click', () => {
  const on = synth.toggle();
  btnAudio.setAttribute('aria-pressed', String(on));
  btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  btnAudio.classList.toggle('jade-active', on);
});

// MEGALITHIC GLOBAL TOOLTIP ENGINE (delegated for dynamic DOM!)
function showTooltipFor(el: HTMLElement, clientX: number, clientY: number) {
  const key = el.dataset.tip;
  let title = el.dataset.tipTitle || '';
  let sub = el.dataset.tipSub || '';
  let body = el.dataset.tipBody || '';

  if (key && GLOSSARY[key]) {
    title = GLOSSARY[key].title;
    sub = GLOSSARY[key].subtitle;
    body = GLOSSARY[key].body;
  }
  if (!title && !body) return;

  tipTitleEl.textContent = title;
  tipSubEl.textContent = sub;
  tipBodyEl.textContent = body;
  megaTooltip.hidden = false;

  const pad = 16;
  const tw = megaTooltip.offsetWidth || 320;
  const th = megaTooltip.offsetHeight || 120;
  let left = clientX + 16;
  let top = clientY + 16;
  if (left + tw + pad > window.innerWidth) left = clientX - tw - 16;
  if (top + th + pad > window.innerHeight) top = clientY - th - 16;
  megaTooltip.style.left = `${Math.max(pad, left)}px`;
  megaTooltip.style.top = `${Math.max(pad, top)}px`;
}

document.addEventListener('pointermove', (e) => {
  const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('.tip-trigger');
  if (target) {
    showTooltipFor(target, e.clientX, e.clientY);
  } else if (!megaTooltip.hidden) {
    megaTooltip.hidden = true;
  }
});

document.addEventListener('focusin', (e) => {
  const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('.tip-trigger');
  if (target) {
    const r = target.getBoundingClientRect();
    showTooltipFor(target, r.left, r.bottom);
  }
});

document.addEventListener('focusout', () => {
  megaTooltip.hidden = true;
});

btnCrt.addEventListener('click', () => {
  const isOff = document.body.classList.toggle('crt-off');
  btnCrt.setAttribute('aria-pressed', String(!isOff));
  btnCrt.textContent = isOff ? 'CRT: OFF' : 'CRT: ON';
});

btnExport.addEventListener('click', () => {
  const url = astrolabe.exportStelePng(
    inputName.value,
    inputDate.value,
    inputTime.value,
    selectedCity.name
  );
  if (!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.download = `megatema-${(inputName.value || 'stele').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  a.click();
  synth.playTick(680, 0.08);
});

// Boot initial natal chart!
invokeChart(true);
