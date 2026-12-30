/** Gás ideal. Volume em litros, temperatura em kelvin e pressão em kPa. */
export const R = 8.314;
export const pressao = (n: number, t: number, v: number) => (n * R * t) / v;
export const emAtm = (kpa: number) => kpa / 101.325;
export type Processo = 'isotermica' | 'isobarica' | 'isocorica';
export interface Estado { p: number; v: number; t: number }
/** Um mol, 20 L e 300 K. */
export const INICIAL: Estado = { p: pressao(1, 300, 20), v: 20, t: 300 };
/** Leva o gás a um novo volume; na isocórica, o valor é a temperatura. */
export function transformar(tipo: Processo, valor: number, de = INICIAL): Estado {
  if (tipo === 'isotermica') return { p: (de.p * de.v) / valor, v: valor, t: de.t };
  if (tipo === 'isobarica') return { p: de.p, v: valor, t: (de.t * valor) / de.v };
  return { p: (de.p * valor) / de.t, v: de.v, t: valor };
}
/** Trabalho feito pelo gás, em joules. */
export function trabalho(tipo: Processo, fim: Estado, de = INICIAL) {
  if (tipo === 'isotermica') return de.p * de.v * Math.log(fim.v / de.v);
  return tipo === 'isobarica' ? de.p * (fim.v - de.v) : 0;
}
/** Dobra o caminho reto de uma partícula entre duas paredes: de 0 a 1. */
export const dobrar = (x: number) => { const r = ((x % 2) + 2) % 2; return r > 1 ? 2 - r : r; };
