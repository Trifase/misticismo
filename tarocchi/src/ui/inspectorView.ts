import { getElementSpriteUrl } from '../pixel/sigil';
import { ELEMENT_LABELS } from '../tarot/arcana';
import { applyArcanaImage } from '../tarot/imageLoader';
import type { CardSymbol, MajorArcana } from '../tarot/types';

interface InspectorCallbacks {
  onSymbolHover: (symbol: CardSymbol | null, index: number) => void;
  onChromaChange: (hex: string) => void;
}

/**
 * Super High-Res Single Arcano Inspector
 * - Crisp, un-pixelated high-res Marseille card face with physical 3D thickness
 * - Smooth 3D parallax tilt following cursor (toggleable)
 * - Counter-rotating pixelated sacred rings behind the card
 * - Interactive symbolic hotspots on the card face synced bidirectionally
 *   with the Megalithic Symbolism Dossier on the right
 */
export class InspectorViewController {
  private sanctuaryEl: HTMLElement;
  private card3dEl: HTMLElement;
  private cardFaceEl: HTMLElement;
  private cardImgEl: HTMLImageElement;
  private sheenEl: HTMLElement;
  private dimVeilEl: HTMLElement;
  private overlayEl: HTMLElement;
  private ringsCanvas: HTMLCanvasElement;
  private ringsCtx: CanvasRenderingContext2D;
  private whisperEl: HTMLElement;

  // Right dossier elements
  private labelEl: HTMLElement;
  private romanEl: HTMLElement;
  private elementEl: HTMLElement;
  private titleEl: HTMLElement;
  private frenchEl: HTMLElement;
  private archetypeEl: HTMLElement;
  private keywordsEl: HTMLElement;
  private spotlightEl: HTMLElement;
  private spotlightKickerEl: HTMLElement;
  private spotlightTitleEl: HTMLElement;
  private spotlightBodyEl: HTMLElement;
  private spotlightResonanceEl: HTMLElement;
  private symbolCountEl: HTMLElement;
  private symbolIndexListEl: HTMLElement;
  private lightEl: HTMLElement;
  private shadowEl: HTMLElement;

  private callbacks: InspectorCallbacks;
  private currentArcana: MajorArcana | null = null;
  private hoveredSymbolId: string | null = null;
  private lockedSymbolId: string | null = null;
  private showAllSymbols = false;
  private parallaxEnabled = true;

  // Smooth 3D parallax state
  private tiltX = 0;
  private tiltY = 0;
  private targetTiltX = 0;
  private targetTiltY = 0;
  private active = false;
  private rafId = 0;
  private startTime = performance.now();
  private activeRingColor = '#e8b84b';

  constructor(callbacks: InspectorCallbacks) {
    this.callbacks = callbacks;

    this.sanctuaryEl = document.getElementById('card-sanctuary')!;
    this.card3dEl = document.getElementById('hires-card-3d')!;
    this.cardFaceEl = document.getElementById('hires-card-face')!;
    this.cardImgEl = document.getElementById('hires-card-img') as HTMLImageElement;
    this.sheenEl = document.getElementById('hires-card-sheen')!;
    this.dimVeilEl = document.getElementById('hires-dim-veil')!;
    this.overlayEl = document.getElementById('symbol-overlay')!;
    this.ringsCanvas = document.getElementById('inspector-rings-canvas') as HTMLCanvasElement;
    this.ringsCtx = this.ringsCanvas.getContext('2d')!;
    this.whisperEl = document.getElementById('sanctuary-whisper')!;

    this.labelEl = document.getElementById('inspector-card-label')!;
    this.romanEl = document.getElementById('dossier-roman')!;
    this.elementEl = document.getElementById('dossier-element')!;
    this.titleEl = document.getElementById('dossier-title')!;
    this.frenchEl = document.getElementById('dossier-french')!;
    this.archetypeEl = document.getElementById('dossier-archetype')!;
    this.keywordsEl = document.getElementById('dossier-keywords')!;
    this.spotlightEl = document.getElementById('symbol-spotlight')!;
    this.spotlightKickerEl = document.getElementById('spotlight-kicker')!;
    this.spotlightTitleEl = document.getElementById('spotlight-title')!;
    this.spotlightBodyEl = document.getElementById('spotlight-body')!;
    this.spotlightResonanceEl = document.getElementById('spotlight-resonance')!;
    this.symbolCountEl = document.getElementById('symbol-count-badge')!;
    this.symbolIndexListEl = document.getElementById('symbol-index-list')!;
    this.lightEl = document.getElementById('dossier-light')!;
    this.shadowEl = document.getElementById('dossier-shadow')!;

    this.bindEvents();
    this.resizeRings();
    window.addEventListener('resize', this.resizeRings);
    this.loop(performance.now());
  }

  private resizeRings = () => {
    const size = 260; // Pixelated low-res canvas scaled cleanly via CSS
    this.ringsCanvas.width = size;
    this.ringsCanvas.height = size;
  };

  private bindEvents() {
    window.addEventListener('pointermove', this.onSanctuaryMove, { passive: true });
    this.sanctuaryEl.addEventListener('pointerleave', this.onSanctuaryLeave);
    this.cardFaceEl.addEventListener('pointermove', this.onCardFaceMove);
    this.cardFaceEl.addEventListener('pointerleave', this.onCardFaceLeave);
    this.cardFaceEl.addEventListener('click', this.onCardFaceClick);
  }

  private onSanctuaryMove = (e: PointerEvent) => {
    if (!this.active || !this.parallaxEnabled) return;
    const rect = this.sanctuaryEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const nx = Math.max(-0.65, Math.min(0.65, (e.clientX - cx) / Math.max(260, rect.width)));
    const ny = Math.max(-0.65, Math.min(0.65, (e.clientY - cy) / Math.max(260, rect.height)));
    // Dramatic, tactile 3D parallax so the card's physical thickness catches the light
    this.targetTiltY = nx * 42;
    this.targetTiltX = -ny * 32;
  };

  private onSanctuaryLeave = () => {
    this.targetTiltX = 0;
    this.targetTiltY = 0;
  };

  private findSymbolAtPercent(px: number, py: number): { symbol: CardSymbol; index: number } | null {
    if (!this.currentArcana) return null;
    let best: { symbol: CardSymbol; index: number; area: number } | null = null;

    const list = this.currentArcana.symbols;
    for (let index = 0; index < list.length; index++) {
      const sym = list[index];
      const inX = px >= sym.x && px <= sym.x + sym.w;
      const inY = py >= sym.y && py <= sym.y + sym.h;
      if (inX && inY) {
        const area = sym.w * sym.h;
        if (!best || area < best.area) {
          best = { symbol: sym, index, area };
        }
      }
    }

    return best ? { symbol: best.symbol, index: best.index } : null;
  }

  private onCardFaceMove = (e: PointerEvent) => {
    if (!this.currentArcana) return;
    const rect = this.cardFaceEl.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    this.sheenEl.style.setProperty('--sheen-x', `${px.toFixed(1)}%`);
    this.sheenEl.style.setProperty('--sheen-y', `${py.toFixed(1)}%`);

    if (this.lockedSymbolId) return;

    const hit = this.findSymbolAtPercent(px, py);
    const nextId = hit ? hit.symbol.id : null;
    if (nextId !== this.hoveredSymbolId) {
      this.hoveredSymbolId = nextId;
      this.syncSymbolState(hit?.symbol ?? null, hit?.index ?? -1, true);
    }
  };

  private onCardFaceLeave = () => {
    if (this.lockedSymbolId) return;
    if (this.hoveredSymbolId !== null) {
      this.hoveredSymbolId = null;
      this.syncSymbolState(null, -1, false);
    }
  };

  private onCardFaceClick = (e: MouseEvent) => {
    if (!this.currentArcana) return;
    const rect = this.cardFaceEl.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    const hit = this.findSymbolAtPercent(px, py);

    if (hit) {
      if (this.lockedSymbolId === hit.symbol.id) {
        this.lockedSymbolId = null;
        this.hoveredSymbolId = hit.symbol.id;
      } else {
        this.lockedSymbolId = hit.symbol.id;
      }
      this.syncSymbolState(hit.symbol, hit.index, true);
    } else if (this.lockedSymbolId) {
      this.lockedSymbolId = null;
      this.hoveredSymbolId = null;
      this.syncSymbolState(null, -1, false);
    }
  };

  public setShowAllSymbols(show: boolean) {
    this.showAllSymbols = show;
    this.overlayEl.classList.toggle('show-all', show);
  }

  public setParallaxEnabled(enabled: boolean) {
    this.parallaxEnabled = enabled;
    if (!enabled) {
      this.targetTiltX = 0;
      this.targetTiltY = 0;
    }
  }

  public setActive(active: boolean) {
    this.active = active;
    if (!active) {
      this.lockedSymbolId = null;
      this.hoveredSymbolId = null;
      this.targetTiltX = 0;
      this.targetTiltY = 0;
    }
  }

  public openArcana(arcana: MajorArcana) {
    this.currentArcana = arcana;
    this.lockedSymbolId = null;
    this.hoveredSymbolId = null;
    this.activeRingColor = arcana.chroma;

    // Trigger crisp entrance reveal
    this.card3dEl.classList.remove('entering');
    void this.card3dEl.offsetWidth;
    this.card3dEl.classList.add('entering');

    this.cardImgEl.alt = `${arcana.roman} — ${arcana.nameIt} (${arcana.nameFr})`;
    applyArcanaImage(this.cardImgEl, arcana);

    // Populate dossier header
    this.labelEl.textContent = `${arcana.roman} · ${arcana.nameIt.toUpperCase()}`;
    this.romanEl.textContent = arcana.roman;
    this.elementEl.innerHTML = `<img class="el-sprite" src="${getElementSpriteUrl(arcana.element)}" alt="" width="11" height="11" /> ${ELEMENT_LABELS[arcana.element]}`;
    this.titleEl.textContent = arcana.nameIt;
    this.frenchEl.textContent = arcana.nameFr.toUpperCase();
    this.archetypeEl.textContent = arcana.archetype;
    this.keywordsEl.innerHTML = arcana.keywords
      .map((k) => `<span class="kw-chip">${k}</span>`)
      .join('');
    this.lightEl.textContent = arcana.light;
    this.shadowEl.textContent = arcana.shadow;
    this.symbolCountEl.textContent = String(arcana.symbols.length);

    this.buildSymbolHotspots(arcana);
    this.buildSymbolIndex(arcana);
    this.syncSymbolState(null, -1, false);
  }

  private buildSymbolHotspots(arcana: MajorArcana) {
    this.overlayEl.innerHTML = '';
    arcana.symbols.forEach((sym, idx) => {
      const zone = document.createElement('div');
      zone.className = `symbol-zone shape-${sym.shape}`;
      zone.dataset.symbolId = sym.id;
      zone.style.left = `${sym.x}%`;
      zone.style.top = `${sym.y}%`;
      zone.style.width = `${sym.w}%`;
      zone.style.height = `${sym.h}%`;
      zone.style.setProperty('--sym-color', sym.color);

      zone.innerHTML = `
        <span class="zone-corner tl"></span>
        <span class="zone-corner tr"></span>
        <span class="zone-corner bl"></span>
        <span class="zone-corner br"></span>
        <span class="zone-tag">${String(idx + 1).padStart(2, '0')} · ${sym.name}</span>
      `;
      this.overlayEl.appendChild(zone);
    });
  }

  private buildSymbolIndex(arcana: MajorArcana) {
    this.symbolIndexListEl.innerHTML = '';
    arcana.symbols.forEach((sym, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'symbol-index-btn';
      btn.dataset.symbolId = sym.id;
      btn.style.setProperty('--sym-color', sym.color);
      btn.innerHTML = `
        <span class="sym-num">${String(idx + 1).padStart(2, '0')}</span>
        <span class="sym-label">${sym.name}</span>
        <span class="sym-cat">${sym.category}</span>
      `;

      btn.addEventListener('pointerenter', () => {
        if (this.lockedSymbolId) return;
        this.hoveredSymbolId = sym.id;
        this.syncSymbolState(sym, idx, true);
      });

      btn.addEventListener('pointerleave', () => {
        if (this.lockedSymbolId) return;
        this.hoveredSymbolId = null;
        this.syncSymbolState(null, -1, false);
      });

      btn.addEventListener('click', () => {
        if (this.lockedSymbolId === sym.id) {
          this.lockedSymbolId = null;
          this.hoveredSymbolId = null;
          this.syncSymbolState(null, -1, false);
        } else {
          this.lockedSymbolId = sym.id;
          this.syncSymbolState(sym, idx, true);
        }
      });

      this.symbolIndexListEl.appendChild(btn);
    });
  }

  private syncSymbolState(symbol: CardSymbol | null, index: number, playAudio: boolean) {
    if (!this.currentArcana) return;
    const activeId = this.lockedSymbolId ?? this.hoveredSymbolId;
    const activeSymbol =
      symbol ?? this.currentArcana.symbols.find((s) => s.id === activeId) ?? null;

    // Highlight active hotspot on card
    this.overlayEl.querySelectorAll<HTMLElement>('.symbol-zone').forEach((zone) => {
      const isMatch = zone.dataset.symbolId === activeSymbol?.id;
      zone.classList.toggle('is-active', isMatch);
      zone.classList.toggle('is-locked', isMatch && this.lockedSymbolId === activeSymbol?.id);
    });

    // Subtle dim veil over card so active symbol pops cleanly
    if (activeSymbol) {
      const cx = activeSymbol.x + activeSymbol.w * 0.5;
      const cy = activeSymbol.y + activeSymbol.h * 0.5;
      const rad = Math.max(activeSymbol.w, activeSymbol.h) * 0.78;
      this.dimVeilEl.style.background = `radial-gradient(circle at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, transparent ${Math.max(12, rad * 0.55).toFixed(1)}%, rgba(6, 7, 8, 0.52) ${Math.min(72, rad * 1.35).toFixed(1)}%)`;
      this.dimVeilEl.classList.add('active');
    } else {
      this.dimVeilEl.classList.remove('active');
    }

    // Highlight item in right symbol index
    this.symbolIndexListEl.querySelectorAll<HTMLElement>('.symbol-index-btn').forEach((btn) => {
      const isMatch = btn.dataset.symbolId === activeSymbol?.id;
      btn.classList.toggle('active', isMatch);
      btn.classList.toggle('locked', isMatch && this.lockedSymbolId === activeSymbol?.id);
    });

    // Update right spotlight dossier
    if (activeSymbol) {
      const isLocked = this.lockedSymbolId === activeSymbol.id;
      this.spotlightEl.classList.add('symbol-active');
      this.spotlightEl.style.setProperty('--sym-color', activeSymbol.color);
      this.spotlightKickerEl.textContent = `${activeSymbol.category}${isLocked ? ' · BLOCCATO' : ''}`;
      this.spotlightTitleEl.textContent = activeSymbol.name;
      this.spotlightBodyEl.textContent = activeSymbol.meaning;
      this.spotlightResonanceEl.hidden = false;
      this.spotlightResonanceEl.textContent = `RISONANZA: ${activeSymbol.resonance}`;
      this.whisperEl.textContent = `${activeSymbol.name.toUpperCase()} — ${isLocked ? 'CLICCA DI NUOVO PER SBLOCCARE' : 'CLICCA PER BLOCCARE LA LETTURA'}`;

      this.activeRingColor = activeSymbol.color;
      this.callbacks.onChromaChange(activeSymbol.color);
      if (playAudio) this.callbacks.onSymbolHover(activeSymbol, index);
    } else {
      this.spotlightEl.classList.remove('symbol-active');
      this.spotlightEl.style.setProperty('--sym-color', this.currentArcana.chroma);
      this.spotlightKickerEl.textContent = 'SINTESI DELL’ARCANO · ESPLORA I SIMBOLI';
      this.spotlightTitleEl.textContent = `${this.currentArcana.roman} · ${this.currentArcana.nameIt}`;
      this.spotlightBodyEl.textContent = this.currentArcana.summary;
      this.spotlightResonanceEl.hidden = true;
      this.whisperEl.textContent =
        'PASSA IL CURSORE SULLA CARTA PER EVIDENZIARE I SIMBOLI · CLICCA UN SIMBOLO PER BLOCCARLO';

      this.activeRingColor = this.currentArcana.chroma;
      this.callbacks.onChromaChange(this.currentArcana.chroma);
    }
  }

  private drawSacredRings(t: number) {
    const ctx = this.ringsCtx;
    const w = this.ringsCanvas.width;
    const h = this.ringsCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer dashed sacred ring
    ctx.save();
    ctx.rotate(t * 0.14);
    ctx.strokeStyle = this.activeRingColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();

    // 8 cardinal pixel ticks
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8b84b';
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = Math.round(Math.cos(a) * 118);
      const y = Math.round(Math.sin(a) * 118);
      ctx.fillRect(x - 1, y - 1, 3, 3);
    }
    ctx.restore();

    // Inner counter-rotating octagon
    ctx.save();
    ctx.rotate(-t * 0.22);
    ctx.strokeStyle = '#e8b84b';
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * 96;
      const y = Math.sin(a) * 96;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private loop = (now: number) => {
    if (this.active) {
      const t = (now - this.startTime) * 0.001;
      this.tiltX += (this.targetTiltX - this.tiltX) * 0.11;
      this.tiltY += (this.targetTiltY - this.tiltY) * 0.11;

      const floatY = this.parallaxEnabled ? Math.sin(t * 1.4) * 5 : 0;
      const shiftX = this.parallaxEnabled ? this.tiltY * 0.55 : 0;
      const shiftY = this.parallaxEnabled ? -this.tiltX * 0.45 + floatY : 0;

      this.card3dEl.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 18px) rotateX(${this.tiltX.toFixed(2)}deg) rotateY(${this.tiltY.toFixed(2)}deg)`;
      this.ringsCanvas.style.transform = `translate3d(${(-shiftX * 0.9).toFixed(1)}px, ${(-shiftY * 0.7).toFixed(1)}px, -40px)`;

      this.drawSacredRings(t);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeRings);
    window.removeEventListener('pointermove', this.onSanctuaryMove);
  }
}
