/** Personagens originais da mesa. */
import { svg } from '../base/dom';

export const NOMES = ['Isaias', 'Ary', 'Robert', 'Michele', 'Eva', 'Fábio', 'Gabi', 'Hugo'];

// Na ordem de NOMES: cada posição é a aparência de um personagem.
const PELES = ['#7a4a2a', '#f2c29b', '#ffdbac', '#f7cfa8', '#a5673f', '#e0ac69', '#6f4221', '#f1c27d'];
const CABELOS = ['#111111', '#3b2314', '#a0521f', '#111111', '#222222', '#7a3b12', '#111111', '#b5432c'];
const CAMISAS = ['#2b3fb8', '#0f766e', '#a21caf', '#b45309', '#be123c', '#4d7c0f', '#0369a1', '#6d28d9'];

/* O penteado é de cada personagem, não da posição na fila. */
const CABELO_COMPRIDO = new Set(['Michele', 'Eva', 'Gabi']);

export function avatar(i: number, feliz: boolean): SVGSVGElement {
  const cabelo = CABELOS[i];
  const atras = CABELO_COMPRIDO.has(NOMES[i]) ? svg('path', { d: 'M12 34 Q8 2 32 3 Q56 2 52 34 L52 50 L12 50 Z', fill: cabelo }) : svg('g');
  const boca = feliz
    ? svg('path', { d: 'M23 36 Q32 49 41 36 Z', fill: '#7f1d1d' })
    : svg('path', { d: 'M25 39 Q32 43 39 39', fill: 'none', stroke: '#14182b', 'stroke-width': 2, 'stroke-linecap': 'round' });
  return svg(
    'svg',
    { viewBox: '0 0 64 64', class: 'avatar', 'aria-hidden': 'true' },
    atras,
    svg('path', { d: 'M10 64 Q12 46 32 46 Q52 46 54 64 Z', fill: CAMISAS[i] }),
    svg('circle', { cx: 32, cy: 29, r: 19, fill: PELES[i] }),
    svg('path', { d: 'M13 27 Q14 7 32 8 Q50 7 51 27 Q42 15 32 17 Q20 15 13 27 Z', fill: cabelo }),
    svg('circle', { cx: 25, cy: 29, r: 2.6, fill: '#14182b', class: 'olho' }),
    svg('circle', { cx: 39, cy: 29, r: 2.6, fill: '#14182b', class: 'olho' }),
    boca,
  ) as SVGSVGElement;
}
