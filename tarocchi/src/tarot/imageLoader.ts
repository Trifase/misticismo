import type { MajorArcana } from './types';

/**
 * Progressive card image loader:
 * 1. Tries local user drop-in files first (/cards/00.jpg, .png, .webp)
 * 2. Seamlessly falls back to high-res public-domain Jean Dodal (1701) Marseille scans
 */

const resolvedUrlCache = new Map<number, string>();

export function applyArcanaImage(
  img: HTMLImageElement,
  arcana: MajorArcana,
  onLoaded?: (isLocal: boolean) => void
) {
  const cached = resolvedUrlCache.get(arcana.id);
  if (cached) {
    img.onerror = null;
    img.onload = () => {
      img.classList.add('loaded');
      onLoaded?.(cached.startsWith('/cards/'));
    };
    img.src = cached;
    img.classList.add('loaded');
    if (img.complete) {
      onLoaded?.(cached.startsWith('/cards/'));
    }
    return;
  }

  const candidates = [...arcana.localPaths, arcana.remoteUrl];
  let idx = 0;

  const tryNext = () => {
    if (idx >= candidates.length) return;
    const url = candidates[idx++];
    img.onerror = () => {
      tryNext();
    };
    img.onload = () => {
      resolvedUrlCache.set(arcana.id, url);
      img.classList.add('loaded');
      onLoaded?.(url.startsWith('/cards/'));
    };
    img.src = url;
  };

  img.classList.remove('loaded');
  tryNext();
}
