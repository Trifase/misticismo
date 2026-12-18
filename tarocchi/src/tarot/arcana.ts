import { ARCANA_PART_1 } from './arcanaPart1';
import { ARCANA_PART_2 } from './arcanaPart2';
import type { ElementType, MajorArcana } from './types';

export type { CardSymbol, ElementType, MajorArcana } from './types';

export const MAJOR_ARCANA: MajorArcana[] = [...ARCANA_PART_1, ...ARCANA_PART_2];

export const ELEMENT_LABELS: Record<ElementType, string> = {
  fuoco: 'FUOCO · BASTONI',
  terra: 'TERRA · DENARI',
  aria: 'ARIA · SPADE',
  acqua: 'ACQUA · COPPE',
};

export function getArcanaById(id: number): MajorArcana {
  return MAJOR_ARCANA.find((a) => a.id === id) ?? MAJOR_ARCANA[0];
}
