import type { Balanca } from './calculos';

const eq = (ec: number, ep: number, dc: number, dp: number, x: number): Balanca => ({ esq: { caixas: ec, pesos: ep }, dir: { caixas: dc, pesos: dp }, x });
export const EQUACOES = [eq(3, 2, 0, 14, 4), eq(2, 3, 0, 13, 5), eq(4, 1, 2, 7, 3), eq(1, 8, 3, 2, 3), eq(5, 2, 2, 14, 4), eq(2, 6, 0, 18, 6)];
