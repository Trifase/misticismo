import { MAJOR_ARCANA } from '../tarot/arcana';
import { applyArcanaImage } from '../tarot/imageLoader';
import type { ElementType, MajorArcana } from '../tarot/types';

export type DeckLayout = 'altar' | 'grid';

interface DeckViewCallbacks {
  onHoverCard: (arcana: MajorArcana | null) => void;
  onSelectCard: (arcana: MajorArcana, clientX: number, clientY: number) => void;
  onLocalDetected?: () => void;
}

/**
 * 3D Parallax Major Arcana Altar Spread
 * - 'altar' mode: Ceremonial two-row (11 + 11) gently arched spread showing all
 *   22 Major Arcana at once — zero clunky horizontal scrolling, zero card clipping.
 * - 'grid' mode: Spacious responsive 3D gallery of larger cards.
 * - Every card tilts smoothly in 3D toward the cursor showing physical gilded
 *   thickness, and opens the High-Res Symbol Inspector on a single crisp click.
 */
export class DeckViewController {
  private stageEl: HTMLElement;
  private callbacks: DeckViewCallbacks;

  private layout: DeckLayout = 'altar';
  private cards: MajorArcana[] = MAJOR_ARCANA;
  private cardEls: Map<number, HTMLElement> = new Map();

  private tiltX = 0;
  private tiltY = 0;
  private targetTiltX = 0;
  private targetTiltY = 0;
  private rafId = 0;
  private active = true;
  private reducedMotion = false;

  constructor(stageEl: HTMLElement, callbacks: DeckViewCallbacks) {
    this.stageEl = stageEl;
    this.callbacks = callbacks;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.buildCards();
    this.applyAltarArc();
    window.addEventListener('pointermove', this.onGlobalPointerMove, { passive: true });
    this.loop();
  }

  private buildCards() {
    this.stageEl.innerHTML = '';
    this.cardEls.clear();

    for (const arcana of this.cards) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'deck-card-slot';
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', `${arcana.roman} ${arcana.nameIt} — ${arcana.nameFr}`);
      card.dataset.id = String(arcana.id);
      card.style.setProperty('--card-chroma', arcana.chroma);

      card.innerHTML = `
        <div class="deck-card-3d">
          <div class="card-edge card-edge-right" aria-hidden="true"></div>
          <div class="card-edge card-edge-left" aria-hidden="true"></div>
          <div class="card-edge card-edge-top" aria-hidden="true"></div>
          <div class="card-edge card-edge-bottom" aria-hidden="true"></div>
          <div class="deck-card-face">
            <img class="deck-card-img" alt="${arcana.roman} ${arcana.nameIt}" loading="lazy" draggable="false" />
            <div class="deck-card-sheen" aria-hidden="true"></div>
          </div>
          <div class="deck-card-caption">
            <span class="cap-roman">${arcana.roman}</span>
            <span class="cap-name">${arcana.nameIt}</span>
          </div>
        </div>
      `;

      const img = card.querySelector('.deck-card-img') as HTMLImageElement;
      applyArcanaImage(img, arcana, (isLocal) => {
        if (isLocal) this.callbacks.onLocalDetected?.();
      });

      card.addEventListener('pointerenter', () => {
        this.callbacks.onHoverCard(arcana);
      });

      card.addEventListener('pointerleave', () => {
        this.callbacks.onHoverCard(null);
        const body = card.querySelector('.deck-card-3d') as HTMLElement;
        body.style.transform = '';
      });

      card.addEventListener('pointermove', (e: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const sheen = card.querySelector('.deck-card-sheen') as HTMLElement;
        sheen.style.setProperty('--sheen-x', `${((nx + 0.5) * 100).toFixed(1)}%`);
        sheen.style.setProperty('--sheen-y', `${((ny + 0.5) * 100).toFixed(1)}%`);

        if (!this.reducedMotion) {
          const body = card.querySelector('.deck-card-3d') as HTMLElement;
          body.style.transform = `translateY(-14px) translateZ(34px) scale(1.1) rotateX(${(-ny * 18).toFixed(2)}deg) rotateY(${(nx * 20).toFixed(2)}deg)`;
        }
      });

      card.addEventListener('click', (e: MouseEvent) => {
        this.callbacks.onSelectCard(arcana, e.clientX, e.clientY);
      });

      this.stageEl.appendChild(card);
      this.cardEls.set(arcana.id, card);
    }
  }

  /**
   * Applies subtle ceremonial crescent arc offsets to each row of 11 cards in 'altar' mode
   */
  private applyAltarArc() {
    const visible = Array.from(this.cardEls.values()).filter((el) => !el.hidden);
    const perRow = 11;

    visible.forEach((el, idx) => {
      if (this.layout !== 'altar') {
        el.style.setProperty('--arc-y', '0px');
        el.style.setProperty('--arc-rot', '0deg');
        return;
      }
      const col = idx % perRow;
      const rowCount = Math.min(perRow, visible.length - Math.floor(idx / perRow) * perRow);
      const mid = (rowCount - 1) * 0.5;
      const norm = rowCount > 1 ? (col - mid) / Math.max(1, mid) : 0; // -1..+1
      const yOffset = norm * norm * 18;
      const rot = norm * 4.5;
      el.style.setProperty('--arc-y', `${yOffset.toFixed(1)}px`);
      el.style.setProperty('--arc-rot', `${rot.toFixed(2)}deg`);
    });
  }

  private onGlobalPointerMove = (e: PointerEvent) => {
    if (!this.active || this.reducedMotion) return;
    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    this.targetTiltY = nx * 5.5;
    this.targetTiltX = -ny * 4.5;
  };

  public setLayout(layout: DeckLayout) {
    this.layout = layout;
    this.stageEl.classList.toggle('layout-altar', layout === 'altar');
    this.stageEl.classList.toggle('layout-grid', layout === 'grid');
    this.applyAltarArc();
  }

  public setElementFilter(el: ElementType | 'all') {
    for (const arcana of this.cards) {
      const cardEl = this.cardEls.get(arcana.id);
      if (!cardEl) continue;
      cardEl.hidden = !(el === 'all' || arcana.element === el);
    }
    this.applyAltarArc();
  }

  public setActive(active: boolean) {
    this.active = active;
  }

  private loop = () => {
    if (this.active && !this.reducedMotion) {
      this.tiltX += (this.targetTiltX - this.tiltX) * 0.08;
      this.tiltY += (this.targetTiltY - this.tiltY) * 0.08;
      this.stageEl.style.transform = `rotateX(${this.tiltX.toFixed(2)}deg) rotateY(${this.tiltY.toFixed(2)}deg)`;
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  public destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('pointermove', this.onGlobalPointerMove);
  }
}
